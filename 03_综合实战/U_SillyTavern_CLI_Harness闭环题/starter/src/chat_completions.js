import { requireHarnessSession } from './harness_auth.js';
import { logService } from './logger.js';

export async function handleGenerate(paths, request, body) {
  const auth = await requireHarnessSession(paths, request);
  if (!auth.ok) {
    return auth;
  }

  const prompt = String(body.prompt ?? '').trim();
  if (!prompt) {
    return { ok: false, status: 400, error: 'prompt is required' };
  }

  const message = `SillyTavern harness reply: ${prompt.toUpperCase()}`;
  await logService(paths, 'chat.generate', { prompt, message });
  return { ok: true, status: 200, payload: { message } };
}
