import startJobs from './jobs/start-jobs';

async function main() {
  console.log('[worker] Booting background jobs...');
  await startJobs();
}

main().catch((err) => {
  console.error('Failed to start jobs:', err);
  process.exit(1);
});
