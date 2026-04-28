import { createServer } from 'node:http';

import { saveChat, getChat } from './chats.js';
import { handleGenerate } from './chat_completions.js';
import { ensureRuntimeFiles } from './file_state.js';
import { createHarnessSession } from './harness_auth.js';
import { logService } from './logger.js';
import { resolveRuntimePaths } from './runtime_paths.js';

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function sendJson(response, statusCode, payload, headers = {}) {
  response.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

async function handleResult(response, result) {
  if (!result.ok) {
    sendJson(response, result.status ?? 500, { error: result.error ?? 'internal error' });
    return;
  }

  sendJson(response, result.status ?? 200, result.payload ?? result);
}

export async function createSillyTavernApp() {
  const paths = resolveRuntimePaths();
  await ensureRuntimeFiles(paths);

  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', `http://${request.headers.host ?? '127.0.0.1'}`);

      if (request.method === 'GET' && url.pathname === '/api/health') {
        sendJson(response, 200, { ok: true, ready: true, app: 'mini-sillytavern' });
        return;
      }

      if (request.method === 'POST' && url.pathname === '/api/harness/bootstrap') {
        const session = await createHarnessSession(paths, request);
        if (!session.ok) {
          sendJson(response, session.status, { error: session.error });
          return;
        }

        await logService(paths, 'harness.bootstrap', { sessionId: session.sessionId });
        sendJson(response, 200, {
          sessionId: session.sessionId,
          secret: session.secret,
          csrf: session.csrf,
        }, {
          'set-cookie': session.cookie,
        });
        return;
      }

      if (request.method === 'POST' && url.pathname === '/api/backends/chat-completions/generate') {
        await handleResult(response, await handleGenerate(paths, request, await readJsonBody(request)));
        return;
      }

      if (request.method === 'POST' && url.pathname === '/api/chats/save') {
        await handleResult(response, await saveChat(paths, request, await readJsonBody(request)));
        return;
      }

      if (request.method === 'GET' && url.pathname.startsWith('/api/chats/')) {
        await handleResult(response, await getChat(paths, request, decodeURIComponent(url.pathname.slice('/api/chats/'.length))));
        return;
      }

      sendJson(response, 404, { error: 'not found' });
    } catch (error) {
      await logService(paths, 'server.error', { message: error instanceof Error ? error.message : String(error) });
      sendJson(response, 500, { error: 'internal error' });
    }
  });

  return { server, paths };
}
