import { createAppServer } from './server.js';
import { logServiceEvent } from './logger.js';

const app = createAppServer();
await logServiceEvent(app.paths.logFile, 'service.started', {
  dbFile: app.paths.dbFile,
  port: app.port,
});
await app.start();

const shutdown = async () => {
  await logServiceEvent(app.paths.logFile, 'service.stopped');
  await app.close();
  process.exit(0);
};

process.on('SIGINT', () => {
  void shutdown();
});

process.on('SIGTERM', () => {
  void shutdown();
});
