import { startHourlyOverviewCron } from './hourly-overview.cron';
import {
  startNextReleasePrimerCron5m,
  startNextReleaseTimer,
} from './next-release-timer';

export default async function startJobs() {
  console.log('[jobs] starting hourly cron & next-release primer…');
  startHourlyOverviewCron(); // rede de segurança + reabastece no topo da hora
  startNextReleasePrimerCron5m(); // pega vendas novas a cada 5 min
  await startNextReleaseTimer(); // abastece imediatamente no boot
}
