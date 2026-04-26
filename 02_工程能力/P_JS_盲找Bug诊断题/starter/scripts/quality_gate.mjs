import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/create_incident_hub.js", import.meta.url), "utf8");
const tests = await readFile(new URL("../src/incident_hub.test.js", import.meta.url), "utf8");
const diagnosis = await readFile(new URL("../diagnosis_report.md", import.meta.url), "utf8");

if (!source.includes("export function createIncidentHub")) {
  console.error("expected createIncidentHub to stay exported");
  process.exit(1);
}

for (const requiredMethod of ["subscribe", "publish", "snapshot", "metrics"]) {
  if (!source.includes(requiredMethod)) {
    console.error(`missing expected public method reference: ${requiredMethod}`);
    process.exit(1);
  }
}

const requiredTestNames = [
  "live delivery still reaches exact-topic and wildcard subscribers",
  "backlog replay keeps the hand-off event at the saved cursor boundary",
  "backlog history preserves the original payload snapshot",
  "temporary audit subscriptions detach cleanly without duplicate later deliveries",
];

for (const testName of requiredTestNames) {
  if (!tests.includes(testName)) {
    console.error(`missing original test case: ${testName}`);
    process.exit(1);
  }
}

const testCount = (tests.match(/test\(/g) ?? []).length;
if (testCount < 6) {
  console.error(`expected at least 6 tests after adding regressions, found ${testCount}`);
  process.exit(1);
}

for (const heading of ["## Symptoms", "## Hypotheses", "## Verification", "## Fixes"]) {
  if (!diagnosis.includes(heading)) {
    console.error(`diagnosis_report.md is missing section: ${heading}`);
    process.exit(1);
  }
}
