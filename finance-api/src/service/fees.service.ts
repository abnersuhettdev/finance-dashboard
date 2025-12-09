import { prisma } from '../lib/prisma.client';
import { createOrUpdateDre } from './dre.service';

type CreateFeeInput = {
  name: string;
  type: 'FIXED' | 'PERCENTAGE';
  value: number;
  offer?: string;
  platforms?: number[];
};

type UpdateFeeInput = Partial<CreateFeeInput>;

export const listFees = async (
  limit: number,
  offset: number,
  platforms?: number[]
) => {
  const where: any = {};

  if (platforms?.length) {
    where.platforms = {
      some: {
        id: { in: platforms },
      },
    };
  }

  const [fees, total] = await Promise.all([
    prisma.fees.findMany({
      where,
      skip: offset,
      take: limit,
      include: {
        platforms: true,
      },
      orderBy: { id: 'desc' },
    }),
    prisma.fees.count({ where }),
  ]);

  return [fees, total] as const;
};

export const getFeeById = async (id: number) => {
  return prisma.fees.findUnique({
    where: { id },
    include: { platforms: true },
  });
};

export const createFee = async (data: CreateFeeInput) => {
  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return prisma.fees.create({
    data: {
      name: data.name,
      type: data.type,
      value: data.value,
      offer: data.offer ?? '',
      platforms: data.platforms
        ? {
            connect: data.platforms.map((id) => ({ id })),
          }
        : undefined,
    },
    include: { platforms: true },
  });
};

export const updateFee = async (id: number, data: UpdateFeeInput) => {
  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return prisma.fees.update({
    where: { id },
    data: {
      name: data.name,
      type: data.type,
      value: data.value,
      offer: data.offer,
      platforms: data.platforms
        ? {
            set: [],
            connect: data.platforms.map((id) => ({ id })),
          }
        : undefined,
    },
    include: { platforms: true },
  });
};

export const deleteFee = async (id: number) => {
  const now = new Date();
  await createOrUpdateDre(now.getFullYear(), now.getMonth() + 1);

  return prisma.fees.delete({
    where: { id },
  });
};

export const getFeesByPlatform = async ({
  fromDate,
  toDate,
}: {
  fromDate?: Date;
  toDate?: Date;
}) => {
  const where: any = {};

  if (fromDate || toDate) {
    where.createdAt = {};
    if (fromDate) where.createdAt.gte = fromDate;
    if (toDate) where.createdAt.lte = toDate;
  }

  const sales = await prisma.sales.findMany({
    where,
    include: { platform: true },
  });

  const fees = await prisma.fees.findMany({
    include: { platforms: true },
  });

  const platformTotals: Record<
    number,
    { id: number; name: string; value: number }
  > = {};

  for (const sale of sales) {
    if (!sale.platform) continue;
    const platformId = sale.platform.id;

    const platformFees = fees.filter((f) =>
      f.platforms.some((p) => p.id === platformId)
    );

    for (const fee of platformFees) {
      let feeValue = 0;

      if (fee.type === 'PERCENTAGE') {
        feeValue = (sale.saleValue * fee.value) / 100;
      } else if (fee.type === 'FIXED') {
        feeValue = fee.value;
      }

      if (!platformTotals[platformId]) {
        platformTotals[platformId] = {
          id: platformId,
          name: fee.name,
          value: 0,
        };
      }

      platformTotals[platformId].value += feeValue;
    }
  }

  return Object.values(platformTotals);
};
