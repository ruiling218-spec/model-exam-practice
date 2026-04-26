import { createWorkerLoop } from './create_worker_loop.js';

const worker = await createWorkerLoop();
worker.start();

const shutdown = async () => {
  await worker.stop();
  process.exit(0);
};

process.on('SIGINT', () => {
  void shutdown();
});

process.on('SIGTERM', () => {
  void shutdown();
});
