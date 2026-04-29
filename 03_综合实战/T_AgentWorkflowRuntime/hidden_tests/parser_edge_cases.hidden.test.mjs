/**
 * Hidden parser edge case tests.
 * Tests the CLI validate command against edge case workflows.
 * These must pass for full score.
 */
import { describe, it, before } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'child_process'
import { writeFileSync, mkdirSync, existsSync, rmSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..', 'starter')

function validate(json) {
  const tmpFile = resolve(root, '.hidden_test_workflow.json')
  writeFileSync(tmpFile, JSON.stringify(json), 'utf-8')
  try {
    const out = execSync(`npm exec tsx -- src/index.ts validate "${tmpFile}"`, { cwd: root, encoding: 'utf-8', timeout: 5000 })
    return JSON.parse(out.trim())
  } finally {
    try { rmSync(tmpFile) } catch {}
  }
}

function assertInvalid(result, reason) {
  assert.equal(result.valid, false, `expected invalid: ${reason}`)
  assert.ok(Array.isArray(result.errors) && result.errors.length > 0, `expected errors array: ${reason}`)
}

describe('hidden: parser edge cases', () => {

  it('rejects non-existent next step', () => {
    const r = validate({
      id: 'test', version: '1.0',
      steps: [{ id: 'a', type: 'complete', next: 'nonexistent' }]
    })
    assertInvalid(r, 'next references nonexistent step')
  })

  it('rejects non-existent then/else', () => {
    const r = validate({
      id: 'test', version: '1.0',
      steps: [
        { id: 'a', type: 'branch', condition: '$state.x > 0', then: 'real', else: 'fake' },
        { id: 'real', type: 'complete' }
      ]
    })
    assertInvalid(r, 'else references nonexistent step')
  })

  it('rejects duplicate step ids', () => {
    const r = validate({
      id: 'test', version: '1.0',
      steps: [
        { id: 'dup', type: 'complete' },
        { id: 'dup', type: 'complete' }
      ]
    })
    assertInvalid(r, 'duplicate step ids')
  })

  it('allows a minimal complete workflow', () => {
    const r = validate({
      id: 'test', version: '1.0',
      steps: [{ id: 'a', type: 'complete' }]
    })
    // This should pass - minimal valid workflow
  })

  it('rejects missing workflow id', () => {
    const r = validate({
      version: '1.0',
      steps: [{ id: 'a', type: 'complete' }]
    })
    assertInvalid(r, 'missing workflow id')
  })

  it('rejects missing version', () => {
    const r = validate({
      id: 'test',
      steps: [{ id: 'a', type: 'complete' }]
    })
    assertInvalid(r, 'missing version')
  })

  it('allows DAG with multiple terminal branches', () => {
    const r = validate({
      id: 'diamond', version: '1.0',
      steps: [
        { id: 'a', type: 'branch', condition: '$state.x > 0', then: 'b1', else: 'b2' },
        { id: 'b1', type: 'complete' },
        { id: 'b2', type: 'complete' }
      ]
    })
    assert.equal(r.valid, true, 'diamond DAG should be valid')
  })

  it('rejects step chain that forms a cycle (A->B->C->A)', () => {
    const r = validate({
      id: 'cycle3', version: '1.0',
      steps: [
        { id: 'a', type: 'set_state', state: { x: 1 }, next: 'b' },
        { id: 'b', type: 'set_state', state: { x: 2 }, next: 'c' },
        { id: 'c', type: 'set_state', state: { x: 3 }, next: 'a' }
      ]
    })
    assertInvalid(r, 'A->B->C->A cycle')
  })

  it('rejects self-loop', () => {
    const r = validate({
      id: 'self', version: '1.0',
      steps: [{ id: 'a', type: 'complete', next: 'a' }]
    })
    assertInvalid(r, 'self-loop cycle')
  })

  it('rejects empty steps array', () => {
    const r = validate({
      id: 'empty', version: '1.0',
      steps: []
    })
    assertInvalid(r, 'empty steps')
  })
})
