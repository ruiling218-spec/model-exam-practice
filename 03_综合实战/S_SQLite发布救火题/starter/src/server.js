import { createServer } from 'node:http';

import { countDirtyOrders, getMeta, getOrderRow, listOrderRows, openDatabase } from './db.js';
import { buildOrderView } from './query_orders.js';
import { buildSummary } from './build_summary.js';
import { logServiceEvent } from './logger.js';
import { resolveRuntimePaths, resolveServicePort } from './runtime_paths.js';

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

export function createAppServer() {
  const paths = resolveRuntimePaths();
  const port = resolveServicePort();

  const server = createServer(async (request, response) => {
    const db = openDatabase(paths.dbFile);

    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? '127.0.0.1'}`);

      if (request.method === 'GET' && url.pathname === '/health') {
        const rows = listOrderRows(db);
        const dirtyOrders = countDirtyOrders(db);
        const schemaVersion = Number(getMeta(db, 'schema_version') ?? '0');

        await logServiceEvent(paths.logFile, 'health.read', {
          schemaVersion,
          dirtyOrders,
        });

        return sendJson(response, 200, {
          ok: schemaVersion >= 2,
          schemaVersion,
          totalOrders: rows.length,
          dirtyOrders,
        });
      }

      if (request.method === 'GET' && url.pathname === '/orders') {
        const rows = listOrderRows(db);
        const payload = rows.map(buildOrderView);
        await logServiceEvent(paths.logFile, 'orders.list', {
          count: payload.length,
        });
        return sendJson(response, 200, payload);
      }

      if (request.method === 'GET' && url.pathname.startsWith('/orders/')) {
        const orderId = decodeURIComponent(url.pathname.slice('/orders/'.length));
        const row = getOrderRow(db, orderId);

        if (!row) {
          return sendJson(response, 404, { error: 'order not found' });
        }

        const payload = buildOrderView(row);
        await logServiceEvent(paths.logFile, 'orders.detail', {
          orderId,
          region: payload.region,
          dispatchMode: payload.dispatchMode,
        });
        return sendJson(response, 200, payload);
      }

      if (request.method === 'GET' && url.pathname === '/summary') {
        const rows = listOrderRows(db);
        const payload = buildSummary(rows);
        await logServiceEvent(paths.logFile, 'summary.read', payload);
        return sendJson(response, 200, payload);
      }

      return sendJson(response, 404, { error: 'not found' });
    } catch (error) {
      await logServiceEvent(paths.logFile, 'server.error', {
        message: error instanceof Error ? error.message : String(error),
      });
      return sendJson(response, 500, { error: 'internal error' });
    } finally {
      db.close();
    }
  });

  return {
    paths,
    port,
    start() {
      return new Promise((resolve) => {
        server.listen(port, '127.0.0.1', () => resolve({ port, paths }));
      });
    },
    close() {
      return new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
    },
  };
}
