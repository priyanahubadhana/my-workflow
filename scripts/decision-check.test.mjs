// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { decide, isSimpleReply } from './decision-check.mjs'

const script = fileURLToPath(new URL('./decision-check.mjs', import.meta.url))
const run = (prompt) =>
  execFileSync('node', [script], {
    input: JSON.stringify({ prompt }),
  }).toString()

test('simple replies get only the every-reply line', () => {
  for (const p of ['yes', 'Yes, merge it', 'check it', 'continue', 'ok', '']) {
    const ctx = JSON.parse(run(p)).hookSpecificOutput.additionalContext
    assert.match(ctx, /best recommendation/, p)
    assert.doesNotMatch(ctx, /Already decided/, p)
  }
})

test('a question or a longer message gets the check', () => {
  for (const p of [
    'Should we keep the lessons wiki?',
    'Plan the next phase and tell me what you need from me',
  ]) {
    const out = JSON.parse(run(p))
    assert.equal(out.hookSpecificOutput.hookEventName, 'UserPromptSubmit')
    assert.match(
      out.hookSpecificOutput.additionalContext,
      /best recommendation/,
    )
    assert.match(out.hookSpecificOutput.additionalContext, /Already decided/)
    assert.match(out.hookSpecificOutput.additionalContext, /Doubt:/)
    assert.match(out.hookSpecificOutput.additionalContext, /by meaning/)
    assert.match(out.hookSpecificOutput.additionalContext, /every source/)
  }
})

test('a short question is not a simple reply', () => {
  assert.equal(isSimpleReply('why?'), false)
  assert.match(
    decide('which one?').hookSpecificOutput.additionalContext,
    /Already decided/,
  )
})

test('bad input never blocks the prompt', () => {
  const out = execFileSync('node', [script], { input: 'not json' }).toString()
  assert.equal(out, '')
})
