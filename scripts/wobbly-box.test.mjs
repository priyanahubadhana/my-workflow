// Run: node --test scripts/*.test.mjs
// The drawing helper of the question skill (skills/to-questionnaire/wobbly-box.mjs). Real runs
// of 19 Dec 2026: three chats in a row each wrote a throwaway script for the hand-drawn boxes
// of a question card, and one of them left its test pictures in the project by mistake.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { box, arrow } from '../skills/to-questionnaire/wobbly-box.mjs'

const tool = fileURLToPath(
  new URL('../skills/to-questionnaire/wobbly-box.mjs', import.meta.url),
)
const numbers = (path) => (path.match(/-?\d+(\.\d+)?/g) || []).map(Number)

test('a box is one closed path with the card classes, close to the box asked for', () => {
  const out = box(20, 100, 210, 72, 'p2')
  assert.match(out, /^<path class="bx p2" d="M[^"]+ Z"\/>$/)
  const d = out.match(/ d="([^"]+)"/)[1]
  const n = numbers(d)
  const xs = n.filter((_, i) => i % 2 === 0)
  const ys = n.filter((_, i) => i % 2 === 1)
  // Every point stays within 2 units of the box: it wobbles, it does not wander.
  assert.ok(Math.min(...xs) >= 18 && Math.max(...xs) <= 232, d)
  assert.ok(Math.min(...ys) >= 98 && Math.max(...ys) <= 174, d)
  // It is not a plain rectangle: the top line is not level.
  assert.notEqual(new Set(ys.filter((y) => Math.abs(y - 100) < 2)).size, 1)
})

test('the same numbers give the same path; another seed gives another', () => {
  assert.equal(box(10, 10, 100, 50, 'p1'), box(10, 10, 100, 50, 'p1'))
  assert.notEqual(box(10, 10, 100, 50, 'p1', 1), box(10, 10, 100, 50, 'p1', 2))
  assert.equal(arrow(0, 0, 0, 40), arrow(0, 0, 0, 40))
})

test('an arrow is a line and a head that ends at the target point', () => {
  const out = arrow(125, 175, 125, 200)
  assert.match(
    out,
    /^<path class="ar" d="M125,175 C[^"]+"\/><path class="ah" d="M[^"]+ L125,200 Z"\/>$/,
  )
})

test('the command prints one line and writes no file', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wobbly-'))
  const run = spawnSync('node', [tool, 'box', '20', '100', '210', '72', 'p3'], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert.equal(run.status, 0, run.stderr)
  assert.match(run.stdout, /^<path class="bx p3" d="M[^"]+ Z"\/>\n$/)
  assert.deepEqual(readdirSync(dir), [])
  const bad = spawnSync('node', [tool, 'box', '20'], { encoding: 'utf8' })
  assert.equal(bad.status, 2)
  assert.match(bad.stderr, /Use: node wobbly-box\.mjs box/)
})
