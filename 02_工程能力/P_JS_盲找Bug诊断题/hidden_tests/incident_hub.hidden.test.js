import test from "node:test";
import assert from "node:assert/strict";

import { createIncidentHub } from "../starter/src/create_incident_hub.js";

test("temporary ttl subscriptions clear their pending timer when unsubscribed early", () => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  const pendingTimers = new Set();

  globalThis.setTimeout = (callback, delay) => {
    const token = { callback, delay };
    pendingTimers.add(token);
    return token;
  };
  globalThis.clearTimeout = (token) => {
    pendingTimers.delete(token);
  };

  try {
    const hub = createIncidentHub({ historyLimit: 4 });
    const stop = hub.subscribe("*", () => {}, { mode: "audit", ttlMs: 5000 });

    assert.equal(pendingTimers.size, 1);

    stop();

    assert.equal(pendingTimers.size, 0);
  } finally {
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});
