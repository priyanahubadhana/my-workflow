// Run: node --test scripts/*.test.mjs
// D-0027 (1): every helper (a subagent) gets the short core of the rule book when it starts.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { OUTPUT_LIMIT } from './step-map.mjs'

const hook = fileURLToPath(new URL('./helper-start.mjs', import.meta.url))
const run = (script, payload) =>
  execFileSync('node', [script], {
    input: JSON.stringify(payload),
    cwd: tmpdir(),
  }).toString()

const START = {
  hook_event_name: 'SubagentStart',
  agent_type: 'my-workflow:builder',
  cwd: tmpdir(),
}

test('a helper gets the short core as added context', () => {
  const out = JSON.parse(run(hook, START))
  assert.equal(out.hookSpecificOutput.hookEventName, 'SubagentStart')
  const text = out.hookSpecificOutput.additionalContext
  for (const id of [
    'A01',
    'G01',
    'G03',
    'G04',
    'G05',
    'F13',
    'G06',
    'G07',
    'A06',
  ])
    assert.match(text, new RegExp(`- \\[${id}\\] `), id)
  assert.match(text, /RULEBOOK\.md/)
  assert.match(text, /PRINCIPLES\.md/)
  assert.ok(text.length <= OUTPUT_LIMIT, `${text.length} characters`)
})

// Beginner test, 18 Dec 2026, problem 13: a helper gets limits, not the main chat's duties.
// D-0027 (1) names the short core: the five stops (A01), the never-ever rules of section S1
// and "no token gate" (A06). "Push a small commit after each step" (F11) told a read-only
// research helper to commit.
test('a helper gets only the short core, not the duties of the main chat', () => {
  const text = JSON.parse(run(hook, START)).hookSpecificOutput.additionalContext
  for (const id of ['F10', 'F11', 'F12', 'F05', 'A02', 'F08'])
    assert.doesNotMatch(text, new RegExp(`- \\[${id}\\] `), id)
  assert.doesNotMatch(text, /Push a small commit after each step/)
  assert.match(text, /Your brief says what you may change, commit and push/)
})

test('the short core is rule A01, every rule of section S1 and rule A06', async () => {
  const { shortCoreRules } = await import('./helper-start.mjs')
  const book = readFileSync(
    fileURLToPath(new URL('../RULEBOOK.md', import.meta.url)),
    'utf8',
  )
  assert.deepEqual(shortCoreRules(book), [
    'A01',
    'G01',
    'G03',
    'G04',
    'G05',
    'F13',
    'G06',
    'G07',
    'A06',
  ])
})

test('a missing rule book is reported in one line, and never blocks', () => {
  const plugin = mkdtempSync(join(tmpdir(), 'no-book-'))
  mkdirSync(join(plugin, 'scripts'))
  for (const f of ['helper-start.mjs', 'step-map.mjs', 'lib.mjs'])
    writeFileSync(
      join(plugin, 'scripts', f),
      readFileSync(fileURLToPath(new URL(`./${f}`, import.meta.url))),
    )
  const out = JSON.parse(
    run(join(plugin, 'scripts', 'helper-start.mjs'), START),
  )
  assert.match(
    out.hookSpecificOutput.additionalContext,
    /^The my-workflow short core could not be built: .+\. Say so in your report\.$/,
  )
})

test('bad input never blocks', () => {
  const out = execFileSync('node', [hook], { input: 'not json' }).toString()
  assert.ok(JSON.parse(out).hookSpecificOutput.additionalContext)
})
