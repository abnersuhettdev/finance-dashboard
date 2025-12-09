import { BankAccountType, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.client';
import { createOrUpdateDre } from './dre.service';
import { updateMonthlyOverview } from './overview.service';

interface IGetStatementsParams {
  fromDate?: Date;
  toDate?: Date;
  description?: string;
  categories?: string[];
  bankAccounts?: string[];
  limit: number;
  offset: number;
  showOnlyDuplicates?: boolean;
  showOnlyNonCategorized?: boolean;
}

export const getStatements = async ({
  fromDate,
  toDate,
  description,
  categories,
  bankAccounts,
  limit,
  offset,
  showOnlyDuplicates,
  showOnlyNonCategorized,
}: IGetStatementsParams) => {
  const and: any[] = [];

  if (fromDate || toDate) {
    const date: any = {};
    if (fromDate) date.gte = fromDate;
    if (toDate) date.lte = toDate;
    and.push({ date });
  }

  if (description) {
    and.push({
      description: { contains: description },
    });
  }

  if (bankAccounts?.length) {
    and.push({ bankAccount: { in: bankAccounts } });
  }

  if (showOnlyDuplicates === true) {
    and.push({ isDuplicate: true });
  }

  if (showOnlyNonCategorized === true) {
    and.push({
      OR: [
        { categories: { equals: Prisma.DbNull } },
        { categories: { equals: [] } },
      ],
    });
  } else if (categories?.length) {
    and.push({
      AND: categories.map((catId) => ({
        categories: { path: '$', array_contains: [{ id: Number(catId) }] },
      })),
    });
  }

  const where = and.length ? { AND: and } : {};

  const [statements, total, totalDuplicates, totalNonCategorized] =
    await Promise.all([
      prisma.statements.findMany({
        where,
        orderBy: { date: 'desc' },
        skip: offset,
        take: limit,
      }),
      prisma.statements.count({ where }),

      prisma.statements.count({ where: { isDuplicate: true } }),
      prisma.statements.count({
        where: {
          OR: [
            { categories: { equals: Prisma.DbNull } },
            { categories: { equals: [] } },
          ],
        },
      }),
    ]);

  return [statements, total, totalDuplicates, totalNonCategorized];
};

export const getStatementById = async (id: number) => {
  const statement = await prisma.statements.findUnique({ where: { id } });

  if (!statement) {
    throw new Error('Extrato não encontrado');
  }

  return statement;
};

export const createManualStatement = async ({
  date,
  bankAccount,
  value,
  description,
  categories = [],
}: {
  date: Date;
  bankAccount: string;
  value: number;
  description: string;
  categories?: { id: number; name: string }[];
}) => {
  if (!date || !(date instanceof Date)) {
    throw new Error('Data inválida');
  }

  if (!description.trim()) {
    throw new Error('Descrição não pode estar vazia');
  }

  if (typeof value !== 'number' || isNaN(value)) {
    throw new Error('Valor inválido');
  }

  if (
    !Object.values(BankAccountType).includes(bankAccount as BankAccountType)
  ) {
    throw new Error(
      `Tipo de conta inválido. Valores permitidos: ${Object.values(
        BankAccountType
      ).join(', ')}`
    );
  }

  const categoriesBasedOnDesc = await categorizeStatement(description, value);

  const mergedCategories = Array.from(
    new Map(
      [...categories, ...categoriesBasedOnDesc].map((c) => [c.id, c])
    ).values()
  );

  const sections = await getSectionsFromCategories(mergedCategories);

  const created = await prisma.statements.create({
    data: {
      date,
      bankAccount: bankAccount as BankAccountType,
      value,
      description,
      categories: mergedCategories,
      sections,
    },
  });

  await updateMonthlyOverview(date);
  await createOrUpdateDre(date.getFullYear(), date.getMonth() + 1);

  return created;
};

export const updateStatement = async ({
  id,
  date,
  bankAccount,
  value,
  description,
  categories,
}: {
  id: number;
  date?: Date;
  bankAccount?: string;
  value?: number;
  description?: string;
  categories?: { id: number; name: string }[];
}) => {
  if (!id) throw new Error('ID é obrigatório');

  const statement = await prisma.statements.findUnique({ where: { id } });
  if (!statement) throw new Error('Extrato não encontrado');

  const dataToUpdate: any = {};

  if (date) {
    dataToUpdate.date = date;
  }

  if (description !== undefined) dataToUpdate.description = description;
  if (bankAccount !== undefined)
    dataToUpdate.bankAccount = bankAccount as BankAccountType;
  if (value !== undefined) dataToUpdate.value = value;

  let mergedCategories: { id: number; name: string }[] = [];

  if (categories && categories.length) {
    mergedCategories = [...categories];
  }

  if (description) {
    const autoCategories = await categorizeStatement(
      description,
      value ? value : statement.value
    );
    const ids = new Set(mergedCategories.map((c) => c.id));
    autoCategories.forEach((c) => {
      if (!ids.has(c.id)) mergedCategories.push(c);
    });
  }

  if (mergedCategories.length) {
    const sections = await getSectionsFromCategories(mergedCategories);
    dataToUpdate.categories = mergedCategories;
    dataToUpdate.sections = sections;
  }

  const updated = await prisma.statements.update({
    where: { id },
    data: dataToUpdate,
  });

  if (value !== undefined) {
    // Se mudou a data, subtrai do mês antigo e adiciona no mês novo
    if (date && date.getMonth() !== statement.date.getMonth()) {
      // Remove do mês antigo
      await updateMonthlyOverview(statement.date);
      await createOrUpdateDre(
        statement.date.getFullYear(),
        statement.date.getMonth() + 1
      );

      // Adiciona no mês novo
      await updateMonthlyOverview(date);
      await createOrUpdateDre(date.getFullYear(), date.getMonth() + 1);
    } else {
      await updateMonthlyOverview(statement.date);
      await createOrUpdateDre(
        statement.date.getFullYear(),
        statement.date.getMonth() + 1
      );
    }
  }

  return updated;
};

export const deleteStatement = async (id: number) => {
  const statement = await getStatementById(id);

  if (!statement) {
    throw new Error('Extrato não encontrado');
  }

  await prisma.statements.delete({
    where: { id },
  });

  await updateMonthlyOverview(statement.date);
  await createOrUpdateDre(
    statement.date.getFullYear(),
    statement.date.getMonth() + 1
  );

  return { ok: true, message: 'Extrato excluído com sucessso' };
};

export async function deleteManyStatements(ids: number[]) {
  // busca todos os extratos do usuário
  const statements = await prisma.statements.findMany({
    where: {
      id: { in: ids },
    },
    select: { id: true, date: true },
  });

  // verifica IDs inexistentes
  const foundIds = new Set(statements.map((s) => s.id));
  const missingIds = ids.filter((id) => !foundIds.has(id));
  if (missingIds.length > 0) {
    throw new Error(`IDs não encontrados: ${missingIds.join(', ')}`);
  }

  // agrupa meses/anos para atualizar depois
  const monthBuckets = new Map<string, { year: number; month: number }>();
  for (const s of statements) {
    const d = new Date(s.date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1; // 1..12
    const key = `${year}-${month}`;
    if (!monthBuckets.has(key)) monthBuckets.set(key, { year, month });
  }

  // transação: deleteMany
  await prisma.$transaction(async (tx) => {
    await tx.statements.deleteMany({
      where: {
        id: { in: ids },
      },
    });
  });

  await Promise.all(
    Array.from(monthBuckets.values()).map(({ year, month }) =>
      Promise.all([
        updateMonthlyOverview(new Date(year, month - 1, 1)),
        createOrUpdateDre(year, month),
      ])
    )
  );

  return {
    ok: true,
    message: 'Extratos excluídos com sucesso',
    deletedCount: ids.length,
  };
}

export const createStatementsFromImport = async ({
  statements,
  bankAccount,
  allowDuplicates = false,
}: {
  statements: {
    date: string | Date;
    description: string;
    value: number;
  }[];
  bankAccount: BankAccountType | string;
  allowDuplicates?: boolean;
}) => {
  if (!statements || !statements.length) return [];

  if (!Object.values(BankAccountType).includes(bankAccount as BankAccountType))
    throw new Error(
      `Tipo de conta inválido. Valores permitidos: ${Object.values(
        BankAccountType
      ).join(', ')}`
    );

  const dataToInsert = [];
  const seenInBatch = new Set<string>(); // para checar duplicados dentro da mesma lista

  const makeKey = (d: Date, desc: string, val: number) =>
    `${d.getTime()}|${desc}|${val}|${bankAccount}`;

  for (const s of statements) {
    const dateObj = s.date instanceof Date ? s.date : new Date(s.date);
    if (isNaN(dateObj.getTime()))
      throw new Error('Data inválida em algum registro');

    if (typeof s.value !== 'number' || isNaN(s.value))
      throw new Error('Valor inválido em algum registro');

    const categories = await categorizeStatement(s.description, s.value);
    const sections = await getSectionsFromCategories(categories);

    const key = makeKey(dateObj, s.description, s.value);
    let isDuplicate = false;

    // 1) verifica duplicado na mesma lista
    if (seenInBatch.has(key)) {
      isDuplicate = true;
    }

    // 2) verifica duplicado no banco
    if (!isDuplicate) {
      const existing = await prisma.statements.findFirst({
        where: {
          date: dateObj,
          description: s.description,
          value: s.value,
          bankAccount: bankAccount as BankAccountType,
        },
      });
      if (existing) {
        isDuplicate = true;
      }
    }

    // decide se insere ou ignora
    if (isDuplicate && !allowDuplicates) {
      continue; // não insere duplicados
    }

    dataToInsert.push({
      date: dateObj,
      description: s.description,
      value: s.value,
      bankAccount: bankAccount as BankAccountType,
      categories,
      sections,
      isDuplicate,
    });

    seenInBatch.add(key);
  }

  const created = await prisma.statements.createMany({
    data: dataToInsert,
    skipDuplicates: false,
  });

  for (const s of dataToInsert) {
    await updateMonthlyOverview(s.date);
    await createOrUpdateDre(s.date.getFullYear(), s.date.getMonth() + 1);
  }

  return created;
};

export const categorizeStatement = async (
  description: string,
  statementValue: number
) => {
  const patterns = await prisma.categoryPattern.findMany({
    include: { category: true },
  });

  const matchedCategories = patterns
    .filter((p) => {
      const regexMatch = new RegExp(p.pattern, 'i').test(description);
      if (!regexMatch) return false;

      const category = p.category;
      if (category.type === 'ALL') return true;

      if (category.value === null || category.value === undefined) return false;

      switch (category.type) {
        case 'GREATER_THAN':
          return Math.abs(statementValue) > category.value;
        case 'LESS_THAN':
          return Math.abs(statementValue) < category.value;
        case 'EQUAL':
          return statementValue === category.value;
        default:
          return false;
      }
    })
    .map((p) => ({ id: p.category.id, name: p.category.name }));

  const uniqueCategories = Array.from(
    new Map(matchedCategories.map((c) => [c.id, c])).values()
  );

  return uniqueCategories;
};

const getSectionsFromCategories = async (
  categories: { id: number; name: string }[]
) => {
  if (!categories.length) return [];

  const sections = await prisma.section.findMany({
    where: {
      categories: {
        some: {
          id: { in: categories.map((c) => c.id) },
        },
      },
    },
  });

  return sections.map((s) => ({ id: s.id, name: s.name }));
};

export const getExpensesByCategory = async ({
  fromDate,
  toDate,
  name,
}: {
  fromDate?: Date;
  toDate?: Date;
  name?: string;
}) => {
  const where: any = {};

  if (fromDate || toDate) {
    where.date = {};
    if (fromDate) where.date.gte = fromDate;
    if (toDate) where.date.lte = toDate;
  }

  const statements = await prisma.statements.findMany({
    where,
    select: {
      value: true,
      categories: true,
    },
  });

  const categoriesDb = await prisma.category.findMany({
    select: { id: true, name: true, isNeutral: true },
  });

  const categoriesMap = Object.fromEntries(
    categoriesDb.map((c) => [c.id, { name: c.name, isNeutral: c.isNeutral }])
  );

  const categoryTotals: Record<
    number,
    { id: number; name: string; value: number }
  > = {};

  for (const s of statements) {
    if (!s.categories || s.value > 0) continue;

    const cats = s.categories as { id: number }[];

    const hasNeutral = cats.some((cat) => {
      const catInfo = categoriesMap[cat.id];
      return catInfo?.isNeutral === true;
    });

    if (hasNeutral) continue;

    for (const cat of cats) {
      const catInfo = categoriesMap[cat.id];
      if (!catInfo) continue;

      if (name && !catInfo.name.toLowerCase().includes(name.toLowerCase())) {
        continue;
      }

      if (!categoryTotals[cat.id]) {
        categoryTotals[cat.id] = {
          id: cat.id,
          name: catInfo.name,
          value: 0,
        };
      }

      categoryTotals[cat.id].value += Number(s.value);
    }
  }

  return Object.values(categoryTotals);
};

type GetExpensesParams = {
  fromDate?: Date;
  toDate?: Date;
  name?: string | string[];
  excludeNames?: string[];
  mode?: 'expenses' | 'revenues' | 'all';
  useAbsolute?: boolean;
};

const normalize = (s?: string) =>
  (s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim();

const buildNamePredicate = (opts: {
  include?: string | string[];
  exclude?: string[];
}) => {
  const includes = Array.isArray(opts.include)
    ? opts.include.map(normalize).filter(Boolean)
    : opts.include
    ? [normalize(opts.include)]
    : [];
  const excludes = (opts.exclude ?? []).map(normalize).filter(Boolean);

  return (catNameRaw?: string) => {
    const n = normalize(catNameRaw);
    if (!n) return false;

    // Se houver includes, precisa bater em pelo menos um
    const passInclude =
      includes.length === 0 || includes.some((i) => n.includes(i));
    if (!passInclude) return false;

    // Se bater em algum exclude, descarta
    const passExclude = !excludes.some((e) => n.includes(e));
    return passExclude;
  };
};

export const getExpensesByCategoryForDRE = async ({
  fromDate,
  toDate,
  name,
  excludeNames,
  mode = 'expenses',
  useAbsolute = true,
}: GetExpensesParams) => {
  const where: any = {};

  if (fromDate || toDate) {
    where.date = {};
    if (fromDate) where.date.gte = fromDate;
    if (toDate) where.date.lte = toDate;
  }

  const statements = await prisma.statements.findMany({
    where,
    select: {
      value: true,
      categories: true,
    },
  });

  const categoriesDb = await prisma.category.findMany({
    select: { id: true, name: true, isNeutral: true },
  });

  const categoriesMap: Record<number, { name: string; isNeutral?: boolean }> =
    Object.fromEntries(
      categoriesDb.map((c) => [c.id, { name: c.name, isNeutral: c.isNeutral }])
    );

  const namePredicate = buildNamePredicate({
    include: name,
    exclude: excludeNames,
  });

  const valuePredicate =
    mode === 'all'
      ? (_: number) => true
      : mode === 'expenses'
      ? (v: number) => v < 0
      : (v: number) => v > 0;

  const categoryTotals: Record<
    number,
    { id: number; name: string; value: number }
  > = {};

  for (const s of statements) {
    const rawVal = Number(s.value ?? 0);
    if (!valuePredicate(rawVal)) continue;

    if (!s.categories) continue;
    const cats = s.categories as { id: number }[];

    const hasNeutral = cats.some(
      (cat) => categoriesMap[cat.id]?.isNeutral === true
    );
    if (hasNeutral) continue;

    for (const cat of cats) {
      const info = categoriesMap[cat.id];
      if (!info) continue;

      if (!namePredicate(info.name)) continue;

      if (!categoryTotals[cat.id]) {
        categoryTotals[cat.id] = { id: cat.id, name: info.name, value: 0 };
      }

      categoryTotals[cat.id].value += useAbsolute ? Math.abs(rawVal) : rawVal;
    }
  }

  return Object.values(categoryTotals);
};
