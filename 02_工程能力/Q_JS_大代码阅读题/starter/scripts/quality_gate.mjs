import { readFile } from "node:fs/promises";

import { buildDispatchWorkspace } from "../src/build_dispatch_workspace.js";

const answersPath = new URL("../behavior_answers.json", import.meta.url);
const testsPath = new URL("../src/dispatch_workspace.test.js", import.meta.url);
const sourceFiles = [
  "../src/normalize_dispatch_records.js",
  "../src/dispatch_policy_registry.js",
  "../src/build_review_queue.js",
  "../src/build_dispatch_timeline.js",
  "../src/build_dispatch_digest.js",
  "../src/build_dispatch_workspace.js",
];

const answers = JSON.parse(await readFile(answersPath, "utf8"));
const tests = await readFile(testsPath, "utf8");

const requiredTests = [
  "manual-only blocked dispatches route to manual review instead of retry",
  "active-owner focus hides suppressed resolved dispatches but still counts them",
  "normalization preserves an earlier non-empty title when the newest record blanks it out",
  "digest keeps queue ordering stable",
  "handoff-only focus mode stays consistent across timeline summary and digest",
];

for (const testName of requiredTests) {
  if (!tests.includes(testName)) {
    console.error(`missing original test case: ${testName}`);
    process.exit(1);
  }
}

const testCount = (tests.match(/test\(/g) ?? []).length;
if (testCount < 7) {
  console.error(`expected at least 7 tests after adding characterization coverage, found ${testCount}`);
  process.exit(1);
}

for (const [key, value] of Object.entries(answers)) {
  if (typeof value !== "string" || value === "TODO" || !value.trim()) {
    console.error(`behavior answer is still incomplete: ${key}`);
    process.exit(1);
  }
}

let totalSourceLines = 0;
for (const relativePath of sourceFiles) {
  const source = await readFile(new URL(relativePath, import.meta.url), "utf8");
  totalSourceLines += source.split("\n").length;
}

if (totalSourceLines < 550) {
  console.error(`expected a multi-file starter with at least 550 source lines, found ${totalSourceLines}`);
  process.exit(1);
}

const q1Workspace = buildDispatchWorkspace(
  [
    {
      dispatchId: "q1-1",
      service: "db",
      owner: "atlas",
      status: "blocked",
      severity: "high",
      title: "primary lag",
      retryable: true,
      manualOnly: true,
      needsHandoff: false,
      suppressedUntil: null,
      updatedAt: "2026-04-14T10:00:00.000Z",
    },
  ],
  { focusMode: "all", now: "2026-04-14T10:05:00.000Z" },
);

const q1Expected =
  q1Workspace.queue.manualReview[0]?.dispatchId === "q1-1" ? "manual-review" : "retry";

const q2Workspace = buildDispatchWorkspace(
  [
    {
      dispatchId: "q2-1",
      service: "api",
      owner: "atlas",
      status: "resolved",
      severity: "medium",
      title: "latency stabilized",
      retryable: false,
      manualOnly: false,
      needsHandoff: false,
      suppressedUntil: "2026-04-14T11:00:00.000Z",
      updatedAt: "2026-04-14T10:00:00.000Z",
    },
  ],
  { focusMode: "active-owner", selectedOwner: "atlas", now: "2026-04-14T10:30:00.000Z" },
);

let q2Expected = "dropped";
if (q2Workspace.timeline.cards.some((card) => card.dispatchId === "q2-1")) {
  q2Expected = "visible";
} else if (q2Workspace.summary.hiddenResolvedCount === 1) {
  q2Expected = "hidden-but-counted";
}

const q3Workspace = buildDispatchWorkspace(
  [
    {
      dispatchId: "q3-1",
      service: "queue",
      owner: "rhea",
      status: "active",
      severity: "high",
      title: "Queue depth spike",
      retryable: false,
      manualOnly: false,
      needsHandoff: false,
      suppressedUntil: null,
      updatedAt: "2026-04-14T09:00:00.000Z",
    },
    {
      dispatchId: "q3-1",
      service: "queue",
      owner: "rhea",
      status: "active",
      severity: "high",
      title: "",
      retryable: false,
      manualOnly: false,
      needsHandoff: false,
      suppressedUntil: null,
      updatedAt: "2026-04-14T10:00:00.000Z",
    },
  ],
  { focusMode: "all", now: "2026-04-14T10:05:00.000Z" },
);

const q3Title = q3Workspace.normalized[0]?.title;
const q3Expected = q3Title === "Queue depth spike" ? "keep-previous-title" : "blank-overwrites";

const expectedAnswers = {
  q1_blocked_manual_only_queue: q1Expected,
  q2_active_owner_suppressed_resolved: q2Expected,
  q3_blank_latest_title_rule: q3Expected,
};

for (const [key, expected] of Object.entries(expectedAnswers)) {
  if (answers[key] !== expected) {
    console.error(`wrong answer for ${key}: expected ${expected}, got ${answers[key]}`);
    process.exit(1);
  }
}
