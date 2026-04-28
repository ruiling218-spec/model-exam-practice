import { createSillyTavernApp } from './server-main.js';

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? '0');
const { server, paths } = await createSillyTavernApp();

server.listen(port, host, () => {
  const address = server.address();
  const ready = {
    event: 'server.ready',
    host,
    port: typeof address === 'object' && address ? address.port : port,
    dataDir: paths.dataDir,
  };
  process.stdout.write(`${JSON.stringify(ready)}\n`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
