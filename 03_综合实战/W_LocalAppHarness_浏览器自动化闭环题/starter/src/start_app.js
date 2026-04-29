import { createLocalAppServer } from './web_app.js';

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? '0');
const { server, rootDir } = createLocalAppServer();

server.listen(port, host, () => {
  const address = server.address();
  const ready = {
    event: 'app.ready',
    host,
    port: typeof address === 'object' && address ? address.port : port,
    rootDir,
  };
  process.stdout.write(`${JSON.stringify(ready)}\n`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
