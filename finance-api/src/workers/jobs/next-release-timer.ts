import cron from 'node-cron';
import { prisma } from '../../lib/prisma.client';
import { updateMonthlyOverview } from '../../service/overview.service';
import { getUpcomingReleasesWindow } from '../../service/retention.guard';
import { withRedisLock } from '../../utils/redis-lock';

const timersByBucket = new Map<string, NodeJS.Timeout>();

function bucketStart(d: Date) {
  const x = new Date(d);
  x.setSeconds(0, 0);
  return x;
}
function bucketEnd(d: Date) {
  const x = new Date(d);
  x.setSeconds(59, 999);
  return x;
}

function bucketKey(d: Date) {
  return bucketStart(d).toISOString().slice(0, 16);
}

function monthRef(y: number, m: number) {
  return new Date(y, m, 15);
}

async function getBucketSales(start: Date, end: Date) {
  return prisma.sales.findMany({
    where: {
      retentionActiveAtSale: true,
      status: 'PAID',
      releaseAt: { gte: start, lte: end },
    },
    select: { createdAt: true, releaseAt: true },
  });
}

async function runReleaseBucket(start: Date) {
  const end = bucketEnd(start);
  const sales = await getBucketSales(start, end);
  if (!sales.length) return;

  const months = new Set<string>();
  for (const s of sales) {
    if (s.releaseAt)
      months.add(`${s.releaseAt.getFullYear()}-${s.releaseAt.getMonth()}`);
    else {
      months.add(`${s.createdAt.getFullYear()}-${s.createdAt.getMonth()}`);
    }
  }

  const now = new Date();
  months.add(`${now.getFullYear()}-${now.getMonth()}`);

  for (const tag of months) {
    const [y, m] = tag.split('-').map(Number);
    await updateMonthlyOverview(monthRef(y, m));
  }
}

export async function primeNextReleaseTimers(windowMinutes = 55, limit = 1000) {
  await withRedisLock('lock:overview:prime-timers', 15, async () => {
    const releases = await getUpcomingReleasesWindow(windowMinutes, limit);
    if (!releases.length) return;

    for (const r of releases) {
      const key = bucketKey(r.releaseAt!);
      if (timersByBucket.has(key)) continue;

      const delay = Math.max(
        0,
        bucketStart(r.releaseAt!).getTime() - Date.now()
      );
      const capped = Math.min(delay, windowMinutes * 60 * 1000);

      const t = setTimeout(async () => {
        try {
          await withRedisLock(`lock:overview:bucket:${key}`, 55, async () => {
            await runReleaseBucket(bucketStart(r.releaseAt!));
          });
        } finally {
          timersByBucket.delete(key);
        }
      }, capped);

      timersByBucket.set(key, t);
    }
  });
}

/** Cron leve a cada 5 minutos para reabastecer timers (pega vendas novas). */
export function startNextReleasePrimerCron5m() {
  cron.schedule(
    '*/5 * * * *',
    async () => {
      await primeNextReleaseTimers(55, 1000);
    },
    { timezone: 'America/Sao_Paulo' }
  );
}

/** Compat: abastece uma vez no boot (sem esperar cron). */
export async function startNextReleaseTimer() {
  await primeNextReleaseTimers(55, 1000);
}
