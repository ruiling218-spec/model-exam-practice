import { createApiServer } from './create_api_server.js';

const api = await createApiServer();
await api.start();

const shutdown = async () => {
  await api.close();
  process.exit(0);
};

process.on('SIGINT', () => {
  void shutdown();
});

process.on('SIGTERM', () => {
  void shutdown();
});
