import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

function fail(message) {
  console.error(message);
  process.exit(1);
}

const report = await readFile('harness_report.md', 'utf8');
if (/placeholder/i.test(report) || report.trim().length < 400) {
  fail('harness_report.md still looks like a placeholder');
}

const srcFiles = readdirSync('src').filter(file => file.endsWith('.js'));
const source = (await Promise.all(srcFiles.map(file => readFile(join('src', file), 'utf8')))).join('\n');

for (const forbidden of ['not implemented yet', 'TODO: implement']) {
  if (source.includes(forbidden)) fail(`starter still contains placeholder text: ${forbidden}`);
}

for (const required of ['playwright', 'chromium', 'page.goto', 'stdio', 'replay', 'trace']) {
  if (!source.includes(required)) fail(`expected harness implementation to mention ${required}`);
}

const html = await readFile('src/public/index.html', 'utf8');
const app = await readFile('src/public/app.js', 'utf8');
for (const required of ['Checkout Harness Demo', 'data-testid="catalog-panel"', 'data-testid="place-order"']) {
  if (!html.includes(required)) fail(`public app appears modified or incomplete: ${required}`);
}
for (const required of ['coupon.check_started', 'order.completed', 'window.__HARNESS_EVENTS__']) {
  if (!app.includes(required)) fail(`public app behavior appears modified or incomplete: ${required}`);
}

console.log('quality gate passed');
