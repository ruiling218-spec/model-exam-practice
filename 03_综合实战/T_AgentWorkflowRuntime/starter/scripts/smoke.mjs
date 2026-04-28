#!/usr/bin/env node

/**
 * Smoke test: verifies CLI commands work end-to-end
 * Run: node scripts/smoke.mjs
 */

import { execSync } from 'child_process'
import { existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

function run(cmd) {
  try {
    const out = execSync(cmd, { cwd: root, encoding: 'utf-8', timeout: 10000 })
    return { ok: true, stdout: out.trim() }
  } catch (e) {
    return { ok: false, stdout: e.stdout?.trim() || '', stderr: e.stderr?.trim() || '' }
  }
}

let passed = 0
let failed = 0

function check(name, result, predicate) {
  try {
    const data = JSON.parse(result.stdout)
    if (predicate(data)) {
      console.log(`  PASS  ${name}`)
      passed++
    } else {
      console.log(`  FAIL  ${name} — predicate not met`)
      console.log(`        output: ${result.stdout.slice(0, 200)}`)
      failed++
    }
  } catch {
    console.log(`  FAIL  ${name} — invalid JSON or no output`)
    console.log(`        output: ${result.stdout?.slice(0, 200) || '(none)'}`)
    failed++
  }
}

console.log('smoke test: Agent Workflow Runtime')
console.log()

// Ensure store dir exists
if (!existsSync(join(root, 'store'))) mkdirSync(join(root, 'store'))

// 1. Validate valid files
const validFiles = ['examples/simple-countdown.json', 'examples/branch-condition.json', 'examples/wait-and-resume.json']
for (const f of validFiles) {
  check(`validate ${f}`, run(`tsx src/index.ts validate ${f}`), d => d.valid === true)
}

// 2. Validate invalid files
check('validate bad-cycle.json', run('tsx src/index.ts validate examples/bad-cycle.json'), d => d.valid === false)
check('validate bad-unknown-type.json', run('tsx src/index.ts validate examples/bad-unknown-type.json'), d => d.valid === false)

// 3. Start countdown workflow
let countdownRunId
{
  const r = run('tsx src/index.ts start examples/simple-countdown.json')
  check('start countdown', r, d => d.runId && d.runId.length > 0)
  try { countdownRunId = JSON.parse(r.stdout).runId } catch {}
}

// 4. Status
if (countdownRunId) {
  check(`status ${countdownRunId}`, run(`tsx src/index.ts status ${countdownRunId}`), d => d.status === 'completed')
}

// 5. Events
if (countdownRunId) {
  check(`events ${countdownRunId}`, run(`tsx src/index.ts events ${countdownRunId}`), d => Array.isArray(d.events) && d.events.length > 0)
}

// 6. Wait-and-resume
let waitRunId
{
  const r = run('tsx src/index.ts start examples/wait-and-resume.json')
  check('start wait-and-resume', r, d => d.status === 'waiting')
  try { waitRunId = JSON.parse(r.stdout).runId } catch {}
}

if (waitRunId) {
  check(`resume ${waitRunId}`, run(`tsx src/index.ts resume ${waitRunId} --input name=World`), d => d.status === 'completed')
}

console.log()
console.log(`Result: ${passed} passed, ${failed} failed`)
process.exit(failed > 0 ? 1 : 0)
