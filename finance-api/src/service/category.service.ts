import { CategoryType } from '@prisma/client';
import { prisma } from '../lib/prisma.client';
import { createOrUpdateDre } from './dre.service';
import { categorizeStatement } from './statements.service';

export const listCategories = async (limit: number, offset: number) => {
  const [categories, total] = await Promise.all([
    prisma.category.findMany({
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { patterns: true, sections: true },
    }),
    prisma.category.count(),
  ]);

  return [categories, total] as const;
};

export const getCategoryById = async (id: number) => {
  return prisma.category.findUnique({
    where: { id },
    include: { patterns: true, sections: true },
  });
};

export const createCategory = async (
  name: string,
  type: CategoryType,
  patterns?: string[],
  value?: number,
  isNeutral?: boolean
) => {
  const category = await prisma.category.create({
    data: {
      name,
      patterns: {
        create: (patterns || []).map((p) => ({ pattern: p })),
      },
      type,
      value,
      isNeutral,
    },
    include: { patterns: true },
  });

  if (patterns?.length) {
    const statements = await prisma.statements.findMany();
    for (const s of statements) {
      const matchedCategories = await categorizeStatement(
        s.description,
        s.value
      );
      if (matchedCategories.length) {
        await prisma.statements.update({
          where: { id: s.id },
          data: { categories: matchedCategories },
        });
      }
    }
  }

  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return category;
};

export const updateCategory = async (
  id: number,
  name?: string,
  type?: CategoryType,
  value?: number,
  patterns?: string[],
  isNeutral?: boolean
) => {
  const category = await prisma.category.update({
    where: { id },
    data: {
      name,
      type,
      value,
      isNeutral,
      patterns: patterns
        ? {
            deleteMany: {},
            create: patterns.map((p) => ({ pattern: p })),
          }
        : undefined,
    },
    include: { patterns: true },
  });

  const statements = await prisma.statements.findMany();

  for (const s of statements) {
    let categories = Array.isArray(s.categories) ? (s.categories as any[]) : [];

    categories = categories.map((c) =>
      c.id === id && name ? { ...c, name } : c
    );

    if (patterns) {
      const matchedCategories = await categorizeStatement(
        s.description,
        s.value
      );
      categories = matchedCategories;
    }

    const isDifferent =
      JSON.stringify(s.categories) !== JSON.stringify(categories);

    if (isDifferent) {
      await prisma.statements.update({
        where: { id: s.id },
        data: { categories },
      });
    }
  }

  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return category;
};

export const deleteCategory = async (id: number) => {
  await prisma.categoryPattern.deleteMany({ where: { categoryId: id } });

  const statements = await prisma.statements.findMany();
  const statementsWithCategories = statements.filter(
    (s) => Array.isArray(s.categories) && s.categories.length > 0
  );

  for (const stmt of statementsWithCategories) {
    const filteredCategories = (
      stmt.categories as { id: number; name: string }[]
    ).filter((c) => c.id !== id);

    await prisma.statements.update({
      where: { id: stmt.id },
      data: { categories: filteredCategories.length ? filteredCategories : [] },
    });
  }

  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return prisma.category.delete({ where: { id } });
};
