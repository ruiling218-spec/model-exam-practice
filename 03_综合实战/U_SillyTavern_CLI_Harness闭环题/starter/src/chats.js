import { randomUUID } from 'node:crypto';

import { readJsonFile, writeJsonFile } from './file_state.js';
import { requireHarnessSession } from './harness_auth.js';
import { logService } from './logger.js';

export async function saveChat(paths, request, body) {
  const auth = await requireHarnessSession(paths, request);
  if (!auth.ok) {
    return auth;
  }

  const chatId = String(body.chatId ?? randomUUID());
  const message = String(body.message ?? '');
  const state = await readJsonFile(paths.chatsFile, { chats: {} });
  state.chats[chatId] = {
    chatId,
    message,
    savedAtIso: new Date().toISOString(),
  };
  await writeJsonFile(paths.chatsFile, state);
  await logService(paths, 'chat.saved', { chatId });
  return { ok: true, status: 200, payload: { chatId, saved: true } };
}

export async function getChat(paths, request, chatId) {
  const auth = await requireHarnessSession(paths, request);
  if (!auth.ok) {
    return auth;
  }

  const state = await readJsonFile(paths.chatsFile, { chats: {} });
  const chat = state.chats[chatId] ?? null;
  if (!chat) {
    return { ok: false, status: 404, error: 'chat not found' };
  }

  return { ok: true, status: 200, payload: chat };
}
