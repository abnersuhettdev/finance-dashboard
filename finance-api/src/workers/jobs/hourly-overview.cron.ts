import cron from 'node-cron';
import { updateMonthlyOverview } from '../../service/overview.service';
import { hasRelevantRetentionSales } from '../../service/retention.guard';
import { withRedisLock } from '../../utils/redis-lock';
import { startNextReleaseTimer } from './next-release-timer';

function monthRef(y: number, m: number) {
  return new Date(y, m, 15);
}

async function runHourlyRecalc() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  await updateMonthlyOverview(monthRef(y, m));
}

export function startHourlyOverviewCron() {
  cron.schedule(
    '0 * * * *',
    async () => {
      await withRedisLock('lock:overview:hourly', 55, async () => {
        const shouldRun = await hasRelevantRetentionSales();
        if (!shouldRun) {
          console.log('[overview-cron] skip: no retention sales');
          return;
        }
        await runHourlyRecalc();
        console.log('[overview-cron] updated');

        await startNextReleaseTimer();
      });
    },
    { timezone: 'America/Sao_Paulo' }
  );
}
