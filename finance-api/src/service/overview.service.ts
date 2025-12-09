import { StatusType } from '@prisma/client';
import { prisma } from '../lib/prisma.client';

export const getOverviewByMonth = async (month: number, year: number) => {
  let overview = await prisma.overview.findFirst({
    where: { month, year },
  });

  if (!overview) {
    const previousOverview = await prisma.overview.findFirst({
      where: {
        OR: [{ year: { lt: year } }, { year, month: { lt: month } }],
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    overview = await prisma.overview.create({
      data: {
        month,
        year,
        totalCash: previousOverview?.totalCash ?? 0,
        expenses: 0,
        retainedBalance: previousOverview?.retainedBalance ?? 0,
        availableBalance: previousOverview?.availableBalance ?? 0,
        expectedBalance: previousOverview?.expectedBalance ?? 0,
      },
    });
  }

  return overview;
};

export const getDailyCashflow = async (month?: number, year?: number) => {
  const selectedMonth = month ?? new Date().getMonth() + 1;
  const selectedYear = year ?? new Date().getFullYear();

  const fromDate = new Date(selectedYear, selectedMonth - 1, 1);
  const toDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999);

  const statements = await prisma.statements.findMany({
    where: { date: { gte: fromDate, lte: toDate } },
    select: { date: true, value: true, categories: true },
  });

  const categoriesDb = await prisma.category.findMany({
    select: { id: true, isNeutral: true },
  });
  const categoryTypeMap = Object.fromEntries(
    categoriesDb.map((c) => [c.id, c.isNeutral])
  ) as Record<number, boolean | undefined>;

  const sales = await prisma.sales.findMany({
    where: { createdAt: { gte: fromDate, lte: toDate } },
    select: {
      createdAt: true,
      status: true,
      netValue: true,
      returnedValue: true,
    },
  });

  const flowMap: Record<string, { incomes: number; outputs: number }> = {};

  for (const s of statements) {
    const cats = (s.categories || []) as { id: number; name?: string }[];
    const hasNeutral = cats.some((cat) => categoryTypeMap[cat.id] === true);
    if (hasNeutral) continue;

    const day = s.date.toISOString().split('T')[0];
    if (!flowMap[day]) flowMap[day] = { incomes: 0, outputs: 0 };

    if (s.value >= 0) flowMap[day].incomes += s.value;
    else flowMap[day].outputs += s.value; // já é negativo
  }

  for (const sale of sales) {
    const day = sale.createdAt.toISOString().split('T')[0];
    if (!flowMap[day]) flowMap[day] = { incomes: 0, outputs: 0 };

    if (sale.status === 'PAID') {
      flowMap[day].incomes += sale.netValue;
    } else if (sale.status === 'REIMBURSED' || sale.status === 'CHARGEBACK') {
      flowMap[day].outputs += -(sale.returnedValue ?? 0);
    }
  }

  // gerar todos os dias do mês
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const result = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(selectedYear, selectedMonth - 1, day)
      .toISOString()
      .split('T')[0];

    const values = flowMap[date] ?? { incomes: 0, outputs: 0 };

    result.push({
      date,
      incomes: values.incomes,
      outputs: Math.abs(values.outputs),
      balance: values.incomes + values.outputs,
    });
  }

  return result;
};

export const getDailyCashHistory = async (month?: number, year?: number) => {
  const selectedMonth = month ?? new Date().getMonth() + 1;
  const selectedYear = year ?? new Date().getFullYear();

  const fromDate = new Date(selectedYear, selectedMonth - 1, 1, 0, 0, 0, 0);
  const toDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999);

  const previousOverview = await prisma.overview.findFirst({
    where: {
      OR: [
        { year: { lt: selectedYear } },
        { year: selectedYear, month: { lt: selectedMonth } },
      ],
    },
    orderBy: [{ year: 'desc' }, { month: 'desc' }],
  });

  const [statements, sales, categories] = await Promise.all([
    prisma.statements.findMany({
      where: { date: { gte: fromDate, lte: toDate } },
      select: { date: true, value: true, categories: true },
    }),
    prisma.sales.findMany({
      where: {
        OR: [
          { createdAt: { gte: fromDate, lte: toDate } },
          { releaseAt: { gte: fromDate, lte: toDate } },
        ],
      },
      select: {
        createdAt: true,
        releaseAt: true,
        status: true,
        netValue: true,
        returnedValue: true,
      },
    }),
    prisma.category.findMany({
      select: { id: true, isNeutral: true },
    }),
  ]);

  const categoryTypeMap = Object.fromEntries(
    categories.map((c) => [c.id, c.isNeutral])
  ) as Record<number, boolean | undefined>;

  const negStatements = statements
    .filter((s) => s.value < 0)
    .filter((s) => {
      const cats = (s.categories || []) as { id: number; name?: string }[];
      return !cats.some((cat) => categoryTypeMap[cat.id] === true);
    })
    .map((s) => ({ date: s.date, amountAbs: Math.abs(s.value) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const posStatements = statements
    .filter((s) => s.value > 0)
    .filter((s) => {
      const cats = (s.categories || []) as { id: number; name?: string }[];
      return !cats.some((cat) => categoryTypeMap[cat.id] === true);
    })
    .map((s) => ({ date: s.date, amountAbs: s.value }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const paidSales = sales
    .filter((s) => s.status === 'PAID')
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

  const releases = paidSales
    .filter((s) => s.releaseAt)
    .map((s) => ({
      releaseAt: s.releaseAt as Date,
      netValue: Number(s.netValue),
    }))
    .sort((a, b) => a.releaseAt.getTime() - b.releaseAt.getTime());

  const refunds = sales
    .filter((s) => s.status === 'REIMBURSED' || s.status === 'CHARGEBACK')
    .map((s) => ({
      date: s.createdAt,
      amountAbs: Math.abs(Number(s.returnedValue ?? s.netValue ?? 0)),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

  let iNeg = 0;
  let iPos = 0;
  let iPaid = 0;
  let iRefund = 0;
  let iRelease = 0;

  let accExpense = 0;
  let accRevenue = previousOverview?.availableBalance ?? 0;
  let accReleasedRevenue = previousOverview?.availableBalance ?? 0;

  const result: Array<{
    date: string;
    totalCash: number;
    retainedBalance: number;
    availableBalance: number;
  }> = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayStart = new Date(selectedYear, selectedMonth - 1, day, 0, 0, 0, 0);
    const dayEnd = new Date(
      selectedYear,
      selectedMonth - 1,
      day,
      23,
      59,
      59,
      999
    );

    while (iNeg < negStatements.length && negStatements[iNeg].date <= dayEnd) {
      accExpense += negStatements[iNeg].amountAbs;
      iNeg++;
    }

    while (iPos < posStatements.length && posStatements[iPos].date <= dayEnd) {
      accRevenue += posStatements[iPos].amountAbs;
      accReleasedRevenue += posStatements[iPos].amountAbs; // <- entra no disponível também
      iPos++;
    }

    while (iRefund < refunds.length && refunds[iRefund].date <= dayEnd) {
      accExpense += refunds[iRefund].amountAbs;
      iRefund++;
    }

    while (iPaid < paidSales.length && paidSales[iPaid].createdAt <= dayEnd) {
      accRevenue += Number(paidSales[iPaid].netValue);
      iPaid++;
    }

    while (
      iRelease < releases.length &&
      releases[iRelease].releaseAt <= dayEnd
    ) {
      accReleasedRevenue += releases[iRelease].netValue;
      iRelease++;
    }

    const totalCash = accRevenue - accExpense;
    const retainedBalance = Math.max(accRevenue - accReleasedRevenue, 0);
    const availableBalance = totalCash - retainedBalance;

    result.push({
      date: dayStart.toISOString().split('T')[0],
      totalCash,
      retainedBalance,
      availableBalance,
    });
  }

  return result;
};

export const getDailyRevenueByPlatform = async (
  month?: number,
  year?: number,
  statuses: StatusType[] = ['PAID']
) => {
  const selectedMonth = month ?? new Date().getMonth() + 1;
  const selectedYear = year ?? new Date().getFullYear();

  const fromDate = new Date(selectedYear, selectedMonth - 1, 1);
  const toDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999);

  const platforms = await prisma.platform.findMany({
    select: { id: true, label: true, key: true },
  });

  const platformLabels: Record<string, string> = {};
  platforms.forEach((p) => (platformLabels[p.key] = p.label));

  const sales = await prisma.sales.findMany({
    where: {
      status: statuses.length === 1 ? statuses[0] : { in: statuses },
      createdAt: { gte: fromDate, lte: toDate },
    },
    select: { createdAt: true, platformId: true, netValue: true },
  });

  const flowMap: Record<string, Record<string, number>> = {};

  // acumula vendas existentes
  for (const sale of sales) {
    const day = sale.createdAt.toISOString().split('T')[0];
    if (!flowMap[day]) flowMap[day] = {};

    const platformKey =
      platforms.find((p) => p.id === sale.platformId)?.key ?? 'unknown';
    flowMap[day][platformKey] =
      (flowMap[day][platformKey] || 0) + sale.netValue;
  }

  // gera todos os dias do mês, preenchendo 0 quando não houver vendas
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const result = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(selectedYear, selectedMonth - 1, day)
      .toISOString()
      .split('T')[0];

    const revenues: Record<string, number> = {};

    for (const p of platforms) {
      revenues[p.key] = flowMap[date]?.[p.key] ?? 0;
    }

    result.push({ date, revenues, labels: platformLabels });
  }

  return result;
};

export const updateOverview = async (
  month: number,
  year: number,
  data: Partial<{
    totalCash: number;
    expenses: number;
    retainedBalance: number;
    availableBalance: number;
  }>
) => {
  try {
    const updated = await prisma.overview.upsert({
      where: { month_year: { month, year } },
      update: data,
      create: {
        month,
        year,
        totalCash: data.totalCash ?? 0,
        expenses: data.expenses ?? 0,
        retainedBalance: data.retainedBalance ?? 0,
        availableBalance: data.availableBalance ?? 0,
      },
    });

    return updated;
  } catch (err) {
    console.error(err);
    throw new Error('Erro ao atualizar ou criar overview');
  }
};

export const updateMonthlyOverview = async (date: Date) => {
  const baseMonth = date.getMonth() + 1;
  const baseYear = date.getFullYear();
  const now = new Date();

  const recalcSingleMonth = async (year: number, month: number) => {
    let overview = await prisma.overview.findUnique({
      where: { month_year: { month, year } },
    });

    const previousOverview = await prisma.overview.findFirst({
      where: {
        OR: [{ year: { lt: year } }, { year, month: { lt: month } }],
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    if (!overview) {
      overview = await prisma.overview.create({
        data: {
          month,
          year,
          totalCash: previousOverview?.totalCash ?? 0,
          expenses: 0,
          retainedBalance: previousOverview?.retainedBalance ?? 0,
          availableBalance: previousOverview?.availableBalance ?? 0,
          expectedBalance: previousOverview?.expectedBalance ?? 0,
        },
      });
    }

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    const [statements, sales, categories] = await Promise.all([
      prisma.statements.findMany({
        where: {
          date: {
            gte: startOfMonth,
            lte: endOfMonth,
          },
        },
        select: {
          value: true,
          categories: true,
        },
      }),
      prisma.sales.findMany({
        where: {
          OR: [
            { createdAt: { gte: startOfMonth, lte: endOfMonth } },
            { releaseAt: { gte: startOfMonth, lte: endOfMonth } },
          ],
        },
        include: { platform: true },
      }),
      prisma.category.findMany({
        select: { id: true, isNeutral: true },
      }),
    ]);

    const categoryTypeMap = Object.fromEntries(
      categories.map((c) => [c.id, c.isNeutral])
    );

    let totalRevenue = 0;
    let totalExpenses = 0;

    for (const statement of statements) {
      const cats = (statement.categories || []) as {
        id: number;
        name: string;
      }[];

      const hasNeutral = cats.some((cat) => categoryTypeMap[cat.id] === true);

      if (hasNeutral) continue;

      if (statement.value >= 0) {
        totalRevenue += statement.value;
      } else {
        totalExpenses -= statement.value;
      }
    }

    for (const sale of sales) {
      switch (sale.status) {
        case 'PAID':
          totalRevenue += sale.netValue;
          break;
        case 'REIMBURSED':
        case 'CHARGEBACK':
          totalExpenses += sale.netValue;
          break;
      }
    }

    const paidSales = sales.filter((s) => s.status === 'PAID');

    const retainedBalance = paidSales
      .filter((s) => s.releaseAt && s.releaseAt > now)
      .reduce((acc, s) => acc + Number(s.netValue), 0);

    const expectedBalance = paidSales
      .filter(
        (s) => s.releaseAt && s.releaseAt > now && s.releaseAt <= endOfMonth
      )
      .reduce((acc, s) => acc + Number(s.netValue), 0);

    const previousCash = previousOverview?.totalCash ?? 0;
    const totalCash = previousCash + (totalRevenue - totalExpenses);
    const availableBalance = totalCash - retainedBalance;

    const updated = await prisma.overview.update({
      where: { id: overview.id },
      data: {
        totalCash,
        expenses: totalExpenses > 0 ? -totalExpenses : 0,
        availableBalance,
        expectedBalance,
        retainedBalance,
      },
    });

    return updated;
  };

  const updatedBase = await recalcSingleMonth(baseYear, baseMonth);

  const futureOverviews = await prisma.overview.findMany({
    where: {
      OR: [
        { year: { gt: baseYear } },
        { year: baseYear, month: { gt: baseMonth } },
      ],
    },
    orderBy: [{ year: 'asc' }, { month: 'asc' }],
  });

  for (const ov of futureOverviews) {
    await recalcSingleMonth(ov.year, ov.month);
  }

  return updatedBase;
};

export const getExpectedByPlatform = async (
  month?: number,
  year?: number,
  statuses: StatusType[] = ['PAID']
) => {
  const selectedMonth = month ?? new Date().getMonth() + 1;
  const selectedYear = year ?? new Date().getFullYear();

  const fromDate = new Date(selectedYear, selectedMonth - 1, 1, 0, 0, 0, 0);
  const toDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999);
  const now = new Date();

  const toDateKey = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const platforms = await prisma.platform.findMany({
    select: { id: true, label: true, key: true },
  });

  const platformLabels: Record<string, string> = {};
  platforms.forEach((p) => (platformLabels[p.key] = p.label));

  const sales = await prisma.sales.findMany({
    where: {
      retentionActiveAtSale: true,
      status: statuses.length === 1 ? statuses[0] : { in: statuses },
      releaseAt: { gte: fromDate, lte: toDate },
    },
    select: { releaseAt: true, platformId: true, netValue: true },
  });

  const flowMap: Record<string, Record<string, number>> = {};

  for (const sale of sales) {
    if (!sale.releaseAt || sale.releaseAt < now) continue;

    const dayKey = toDateKey(sale.releaseAt);
    if (!flowMap[dayKey]) flowMap[dayKey] = {};

    const platformKey =
      platforms.find((p) => p.id === sale.platformId)?.key ?? 'unknown';

    flowMap[dayKey][platformKey] =
      (flowMap[dayKey][platformKey] || 0) + sale.netValue;
  }

  const dates = Object.keys(flowMap).sort();

  const result = dates.map((date) => {
    const revenues: Record<string, number> = {};
    for (const p of platforms) {
      revenues[p.key] = flowMap[date]?.[p.key] ?? 0;
    }
    return { date, revenues, labels: platformLabels };
  });

  return result;
};
