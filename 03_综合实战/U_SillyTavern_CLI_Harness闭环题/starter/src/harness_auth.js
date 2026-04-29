import { randomUUID } from 'node:crypto';

import { readJsonFile, writeJsonFile } from './file_state.js';

function getRemoteAddress(request) {
  return request.socket.remoteAddress ?? '';
}

export function isLoopbackAddress(address) {
  return ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address);
}

function parseCookie(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        return index === -1 ? [part, ''] : [part.slice(0, index), part.slice(index + 1)];
      }),
  );
}

export async function createHarnessSession(paths, request) {
  if (!isLoopbackAddress(getRemoteAddress(request))) {
    return { ok: false, status: 403, error: 'harness requires loopback client' };
  }

  const state = await readJsonFile(paths.sessionsFile, { sessions: {} });
  const sessionId = randomUUID();
  const secret = randomUUID();
  const csrf = randomUUID();
  state.sessions[sessionId] = { sessionId, secret, csrf, createdAtIso: new Date().toISOString() };
  await writeJsonFile(paths.sessionsFile, state);

  return { ok: true, sessionId, secret, csrf, cookie: `st_session=${sessionId}` };
}

export async function requireHarnessSession(paths, request) {
  if (!isLoopbackAddress(getRemoteAddress(request))) {
    return { ok: false, status: 403, error: 'harness requires loopback client' };
  }

  const cookies = parseCookie(request.headers.cookie ?? '');
  const sessionId = cookies.st_session;
  const secret = request.headers['x-harness-secret'];
  const csrf = request.headers['x-csrf-token'];
  const state = await readJsonFile(paths.sessionsFile, { sessions: {} });
  const session = sessionId ? state.sessions[sessionId] : null;

  if (!session || session.secret !== secret || session.csrf !== csrf) {
    return { ok: false, status: 401, error: 'invalid harness session' };
  }

  return { ok: true, session };
}
