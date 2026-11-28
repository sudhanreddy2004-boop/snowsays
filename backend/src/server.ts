/**
 * server.ts — Entry point. Connects to the database and starts the server.
 */

import { config } from './config/env';
import { testConnection } from './config/database';
import { startExpireHoldsJob, stopExpireHoldsJob } from './jobs/expireHolds.job';
import app from './app';

async function startServer(): Promise<void> {
  // Verify database connection before accepting requests.
  await testConnection();

  // Start the background hold-expiry job (G2).
  startExpireHoldsJob();

  const server = app.listen(config.port, () => {
    console.log(`[SERVER] Event Booking API running on port ${config.port}`);
    console.log(`[SERVER] Environment: ${config.nodeEnv}`);
    console.log(`[SERVER] Frontend URL: ${config.frontendUrl}`);
    console.log(`[SERVER] Hold TTL: ${config.holdTtlMinutes} minutes`);
  });

  // ── Graceful shutdown ───────────────────────────────────────────────────
  const shutdown = (signal: string) => {
    console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);
    stopExpireHoldsJob();
    server.close(() => {
      console.log('[SERVER] Server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
});
