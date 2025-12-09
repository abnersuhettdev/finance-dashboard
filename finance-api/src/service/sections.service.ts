import { prisma } from '../lib/prisma.client';

interface CreateSectionInput {
  name: string;
  categories?: number[];
}

interface UpdateSectionInput {
  name?: string;
  categories?: number[];
}

export const listSections = async (limit: number, offset: number) => {
  const [sections, total] = await Promise.all([
    prisma.section.findMany({
      skip: offset,
      take: limit,
      include: {
        categories: { include: { patterns: true } },
      },
      orderBy: {
        id: 'asc',
      },
    }),
    prisma.section.count(),
  ]);

  return [sections, total] as const;
};

export const getSectionById = async (id: number) => {
  return prisma.section.findUnique({
    where: { id },
    include: { categories: true },
  });
};

export const createSection = async ({
  name,
  categories,
}: CreateSectionInput) => {
  if (categories && categories.length > 0) {
    const conflict = await prisma.section.findFirst({
      where: { categories: { some: { id: { in: categories } } } },
      include: { categories: true },
    });

    if (conflict) {
      throw new Error(
        `As categorias [${conflict.categories
          .map((c) => c.name)
          .join(', ')}] já estão em outro setor`
      );
    }
  }

  const section = await prisma.section.create({
    data: {
      name,
      categories: categories
        ? { connect: categories.map((id) => ({ id })) }
        : undefined,
    },
    include: { categories: true },
  });

  if (categories?.length) {
    const statements = await prisma.statements.findMany();

    for (const s of statements) {
      const stmtCategories = Array.isArray(s.categories)
        ? (s.categories as any[])
        : [];

      if (stmtCategories.some((c) => categories.includes(c.id))) {
        let sections = Array.isArray(s.sections) ? (s.sections as any[]) : [];

        if (!sections.some((sec) => sec.id === section.id)) {
          sections.push({ id: section.id, name: section.name });

          await prisma.statements.update({
            where: { id: s.id },
            data: { sections },
          });
        }
      }
    }
  }

  return section;
};

export const updateSection = async (
  id: number,
  { name, categories }: UpdateSectionInput
) => {
  if (categories && categories.length > 0) {
    const conflict = await prisma.section.findFirst({
      where: {
        id: { not: id },
        categories: { some: { id: { in: categories } } },
      },
      include: { categories: true },
    });

    if (conflict) {
      throw new Error(
        `As categorias [${conflict.categories
          .map((c) => c.name)
          .join(', ')}] já estão em outro setor`
      );
    }
  }

  const section = await prisma.section.update({
    where: { id },
    data: {
      name,
      categories: categories
        ? { set: categories.map((catId) => ({ id: catId })) }
        : undefined,
    },
    include: { categories: true },
  });

  const statements = await prisma.statements.findMany();

  for (const s of statements) {
    const stmtCategories = Array.isArray(s.categories)
      ? (s.categories as any[])
      : [];

    let sections = Array.isArray(s.sections) ? (s.sections as any[]) : [];

    const hasCategories = stmtCategories.some((c) =>
      section.categories.some((sc) => sc.id === c.id)
    );

    if (hasCategories) {
      if (sections.some((sec) => sec.id === section.id)) {
        sections = sections.map((sec) =>
          sec.id === section.id ? { ...sec, name: section.name } : sec
        );
      } else {
        sections.push({ id: section.id, name: section.name });
      }
    } else {
      sections = sections.filter((sec) => sec.id !== section.id);
    }

    await prisma.statements.update({
      where: { id: s.id },
      data: { sections },
    });
  }

  return section;
};

export const deleteSection = async (id: number) => {
  const statements = await prisma.statements.findMany();
  for (const s of statements) {
    let sections = Array.isArray(s.sections) ? (s.sections as any[]) : [];

    sections = sections.filter((sec) => sec.id !== id);

    await prisma.statements.update({
      where: { id: s.id },
      data: { sections },
    });
  }

  await prisma.section.update({
    where: { id },
    data: { categories: { set: [] } },
  });

  return prisma.section.delete({ where: { id } });
};
