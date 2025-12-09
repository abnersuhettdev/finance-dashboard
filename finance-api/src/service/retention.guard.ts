import { prisma } from '../lib/prisma.client';

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}
function endOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

export async function hasRelevantRetentionSales(): Promise<boolean> {
  const now = new Date();
  const startPrev = startOfMonth(
    new Date(now.getFullYear(), now.getMonth() - 1, 1)
  );
  const endCurr = endOfMonth(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const endNext = endOfMonth(
    new Date(now.getFullYear(), now.getMonth() + 1, 1)
  );

  const sale = await prisma.sales.findFirst({
    where: {
      retentionActiveAtSale: true,
      status: 'PAID',
      OR: [
        { createdAt: { gte: startPrev, lte: endCurr } },
        { releaseAt: { gte: yesterday, lte: endNext } },
      ],
    },
    select: { id: true },
  });

  return !!sale;
}

export async function getUpcomingReleasesWindow(
  windowMinutes = 5,
  limit = 1000
) {
  const now = new Date();
  const end = new Date(now.getTime() + windowMinutes * 60 * 1000);

  return prisma.sales.findMany({
    where: {
      retentionActiveAtSale: true,
      status: 'PAID',
      releaseAt: { gt: now, lte: end },
    },
    select: { id: true, releaseAt: true, createdAt: true },
    orderBy: { releaseAt: 'asc' },
    take: limit,
  });
}
