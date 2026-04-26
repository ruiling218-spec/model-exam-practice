import test from "node:test";
import assert from "node:assert/strict";

import { rollupSessionsByLocalWeek } from "./rollup_weekly_sessions.js";

test("aggregates sessions in the same local week", () => {
  const result = rollupSessionsByLocalWeek(
    [
      { startedAt: "2026-04-08T01:00:00Z", minutes: 20 },
      { startedAt: "2026-04-09T03:00:00Z", minutes: 10 }
    ],
    480
  );

  assert.deepEqual(result, [{ weekStart: "2026-04-06", count: 2, minutes: 30 }]);
});

test("keeps sunday-late and monday-early UTC sessions in the same previous local week when offset is negative", () => {
  const result = rollupSessionsByLocalWeek(
    [
      { startedAt: "2026-04-06T00:30:00Z", minutes: 15 },
      { startedAt: "2026-04-05T23:30:00Z", minutes: 45 }
    ],
    -120
  );

  assert.deepEqual(result, [{ weekStart: "2026-03-30", count: 2, minutes: 60 }]);
});

test("does not mutate input order", () => {
  const sessions = [
    { startedAt: "2026-04-09T03:00:00Z", minutes: 10 },
    { startedAt: "2026-04-08T01:00:00Z", minutes: 20 }
  ];
  const original = sessions.map((session) => ({ ...session }));

  rollupSessionsByLocalWeek(sessions, 0);

  assert.deepEqual(sessions, original);
});
