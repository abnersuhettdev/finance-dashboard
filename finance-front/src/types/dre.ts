export type DRE = {
  id: number;

  // --- Métricas gerenciais ---
  managementRoas?: number;

  // --- Receita detalhada ---
  totalMonthlyRevenue?: number;
  servicesRevenue?: number;
  productsRevenue?: number;
  membershipsRevenue?: number;

  // --- DEDUCOES ---
  deductions?: number;

  // --- Reembolsos ---
  totalReimbursements?: number;
  reimbursementsByPlatform?: {
    id: number;
    platformLabel: string;
    type: string;
    value: number;
  }[];

  // --- Chargebacks ---
  totalChargebacks?: number;
  chargebacksByPlatform?: {
    id: number;
    platformLabel: string;
    type: string;
    value: number;
  }[];

  // --- Comissões e afiliados ---
  totalCommissions?: number;
  coProducerCommissions?: number;
  affiliatedCommissions?: number;

  // --- Gateway fees ---
  totalGatewayFee?: number;
  gatewayFeesByPlatform?: {
    id: number;
    platformLabel: string;
    type: string;
    value: number;
  }[];

  // --- comissions / cmv ---
  comissions?: number;
  cmv?: number;

  // --- receita líquida ---
  netRevenue?: number;
  // --- Custos ---
  totalCosts?: number;
  costsByCategory?: {
    id: number;
    name: string;
    value: number;
  }[];

  // --- Despesas operacionais por categoria ---
  categoryExpenses?: number;
  expensesByCategory?: {
    id: number;
    name: string;
    value: number;
  }[];

  // --- Lucros ---
  grossProfit?: number;
  grossProfitMargin?: number;

  ebit?: number;
  ebitMargin?: number;

  // --- Receita financeira ---
  revenueAndFinancialExpense?: number;
  financialRevenue?: number;
  reversal?: number;
  financialExpense?: number;

  // --- Lucro líquido ---
  netProfit?: number;
  netProfitMargin?: number;
  profitSharing?: number;
  netProfitAfterSharing?: number;
  netProfitAfterSharingMargin?: number;

  // --- Controle de período ---
  month?: number;
  year?: number;
  createdAt: string;
};

// // types (exemplo compacto — inclua/exclua campos conforme seu DreData real)
// type DreData = {
//   managementRoas?: number;

//   // RECEITA
//   totalMonthlyRevenue?: number;
//   servicesRevenue?: number;
//   productsRevenue?: number;
//   membershipsRevenue?: number;

//   // DEDUÇÕES / REEMBOLSOS / CHARGEBACKS / AFILIADOS / GATEWAY / ETC
//   reimbursements?: number;
//   disruptyReimbursement?: number;
//   cartpandaProducerReimbursement?: number;
//   cartpandaAffiliatedReimbursement?: number;

//   chargebacks?: number;
//   diruptyChargeback?: number;
//   cartpandaProducerChargeback?: number;
//   cartpandaAffiliatedChargeback?: number;

//   affiliates?: number;
//   coProducer?: number;
//   affiliated?: number;

//   gatewayFee?: number;
//   disruptyGateway?: number;
//   cartpandaProducerGateway?: number;
//   cartpandaAffiliatedGateway?: number;

//   comissions?: number;
//   cmv?: number;

//   // CUSTOS
//   costs?: number;
//   facebookAds?: number;

//   // DESPESAS (todos opcionais)
//   category?: number;
//   sheet?: number;
//   proLabore?: number;
//   freelancer?: number;
//   freelancerUgc?: number;
//   accounting?: number;
//   tool?: number;
//   toolSms?: number;
//   trainingOrEvent?: number;
//   contingency?: number;
//   iof?: number;
//   variousFees?: number;
//   testPurchase?: number;
//   rent?: number;
//   othersExpenses?: number;

//   // FINANCEIRO
//   financialRevenue?: number;
//   reversal?: number;
//   financialExpense?: number;

//   // PARTICIPAÇÕES
//   profitSharing?: number;
// };

// // Função de apoio
// const n = (v?: number) => Number(v ?? 0); // coerção segura
// const abs = (v?: number) => Math.abs(n(v));

// // soma normal
// const sum = (...args: (number | undefined)[]) =>
//   args.reduce((s, x) => s! + n(x), 0);

// // soma valores em módulo
// const sumAbs = (...args: (number | undefined)[]) =>
//   args.reduce((s, x) => s! + Math.abs(n(x)), 0);

// export function calculateDRE(data: Partial<DreData>) {
//   // Deduções: usamos abs() porque deduções/chargebacks/affiliates normalmente são saídas
//   const deductions = sumAbs(
//     data.reimbursements,
//     data.disruptyReimbursement,
//     data.cartpandaProducerReimbursement,
//     data.cartpandaAffiliatedReimbursement,
//     data.chargebacks,
//     data.diruptyChargeback,
//     data.cartpandaProducerChargeback,
//     data.cartpandaAffiliatedChargeback,
//     data.affiliates,
//     data.coProducer,
//     data.affiliated,
//     data.gatewayFee,
//     data.disruptyGateway,
//     data.cartpandaProducerGateway,
//     data.cartpandaAffiliatedGateway,
//     data.comissions,
//     data.cmv
//   );

//   const totalMonthlyRevenue = n(data.totalMonthlyRevenue);
//   const netRevenue = totalMonthlyRevenue - deductions!;

//   // Costs: some projects have a 'costs' root + facebookAds — somamos both (absorve se undefined)
//   const costs = abs(data.costs) + abs(data.facebookAds);

//   const grossProfit = netRevenue - costs;
//   const grossProfitMargin = netRevenue !== 0 ? grossProfit / netRevenue : 0;

//   // Expenses: sempre tratadas como saída (abs)
//   const expenses = sumAbs(
//     data.category,
//     data.sheet,
//     data.proLabore,
//     data.freelancer,
//     data.freelancerUgc,
//     data.accounting,
//     data.tool,
//     data.toolSms,
//     data.trainingOrEvent,
//     data.contingency,
//     data.iof,
//     data.variousFees,
//     data.testPurchase,
//     data.rent,
//     data.othersExpenses
//   );

//   const ebit = grossProfit - expenses!;
//   const ebitMargin = netRevenue !== 0 ? ebit / netRevenue : 0;

//   // Financeiro: aqui consideramos sinais (receita+, despesa+)
//   const revenueAndFinancialExpense =
//     n(data.financialRevenue) + n(data.reversal) - n(data.financialExpense);

//   const netProfit = ebit + revenueAndFinancialExpense;
//   const netProfitMargin = netRevenue !== 0 ? netProfit / netRevenue : 0;

//   const netProfitAfterSharing = netProfit - abs(data.profitSharing);
//   const netProfitAfterSharingMargin =
//     netRevenue !== 0 ? netProfitAfterSharing / netRevenue : 0;

//   const managementRoas =
//     abs(data.facebookAds) > 0
//       ? totalMonthlyRevenue / abs(data.facebookAds)
//       : null;

//   return {
//     ...data,
//     deductions,
//     totalMonthlyRevenue,
//     netRevenue,
//     costs,
//     grossProfit,
//     grossProfitMargin,
//     expenses,
//     ebit,
//     ebitMargin,
//     revenueAndFinancialExpense,
//     netProfit,
//     netProfitMargin,
//     profitSharing: n(data.profitSharing),
//     netProfitAfterSharing,
//     netProfitAfterSharingMargin,
//     managementRoas,
//   };
// }

// export const dreBase: Partial<DreData> = {
//   totalMonthlyRevenue: 200000,
//   servicesRevenue: 30000,
//   productsRevenue: 120000,
//   membershipsRevenue: 50000,
//   reimbursements: 6000,
//   disruptyReimbursement: 2000,
//   cartpandaProducerReimbursement: 2500,
//   cartpandaAffiliatedReimbursement: 1500,
//   chargebacks: 8000,
//   diruptyChargeback: 3000,
//   cartpandaProducerChargeback: 2500,
//   cartpandaAffiliatedChargeback: 2500,
//   affiliates: 12000,
//   coProducer: 4000,
//   affiliated: 8000,
//   gatewayFee: 12000,
//   disruptyGateway: 5000,
//   cartpandaProducerGateway: 4000,
//   cartpandaAffiliatedGateway: 3000,
//   comissions: 4000,
//   cmv: 2000,
//   facebookAds: 48000,
//   category: 3000,
//   sheet: 6000,
//   proLabore: 4000,
//   freelancer: 3000,
//   freelancerUgc: 1000,
//   accounting: 2000,
//   tool: 3000,
//   toolSms: 1000,
//   trainingOrEvent: 500,
//   contingency: 500,
//   iof: 500,
//   variousFees: 1000,
//   testPurchase: 250,
//   rent: 2000,
//   othersExpenses: 1250,
//   financialRevenue: 2000,
//   reversal: 1000,
//   financialExpense: 8000,
//   profitSharing: 12000,
// };
