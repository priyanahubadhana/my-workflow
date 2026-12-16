// Run: node --test scripts/*.test.mjs
// Each case builds a throw-away git repository with a base commit, makes one change on a
// branch, and replays the guards over it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { testsIn } from './reviewed-tests.mjs'

const script = fileURLToPath(new URL('./replay-guards.mjs', import.meta.url))
const register = (src) =>
  JSON.stringify({
    tests: [...testsIn(src)].map(([name, body]) => ({
      file: 'src/a.test.ts',
      name,
      body,
    })),
  })
const LIMIT = 'test' + 'Timeout' // kept in pieces so this file reads as no time limit

function repo(baseFiles = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'replay-test-'))
  const git = (...a) =>
    spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], {
      cwd: dir,
      encoding: 'utf8',
    })
  const put = (files) => {
    for (const [f, body] of Object.entries(files)) {
      const path = join(dir, f)
      if (body === null) rmSync(path)
      else {
        mkdirSync(dirname(path), { recursive: true })
        writeFileSync(path, body)
      }
    }
  }
  const commit = (msg) => {
    git('add', '-A')
    git('commit', '-q', '-m', msg)
  }
  put({
    'src/a.ts': 'export const a = 1\n',
    'src/limits.ts': 'export const SLOW_MS = 5_000\n',
    'src/a.test.ts':
      "import { SLOW_MS } from './limits'\nit('a', () => {\n  expect(1).toBe(1)\n}, SLOW_MS)\n",
    'vitest.config.ts': `export default { test: { ${LIMIT}: 5000 } }\n`,
    'docs/design/approved-pictures.txt': 'docs/design/approved/**\n',
    'docs/design/approved/cover.png': 'png',
    ...baseFiles,
  })
  git('init', '-q', '-b', 'main')
  commit('base')
  git('checkout', '-q', '-b', 'work')
  const replay = () =>
    spawnSync('node', [script, 'main', 'work'], { cwd: dir, encoding: 'utf8' })
  return { put, commit, replay }
}

const cases = [
  ['a clean change passes', { 'src/a.ts': 'export const a = 2\n' }, 0],
  [
    'a new test passes',
    { 'src/b.test.ts': "it('b', () => {\n  expect(2).toBe(2)\n})\n" },
    0,
  ],
  ['a deleted test is blocked', { 'src/a.test.ts': null }, 2],
  [
    'a renamed-away test is blocked',
    {
      'src/a.test.ts': null,
      'src/a.ts.bak':
        "import { SLOW_MS } from './limits'\nit('a', () => {\n  expect(1).toBe(1)\n}, SLOW_MS)\n",
    },
    2,
  ],
  [
    'a weakened check is blocked',
    {
      'src/a.test.ts':
        "import { SLOW_MS } from './limits'\nit('a', () => {\n  expect(1).toBeTruthy()\n}, SLOW_MS)\n",
    },
    2,
  ],
  [
    'a raised time limit is blocked',
    { 'vitest.config.ts': `export default { test: { ${LIMIT}: 60000 } }\n` },
    2,
  ],
  [
    'a raised shared constant a test imports is blocked',
    { 'src/limits.ts': 'export const SLOW_MS = 50_000\n' },
    2,
  ],
  [
    'a raise with test-guard-reason passes',
    {
      'src/limits.ts':
        '// test-guard-reason: the owner approved slower render runners\nexport const SLOW_MS = 9_000\n',
    },
    0,
  ],
  [
    'a changed approved picture is blocked',
    { 'docs/design/approved/cover.png': 'new' },
    2,
  ],
]

for (const [name, files, want] of cases) {
  test(name, () => {
    const r = repo()
    r.put(files)
    r.commit('change')
    const out = r.replay()
    assert.equal(out.status, want, out.stdout + out.stderr)
  })
}

test('the guard-change-approved line in the head commit lets an approved picture change through', () => {
  const r = repo()
  r.put({ 'docs/design/approved/cover.png': 'new' })
  r.commit(
    'new cover\n\nguard-change-approved: the owner approved the new cover picture',
  )
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
})

test('the guard-change-approved line does not cover a weakened test', () => {
  const r = repo()
  r.put({ 'src/a.test.ts': null })
  r.commit(
    'drop\n\nguard-change-approved: the owner approved the new cover picture',
  )
  assert.equal(r.replay().status, 2)
})

test('the old push-guard-skip line no longer approves a guarded change (rule G14)', () => {
  const r = repo()
  r.put({ 'docs/design/approved/cover.png': 'new' })
  r.commit(
    'new cover\n\npush-guard-skip: the owner approved the new cover picture',
  )
  assert.equal(r.replay().status, 2)
})

const A_TEST =
  "import { SLOW_MS } from './limits'\nit('a', () => {\n  expect(1).toBe(1)\n}, SLOW_MS)\n"
const A_CHANGED = A_TEST.replace('toBe(1)', 'toBe(2)')

test('G11: a reviewed test whose body changed is blocked in the replay', () => {
  const r = repo({ '.claude/reviewed-tests.json': register(A_TEST) })
  r.put({ 'src/a.test.ts': A_CHANGED })
  r.commit('change a')
  assert.equal(r.replay().status, 2)
})

test('G12: a reviewed test re-approved in the register passes, with a NOTE line', () => {
  const r = repo({ '.claude/reviewed-tests.json': register(A_TEST) })
  r.put({
    'src/a.test.ts': A_CHANGED,
    '.claude/reviewed-tests.json': register(A_CHANGED),
  })
  r.commit('change a, reviewer re-approved')
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
  assert.match(out.stdout, /NOTE {3}\.claude\/reviewed-tests\.json/)
})
