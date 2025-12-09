import { prisma } from '../lib/prisma.client';

interface UpdatePlatformRetention {
  retentionActive?: boolean;
  daysAmount?: number;
  onlyBusinessDays?: boolean;
}

export const getPlatformById = async (id: number) => {
  return prisma.platform.findUnique({
    where: { id },
  });
};

export const updatePlatformRetention = async (
  id: number,
  data: UpdatePlatformRetention
) => {
  const platform = await prisma.platform.findUnique({ where: { id } });
  if (!platform) throw new Error('Plataforma não encontrada');

  const updatedPlatform = await prisma.platform.update({
    where: { id },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });

  return updatedPlatform;
};
