// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, currentStep, readMap, ruleText } from './step-map.mjs'

const script = fileURLToPath(new URL('./step-map.mjs', import.meta.url))
const book = readFileSync(
  fileURLToPath(new URL('../RULEBOOK.md', import.meta.url)),
  'utf8',
)
const run = (cwd) =>
  execFileSync('node', [script], { input: JSON.stringify({ cwd }) }).toString()

function project(state) {
  const dir = mkdtempSync(join(tmpdir(), 'step-map-'))
  mkdirSync(join(dir, '.git'))
  if (state !== undefined) {
    mkdirSync(join(dir, 'docs'))
    writeFileSync(join(dir, 'docs', 'STATE.md'), state)
  }
  return dir
}

test('the book has 15 steps, in order, each with rules that exist', () => {
  const map = readMap(book)
  assert.equal(map.steps.length, 15)
  map.steps.forEach((step, i) => {
    assert.equal(step.number, i)
    assert.ok(step.rules.length > 0, step.name)
    for (const id of step.rules)
      assert.ok(ruleText(book, id), `${step.name}: ${id}`)
  })
  const names = map.steps.map((s) => s.name)
  assert.ok(names.indexOf('Grill') < names.indexOf('Spec'), 'grill before spec')
  assert.ok(names.indexOf('Explore') < names.indexOf('Planning talk'))
})

test('the current step is found by number or by name', () => {
  const { steps } = readMap(book)
  assert.equal(currentStep('Current step: 2 Explore', steps).name, 'Explore')
  assert.equal(currentStep('- **Current step:** 5', steps).name, 'Grill')
  assert.equal(currentStep('current step: read-back', steps).name, 'Read-back')
  assert.equal(currentStep('no such line', steps), null)
})

test("a new chat sees the map, the step and only that step's rules", () => {
  const out = run(project('# State\n\nCurrent step: 2 Explore\n'))
  assert.match(out, /## The steps in order/)
  assert.match(out, /Current step: 2 Explore \(from docs\/STATE\.md\)/)
  assert.match(out, /### \[P27\] The step map/)
  assert.match(out, /### \[F18\] Builds on and reuse/)
  assert.doesNotMatch(out, /### \[P05\]/, 'the spec rules stay out')
})

test('with no current step, the chat is told to set one', () => {
  const out = run(project('# State\n'))
  assert.match(out, /Current step: not set/)
  assert.doesNotMatch(out, /### \[/)
})

// The owner's PC test of 17 Dec: a Windows checkout can turn every line end
// into CRLF; the map must still be found, in the book and in the state file.
test('a CRLF rule book and a CRLF state file still give the map', () => {
  const crlf = (s) => s.replace(/\n/g, '\r\n')
  assert.equal(readMap(crlf(book)).steps.length, 15)
  const dir = project(crlf('# State\n\nCurrent step: 2 Explore\n'))
  const out = build(dir, crlf(book))
  assert.match(out, /Current step: 2 Explore \(from docs\/STATE\.md\)/)
  assert.match(out, /### \[P27\] The step map/)
  assert.doesNotMatch(out, /\r/)
})

test('quiet outside a git folder, and bad input never blocks', () => {
  assert.equal(run(mkdtempSync(join(tmpdir(), 'no-git-'))), '')
  const out = execFileSync('node', [script], {
    input: 'not json',
    cwd: mkdtempSync(join(tmpdir(), 'no-git-')),
  }).toString()
  assert.equal(out, '')
})
