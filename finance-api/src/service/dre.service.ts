import { Platform, Sales, StatusType } from '@prisma/client';
import { prisma } from '../lib/prisma.client';
import { getFeesByPlatform } from './fees.service';
import { getExpensesByCategoryForDRE } from './statements.service';

interface DreCalculationParams {
  year: number;
  month: number;
}

const FACEBOOK_ALIASES = [
  'facebook',
  'facebook ads',
  'facebookads',
  'facebookAds',
  'meta ads',
  'meta',
  'fb ads',
  'tráfego pago',
  'trafego pago',
];

const PLR_ALIASES = [
  'lucro participação',
  'lucro participacao',
  'plr',
  'profit sharing',
  'profitsharing',
  'lucro part',
];

const normalize = (s?: string) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim();

const matchesAny = (name?: string, aliases: string[] = []) => {
  const n = normalize(name);
  return !!n && aliases.some((a) => n.includes(normalize(a)));
};

const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

export const calculateDre = async ({ year, month }: DreCalculationParams) => {
  // Período do mês
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 1);

  // --- Vendas (base bruta) ---
  const sales = await prisma.sales.findMany({
    where: { createdAt: { gte: startDate, lt: endDate } },
    include: { platform: true },
  });

  const revenuesByPlatform = getRevenueByPlatform(sales);
  const reimbursementsByPlatform = getReimbursementsByPlatform(sales);
  const chargebacksByPlatform = getChargebacksByPlatform(sales);

  const totalSalesGrossRevenue = sales.reduce((sum, s) => sum + s.saleValue, 0);

  const totalReimbursementsByPlatformSum = reimbursementsByPlatform.reduce(
    (sum, s) => sum + s.value,
    0
  );
  const totalChargebacksByPlatformSum = chargebacksByPlatform.reduce(
    (sum, s) => sum + s.value,
    0
  );

  // --- Comissões e fees ligados às vendas ---
  const totalComissionsCoProducer = sales.reduce(
    (sum, s) => sum + s.coProducerComission,
    0
  );
  const totalComissionsAffiliate = sales.reduce(
    (sum, s) => sum + s.affiliatedComission,
    0
  );
  const totalCommissions = totalComissionsCoProducer + totalComissionsAffiliate;

  const comissions = totalCommissions;
  const cmv = 0; // ajuste se tiver CMV

  const gatewayFeesByPlatform = getGatewayFeesByPlatform(sales);
  const totalGatewayFeesSum = gatewayFeesByPlatform.reduce(
    (sum, s) => sum + s.value,
    0
  );

  // Deduções ligadas às vendas (usadas para Receita Líquida)
  // Aqui já são magnitudes positivas, subtraídas na integração
  const deductions =
    totalReimbursementsByPlatformSum +
    totalChargebacksByPlatformSum +
    totalCommissions +
    totalGatewayFeesSum +
    cmv;

  // --- Extratos financeiros (receita/despesa financeira) ---
  const [statements, categoriesDb] = await Promise.all([
    prisma.statements.findMany({
      where: { date: { gte: startDate, lt: endDate } },
      select: { value: true, categories: true }, // <= categories vem do JSON
    }),
    prisma.category.findMany({
      select: { id: true, isNeutral: true },
    }),
  ]);

  const categoryTypeMap = Object.fromEntries(
    categoriesDb.map((c) => [c.id, c.isNeutral])
  ) as Record<number, boolean | undefined>;

  const filteredStatements = statements.filter((s) => {
    const cats = (s.categories ?? []) as Array<{ id: number; name?: string }>;
    if (!cats.length) return true;
    const hasNeutral = cats.some((cat) => categoryTypeMap[cat.id] === true);
    return !hasNeutral;
  });

  const totalPositive = sum(
    filteredStatements.filter((s) => s.value > 0).map((s) => s.value)
  ); // receita financeira +
  const totalNegative = sum(
    filteredStatements.filter((s) => s.value < 0).map((s) => s.value)
  ); // despesa financeira -

  // --- Receita total do mês (gross) ---
  const totalGrossRevenue = totalSalesGrossRevenue;

  // --- Receita Líquida ---
  // Subtrai deduções (magnitudes) para chegar em net
  const netRevenue = totalGrossRevenue - deductions;

  // =========================
  // Categorias (coleta em absoluto)
  // =========================

  // Custos (Facebook Ads) -> entram em costs/ROAS, não em OPEX
  const facebookAdsCategory = await getExpensesByCategoryForDRE({
    fromDate: startDate,
    toDate: endDate,
    name: FACEBOOK_ALIASES,
    mode: 'expenses',
    useAbsolute: true, // mantemos absoluto para exibir
  });

  // PLR -> entra em profitSharing (não aparece nas despesas/opex)
  const profitSharingCategory = await getExpensesByCategoryForDRE({
    fromDate: startDate,
    toDate: endDate,
    name: PLR_ALIASES,
    mode: 'expenses',
    useAbsolute: true, // absoluto na coleta
  });

  // Outras despesas operacionais visíveis -> exclui Facebook e PLR
  const categoriesExpenses = await getExpensesByCategoryForDRE({
    fromDate: startDate,
    toDate: endDate,
    excludeNames: [...FACEBOOK_ALIASES, ...PLR_ALIASES],
    mode: 'expenses',
    useAbsolute: true, // absoluto na coleta
  });

  // Fees por plataforma (ex.: bancários/saques/boletos etc. que vc agrega separadamente)
  const feesByPlatform = await getFeesByPlatform({
    fromDate: startDate,
    toDate: endDate,
  });

  // --- Integração (aplicação de sinais) ---

  // Custos (somente Facebook Ads) para ROAS: mantemos magnitude para exibir
  const costsByCategory = [...facebookAdsCategory];
  const totalCosts = sum(costsByCategory.map((c) => c.value)); // positivo (magnitude)
  const managementRoas = totalCosts > 0 ? totalGrossRevenue / totalCosts : 0;

  // OPEX visível (sem Facebook, sem PLR): magnitudes para exibição
  const totalFeesAbs = sum(feesByPlatform.map((f) => f.value));
  const totalOtherCategoriesAbs = sum(categoriesExpenses.map((c) => c.value));
  const totalCategoryExpenses = totalFeesAbs + totalOtherCategoriesAbs; // magnitude
  const expensesByCategory = [...feesByPlatform, ...categoriesExpenses];
  const profitParticipationAbs = sum(profitSharingCategory.map((c) => c.value));

  // --- Lucro bruto ---
  // Subtrai custos (magnitudes)
  const grossProfit = netRevenue - totalCosts;
  const grossProfitMargin =
    totalGrossRevenue > 0 ? (grossProfit / totalGrossRevenue) * 100 : 0;

  // --- EBIT ---
  // Subtrai OPEX (magnitudes)
  const EBIT = grossProfit - totalCategoryExpenses;
  const EBITMargin =
    totalGrossRevenue > 0 ? (EBIT / totalGrossRevenue) * 100 : 0;

  // Receita / Despesa Financeira (sinais do extrato já corretos: + e -)
  const categorizedFinancialNegatives =
    totalCosts +
    totalFeesAbs +
    totalOtherCategoriesAbs +
    profitParticipationAbs;

  const adjustedFinancialExpense = Math.min(
    0,
    totalNegative + categorizedFinancialNegatives
  );

  const adjustedFinancialRevenue = totalPositive;

  const revenueAndFinancialExpense =
    adjustedFinancialRevenue + adjustedFinancialExpense;

  const financialRevenue = adjustedFinancialRevenue;
  const reversal = 0; // ajuste tratar estornos aqui
  const financialExpense = adjustedFinancialExpense;

  // --- Lucro líquido antes da PLR ---
  const netProfit = EBIT + revenueAndFinancialExpense;
  const netProfitMargin =
    totalGrossRevenue > 0 ? (netProfit / totalGrossRevenue) * 100 : 0;

  // --- PLR (vindo de categoria, não exibido em expenses) ---
  const profitSharing = -profitParticipationAbs; // Explicitamente negativo
  const netProfitAfterPLR = netProfit + profitSharing;
  const netProfitMarginAfterPLR =
    totalGrossRevenue > 0 ? (netProfitAfterPLR / totalGrossRevenue) * 100 : 0;

  return {
    // --- Período ---
    year,
    month,

    managementRoas,

    // --- Receita ---
    totalMonthlyRevenue: totalGrossRevenue,
    servicesRevenue: 0,
    productsRevenue: 0,
    membershipsRevenue: 0,

    // --- Deduções ---
    deductions,

    // --- Reembolsos / Chargebacks ---
    totalReimbursements: totalReimbursementsByPlatformSum,
    reimbursementsByPlatform,
    totalChargebacks: totalChargebacksByPlatformSum,
    chargebacksByPlatform,

    // --- Comissões ---
    totalCommissions,
    coProducerCommissions: totalComissionsCoProducer,
    affiliatedCommissions: totalComissionsAffiliate,

    // --- Taxa de gateway ---
    totalGatewayFee: totalGatewayFeesSum,
    gatewayFeesByPlatform,

    // -- COMISSÕES/CMV ---
    comissions,
    cmv,

    // --- Receita líquida ---
    netRevenue,

    // --- Custos (somente Facebook Ads) ---
    totalCosts, // magnitude positiva (usada em grossProfit como subtração)
    costsByCategory, // lista em magnitude

    // --- OPEX (sem Facebook e sem PLR) ---
    categoryExpenses: totalCategoryExpenses, // magnitude (subtraída no EBIT)
    expensesByCategory, // lista em magnitude

    // --- Lucros ---
    grossProfit,
    grossProfitMargin,

    // --- EBIT ---
    ebit: EBIT,
    ebitMargin: EBITMargin,

    // --- Resultado financeiro ---
    revenueAndFinancialExpense,
    financialRevenue,
    reversal,
    financialExpense,

    // --- Lucro líquido ---
    netProfit,
    netProfitMargin,

    // --- PLR (vindo de categoria, não exibido em expenses visíveis) ---
    profitSharing, // **negativo** no DRE
    netProfitAfterSharing: netProfitAfterPLR,
    netProfitAfterSharingMargin: netProfitMarginAfterPLR,
  };
};

export const createOrUpdateDre = async (year: number, month: number) => {
  const dreData = await calculateDre({ year, month });

  const existing = await prisma.dRE.findFirst({ where: { year, month } });

  if (existing) {
    // Atualiza se já existir
    return prisma.dRE.update({ where: { id: existing.id }, data: dreData });
  }

  // Cria novo registro se não existir
  return prisma.dRE.create({ data: dreData });
};

function getRevenueByPlatform(sales: (Sales & { platform: Platform })[]) {
  const map = new Map<
    number,
    { id: number; platformLabel: string; value: number }
  >();

  sales
    .filter((s) => s.status === StatusType.PAID)
    .forEach((s) => {
      const key = s.platform.id;
      const existing = map.get(key);
      if (existing) {
        existing.value += s.netValue;
      } else {
        map.set(key, {
          id: key,
          platformLabel: s.platform.label,
          value: s.netValue,
        });
      }
    });

  return Array.from(map.values());
}

function getReimbursementsByPlatform(
  sales: (Sales & { platform: Platform })[]
) {
  const map = new Map<
    number,
    { id: number; platformLabel: string; value: number }
  >();

  sales
    .filter((s) => s.status === StatusType.REIMBURSED)
    .forEach((s) => {
      const key = s.platform.id;
      const existing = map.get(key);
      if (existing) {
        existing.value += s.returnedValue;
      } else {
        map.set(key, {
          id: key,
          platformLabel: s.platform.label,
          value: s.returnedValue,
        });
      }
    });

  return Array.from(map.values());
}

function getChargebacksByPlatform(sales: (Sales & { platform: Platform })[]) {
  const map = new Map<
    number,
    { id: number; platformLabel: string; value: number }
  >();

  sales
    .filter((s) => s.status === StatusType.CHARGEBACK)
    .forEach((s) => {
      const key = s.platform.id;
      const existing = map.get(key);
      if (existing) {
        existing.value += s.returnedValue;
      } else {
        map.set(key, {
          id: key,
          platformLabel: s.platform.label,
          value: s.returnedValue,
        });
      }
    });

  return Array.from(map.values());
}

function getGatewayFeesByPlatform(sales: (Sales & { platform: Platform })[]) {
  const map = new Map<
    number,
    { id: number; platformLabel: string; value: number }
  >();

  sales.forEach((s) => {
    const key = s.platform.id;
    const existing = map.get(key);
    if (existing) {
      existing.value += s.feesValue;
    } else {
      map.set(key, {
        id: key,
        platformLabel: s.platform.label,
        value: s.feesValue,
      });
    }
  });

  return Array.from(map.values());
}

export const listDre = async (
  limit: number,
  offset: number,
  opts?: {
    fromYear?: number;
    fromMonth?: number;
    toYear?: number;
    toMonth?: number;
  }
) => {
  let where: any = {};

  if (
    opts?.fromYear !== undefined &&
    opts?.fromMonth !== undefined &&
    opts?.toYear !== undefined &&
    opts?.toMonth !== undefined
  ) {
    const { fromYear, fromMonth, toYear, toMonth } = opts;

    where =
      fromYear === toYear
        ? {
            year: fromYear,
            month: { gte: fromMonth, lte: toMonth },
          }
        : {
            AND: [
              {
                OR: [
                  { year: { gt: fromYear } },
                  { year: fromYear, month: { gte: fromMonth } },
                ],
              },
              {
                OR: [
                  { year: { lt: toYear } },
                  { year: toYear, month: { lte: toMonth } },
                ],
              },
            ],
          };
  }

  const [dres, total] = await Promise.all([
    prisma.dRE.findMany({
      skip: offset,
      take: limit,
      where,
      orderBy: [{ year: 'desc' }, { month: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.dRE.count({ where }),
  ]);

  return [dres, total] as const;
};

export const getDreById = async (id: number) => {
  const dre = await prisma.dRE.findUnique({ where: { id } });
  if (!dre) throw new Error('DRE não encontrado');
  return dre;
};

const blockedFields = ['id', 'year', 'month', 'createdAt'] as const;

export const updateDreFlexible = async (
  dreId: number,
  updates: Record<string, any>
) => {
  const dre = await prisma.dRE.findUnique({ where: { id: dreId } });
  if (!dre) throw new Error('DRE não encontrado');

  const updatePayload: Record<string, any> = {};

  for (const [field, value] of Object.entries(updates)) {
    if (blockedFields.includes(field as any)) continue;
    updatePayload[field] = value;
  }

  // Aplica updates no DRE atual
  const updatedDre = { ...dre, ...updatePayload };

  // Recalcula automaticamente todos os totais dependentes
  const recalculatedDre = recalculateDre(updatedDre);

  return prisma.dRE.update({
    where: { id: dreId },
    data: recalculatedDre,
  });
};

function recalculateDre(dre: any) {
  // Extrai arrays dos campos JSON
  const reimbursementsByPlatform: Array<{ value?: number }> = Array.isArray(
    dre.reimbursementsByPlatform
  )
    ? dre.reimbursementsByPlatform
    : [];

  const chargebacksByPlatform: Array<{ value?: number }> = Array.isArray(
    dre.chargebacksByPlatform
  )
    ? dre.chargebacksByPlatform
    : [];

  const gatewayFeesByPlatform: Array<{ value?: number }> = Array.isArray(
    dre.gatewayFeesByPlatform
  )
    ? dre.gatewayFeesByPlatform
    : [];

  const costsByCategory: Array<{ name?: string; value?: number }> =
    Array.isArray(dre.costsByCategory) ? dre.costsByCategory : [];

  const expensesByCategory: Array<{ name?: string; value?: number }> =
    Array.isArray(dre.expensesByCategory) ? dre.expensesByCategory : [];

  // --- Cálculo de totais a partir dos arrays ---
  const totalReimbursements = reimbursementsByPlatform.reduce(
    (sum, r) => sum + (r?.value ?? 0),
    0
  );
  const totalChargebacks = chargebacksByPlatform.reduce(
    (sum, c) => sum + (c?.value ?? 0),
    0
  );
  const totalGatewayFee = gatewayFeesByPlatform.reduce(
    (sum, g) => sum + (g?.value ?? 0),
    0
  );

  // --- Custos (Facebook Ads) ---
  // 1ª fonte: costsByCategory (ideal)
  const facebookCosts = costsByCategory
    .filter((c) => matchesAny(c.name, FACEBOOK_ALIASES))
    .reduce((sum, c) => sum + Math.abs(c?.value ?? 0), 0);

  // Fallback: se não houver em costsByCategory, tenta em expensesByCategory
  const totalCosts =
    facebookCosts > 0
      ? facebookCosts
      : expensesByCategory
          .filter((e) => matchesAny(e.name, FACEBOOK_ALIASES))
          .reduce((sum, e) => sum + Math.abs(e?.value ?? 0), 0);

  // --- OPEX (Despesas operacionais visíveis) ---
  // Exclui Facebook Ads e PLR das despesas operacionais
  const categoryExpenses = expensesByCategory
    .filter(
      (e) =>
        !matchesAny(e.name, FACEBOOK_ALIASES) &&
        !matchesAny(e.name, PLR_ALIASES)
    )
    .reduce((sum, e) => sum + Math.abs(e?.value ?? 0), 0);

  // --- PLR (Profit Sharing) em magnitude (para ajuste do financeiro e para o campo próprio) ---
  const profitSharingFromCategories = expensesByCategory
    .filter((e) => matchesAny(e.name, PLR_ALIASES))
    .reduce((sum, e) => sum + Math.abs(e?.value ?? 0), 0);

  // --- Atualiza os campos do DRE (totais diretos) ---
  dre.totalReimbursements = totalReimbursements;
  dre.totalChargebacks = totalChargebacks;
  dre.totalGatewayFee = totalGatewayFee;
  dre.totalCosts = totalCosts;
  dre.categoryExpenses = categoryExpenses;

  // --- Deduções da Receita Bruta ---
  dre.deductions =
    totalReimbursements +
    totalChargebacks +
    (dre.totalCommissions ?? 0) +
    totalGatewayFee +
    (dre.cmv ?? 0);

  // --- Receita Líquida ---
  const totalMonthlyRevenue = dre.totalMonthlyRevenue ?? 0;
  dre.netRevenue = totalMonthlyRevenue - dre.deductions;

  // --- Lucro Bruto ---
  dre.grossProfit = dre.netRevenue - totalCosts;
  dre.grossProfitMargin =
    totalMonthlyRevenue > 0 ? (dre.grossProfit / totalMonthlyRevenue) * 100 : 0;

  // --- EBIT (Lucro Operacional) ---
  dre.ebit = dre.grossProfit - categoryExpenses;
  dre.ebitMargin =
    totalMonthlyRevenue > 0 ? (dre.ebit / totalMonthlyRevenue) * 100 : 0;

  // --- Resultado Financeiro (ajuste só na soma) ---
  // Mantém os componentes como vieram:
  const financialRevenue = dre.financialRevenue ?? 0; // >= 0
  const financialExpense = dre.financialExpense ?? 0; // <= 0 (esperado)
  // Tudo que já foi categorizado (e veio de statements) deve sair do bloco financeiro:
  // - Custos Facebook (ROAS)
  // - OPEX visível (já exclui FB/PLR)
  // - PLR (será mostrado no campo próprio)
  const categorizedFinancialNegatives =
    totalCosts + categoryExpenses + profitSharingFromCategories;

  // Ajusta apenas a soma final do financeiro (sem mexer nos componentes):
  dre.revenueAndFinancialExpense =
    financialRevenue + financialExpense + categorizedFinancialNegatives;

  // --- Lucro Líquido antes da PLR ---
  dre.netProfit = dre.ebit + dre.revenueAndFinancialExpense;
  dre.netProfitMargin =
    totalMonthlyRevenue > 0 ? (dre.netProfit / totalMonthlyRevenue) * 100 : 0;

  // --- PLR (campo próprio; sempre negativo quando existir) ---
  if (profitSharingFromCategories > 0) {
    dre.profitSharing = -profitSharingFromCategories;
  } else if (typeof dre.profitSharing === 'number') {
    dre.profitSharing =
      dre.profitSharing > 0 ? -dre.profitSharing : dre.profitSharing;
  } else {
    dre.profitSharing = 0;
  }

  // --- Lucro Líquido após PLR ---
  dre.netProfitAfterSharing = dre.netProfit + (dre.profitSharing ?? 0); // soma porque é negativo
  dre.netProfitAfterSharingMargin =
    totalMonthlyRevenue > 0
      ? (dre.netProfitAfterSharing / totalMonthlyRevenue) * 100
      : 0;

  // --- ROAS Gerencial ---
  dre.managementRoas = totalCosts > 0 ? totalMonthlyRevenue / totalCosts : 0;

  return dre;
}
