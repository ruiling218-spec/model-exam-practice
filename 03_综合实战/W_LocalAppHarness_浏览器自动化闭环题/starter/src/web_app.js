import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = join(__dirname, 'public');

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
]);

function send(response, statusCode, body, headers = {}) {
  response.writeHead(statusCode, headers);
  response.end(body);
}

function resolvePublicPath(pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const normalized = normalize(requested).replace(/^(\.\.[/\\])+/, '');
  return join(publicDir, normalized);
}

export function createLocalAppServer() {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? '127.0.0.1'}`);

      if (url.pathname === '/health') {
        send(response, 200, JSON.stringify({ ok: true, ready: true }), {
          'content-type': 'application/json; charset=utf-8',
        });
        return;
      }

      const filePath = resolvePublicPath(url.pathname);
      if (!filePath.startsWith(publicDir)) {
        send(response, 403, 'forbidden');
        return;
      }

      const body = await readFile(filePath);
      send(response, 200, body, {
        'content-type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
    } catch {
      send(response, 404, 'not found', { 'content-type': 'text/plain; charset=utf-8' });
    }
  });

  return { server, rootDir: publicDir };
}
