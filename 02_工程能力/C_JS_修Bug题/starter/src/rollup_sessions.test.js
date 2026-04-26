import test from "node:test";
import assert from "node:assert/strict";

import { rollupSessionsByLocalDay } from "./rollup_sessions.js";

test("aggregates sessions on the same local day when offset is positive", () => {
  const result = rollupSessionsByLocalDay(
    [
      { startedAt: "2026-04-04T16:30:00Z", minutes: 20 },
      { startedAt: "2026-04-05T02:00:00Z", minutes: 10 }
    ],
    480
  );

  assert.deepEqual(result, [{ day: "2026-04-05", minutes: 30 }]);
});

test("keeps cross-midnight UTC sessions on the same local day when offset is negative", () => {
  const result = rollupSessionsByLocalDay(
    [
      { startedAt: "2026-04-05T00:30:00Z", minutes: 15 },
      { startedAt: "2026-04-04T23:30:00Z", minutes: 45 }
    ],
    -120
  );

  assert.deepEqual(result, [{ day: "2026-04-04", minutes: 60 }]);
});
