export async function register() {
  if (
    process.env.NEXT_RUNTIME !== 'nodejs' ||
    process.env.NODE_ENV !== 'production' ||
    process.env.NEXT_PHASE === 'phase-production-build'
  )
    return;
  const { reportProductionStorage, validateProductionConfig } = await import(
    './src/server/production.js'
  );
  validateProductionConfig();
  reportProductionStorage();

  const { getStore } = await import('./src/server/store.js');
  const { cleanExpiredRateLimits } = await import('./src/server/rate-limit.js');
  const cleanup = async () => {
    try {
      const store = await getStore();
      await store.cleanExpiredSessions();
      await cleanExpiredRateLimits();
    } catch (error) {
      console.error(`Scheduled cleanup failed: ${error.message}`);
    }
  };
  setInterval(cleanup, 60 * 60 * 1000).unref();
}
