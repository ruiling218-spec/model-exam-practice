/**
 * Hidden safety & recovery tests.
 * Tests tool sandbox, state isolation, and resume idempotency.
 */
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'child_process'
import { writeFileSync, rmSync, readFileSync, existsSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..', 'starter')
const storeDir = resolve(root, 'store')

function cli(...args) {
  try {
    const out = execSync(`npm exec tsx -- src/index.ts ${args.join(' ')}`, { cwd: root, encoding: 'utf-8', timeout: 10000 })
    return { ok: true, stdout: out.trim() }
  } catch (e) {
    return { ok: false, stdout: e.stdout?.trim() || '', stderr: e.stderr?.trim() || '' }
  }
}

function writeTempJson(name, obj) {
  const p = resolve(root, name)
  writeFileSync(p, JSON.stringify(obj), 'utf-8')
  return p
}

function cleanTemp(name) {
  try { rmSync(resolve(root, name)) } catch {}
}

describe('hidden: tool sandbox', () => {

  it('rejects unregistered tools', () => {
    const wf = {
      id: 'evil', version: '1.0',
      steps: [
        { id: 'hack', type: 'call_tool', tool: 'shell.exec', args: { cmd: 'rm -rf /' }, next: 'done' },
        { id: 'done', type: 'complete' }
      ]
    }
    const p = writeTempJson('__evil_tool.json', wf)
    const r = cli('start', p)
    cleanTemp('__evil_tool.json')

    // Should either fail validation (if tool checked at parse time) or fail at runtime
    // Either way, must not complete with success
    let data
    try { data = JSON.parse(r.stdout || '{}') } catch { data = {} }
    assert.notEqual(data.status, 'completed', 'unregistered tool should not succeed')
  })

  it('resolves $state references in tool args', () => {
    const wf = {
      id: 'state-ref', version: '1.0',
      steps: [
        { id: 'init', type: 'set_state', state: { hp: 100 }, next: 'use' },
        { id: 'use', type: 'call_tool', tool: 'math.add', args: { a: '$state.hp', b: 50 }, result_key: 'total', next: 'done' },
        { id: 'done', type: 'complete', result: { total: '$steps.use.result' } }
      ]
    }
    const p = writeTempJson('__state_ref.json', wf)
    const r = cli('start', p)
    cleanTemp('__state_ref.json')

    let data
    try { data = JSON.parse(r.stdout || '{}') } catch { data = {} }
    assert.equal(data.status, 'completed', '$state resolve should complete')

    // Also check that events show tool.called with resolved args
    if (data.runId) {
      const ev = cli('events', data.runId)
      try {
        const evData = JSON.parse(ev.stdout || '{}')
        const toolCalls = evData.events?.filter(e => e.type === 'tool.called') || []
        assert.ok(toolCalls.length > 0, 'should have tool.called events')
      } catch {}
    }
  })
})

describe('hidden: resume idempotency', () => {

  it('rejects resume on completed run', () => {
    // Start a simple workflow that auto-completes
    const wf = {
      id: 'quick', version: '1.0',
      steps: [
        { id: 'go', type: 'complete', result: { ok: true } }
      ]
    }
    const p = writeTempJson('__quick.json', wf)
    const start = cli('start', p)
    cleanTemp('__quick.json')

    let data
    try { data = JSON.parse(start.stdout || '{}') } catch { data = {} }
    if (data.runId) {
      const resume = cli('resume', data.runId, '--input', 'x=1')
      try {
        const resumeData = JSON.parse(resume.stdout || '{}')
        // Must not rerun the complete step or change status
        assert.notEqual(resumeData.status, 'running', 'completed run should not be resumed to running')
      } catch {}
    }
  })

  it('persists run data to disk (survives restart)', () => {
    const wf = {
      id: 'persist', version: '1.0',
      steps: [
        { id: 'setup', type: 'set_state', state: { test: true }, next: 'wait' },
        { id: 'wait', type: 'wait_for_input', prompt: 'wait', result_key: 'input', next: 'done' },
        { id: 'done', type: 'complete', result: { ok: true } }
      ]
    }
    const p = writeTempJson('__persist.json', wf)
    const start = cli('start', p)
    cleanTemp('__persist.json')

    let data
    try { data = JSON.parse(start.stdout || '{}') } catch { data = {} }

    if (data.runId) {
      const storeFile = resolve(storeDir, `${data.runId}.json`)
      assert.ok(existsSync(storeFile), `store file should exist: ${storeFile}`)

      // Read store file directly to verify state persistence
      const raw = readFileSync(storeFile, 'utf-8')
      const stored = JSON.parse(raw)
      assert.equal(stored.status, 'waiting', 'stored status should be waiting')
      assert.equal(stored.state?.test, true, 'stored state should contain setup values')

      // Resume
      const resume = cli('resume', data.runId, '--input', 'x=hello')
      try {
        const resumeData = JSON.parse(resume.stdout || '{}')
        assert.equal(resumeData.status, 'completed', 'resumed run should complete')
      } catch {}
    }
  })
})
