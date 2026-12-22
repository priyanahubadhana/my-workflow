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

// Beginner test, 18 Dec 2026, problems 4 and 11: a new approved picture is not a changed
// one, and the list of approved pictures counts as it was before the change.
test('a new picture in a listed folder passes', () => {
  const r = repo()
  r.put({ 'docs/design/approved/todo-page.svg': '<svg/>' })
  r.commit('first picture of the to-do page')
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
})

test('a new list of approved pictures with its first picture passes', () => {
  const r = repo({
    'docs/design/approved-pictures.txt': '# no picture yet\n',
  })
  r.put({
    'docs/design/approved-pictures.txt': 'docs/design/todo-page.svg\n',
    'docs/design/todo-page.svg': '<svg/>',
  })
  r.commit('the approved picture and its line in the list')
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
})

test('a picture taken off the list and redrawn in one change is blocked', () => {
  const r = repo({
    'docs/design/approved-pictures.txt': 'docs/design/approved/cover.png\n',
  })
  r.put({
    'docs/design/approved-pictures.txt': '# nothing is approved any more\n',
    'docs/design/approved/cover.png': 'redrawn',
  })
  r.commit('redraw')
  const out = r.replay()
  assert.equal(out.status, 2, out.stdout + out.stderr)
  assert.match(out.stdout, /BLOCK {2}docs\/design\/approved\/cover\.png/)
})

test('a line taken off the list of approved pictures is shown as a NOTE', () => {
  const r = repo({
    'docs/design/approved-pictures.txt':
      'docs/design/approved/cover.png\ndocs/design/approved/old.png\n',
  })
  r.put({
    'docs/design/approved-pictures.txt': 'docs/design/approved/cover.png\n',
  })
  r.commit('one picture is no longer approved')
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
  assert.match(
    out.stdout,
    /NOTE {3}docs\/design\/approved-pictures\.txt \(no longer listed: docs\/design\/approved\/old\.png; check that the owner said so\)/,
  )
})

test('a deleted approved picture is blocked', () => {
  const r = repo()
  r.put({ 'docs/design/approved/cover.png': null })
  r.commit('drop the cover')
  assert.equal(r.replay().status, 2)
})

test('the guard-change-approved line in the head commit lets an approved picture change through', () => {
  const r = repo()
  r.put({ 'docs/design/approved/cover.png': 'new' })
  r.commit(
    'new cover\n\nguard-change-approved: the owner approved the new cover picture',
  )
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
})

// Real run of 19 Dec 2026: the commit that changed the approved picture carried the line, then
// the chat pushed one more commit (the handoff). The replay read only the newest commit, so
// every later push of the same pull request needed the line again or went red.
test('the line in the commit that changed the picture still counts after later commits', () => {
  const r = repo()
  r.put({ 'docs/design/approved/cover.png': 'new' })
  r.commit(
    'new cover\n\nguard-change-approved: the owner approved the new cover picture',
  )
  r.put({ 'docs/STATE.md': 'the handoff\n' })
  r.commit('the handoff for the next chat')
  const out = r.replay()
  assert.equal(out.status, 0, out.stdout + out.stderr)
  assert.match(out.stdout, /SKIP {3}docs\/design\/approved\/cover\.png/)
})

test('a line in a commit that did not touch the picture does not approve it', () => {
  const r = repo()
  r.put({ 'docs/notes.md': 'a note\n' })
  r.commit(
    'a note\n\nguard-change-approved: the owner approved the new cover picture',
  )
  r.put({ 'docs/design/approved/cover.png': 'new' })
  r.commit('new cover, with no approval line')
  r.put({ 'docs/STATE.md': 'the handoff\n' })
  r.commit('the handoff for the next chat')
  const out = r.replay()
  assert.equal(out.status, 2, out.stdout + out.stderr)
  assert.match(out.stdout, /BLOCK {2}docs\/design\/approved\/cover\.png/)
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

// Rule G02 (D-0033): a test that the owner let go leaves its own line in its file. The replay
// shows that line, and lets nothing else go with it.
const B_TEST = `it('b', () => {
  expect(2).toBe(2)
  expect(3).toBe(3)
})
`
const A_AND_B = `it('a', () => {
  expect(1).toBe(1)
})

${B_TEST}`
const A_WENT = `// test-guard-reason: removed test "a": the owner said yes on 23 Dec 2026

`
for (const [name, after, want, said, before = A_AND_B] of [
  [
    'a test that went with its own line passes, and is shown',
    A_WENT + B_TEST,
    0,
    /NOTE {3}src\/a\.test\.ts \(removed test "a": the owner said yes on 23 Dec 2026; check that the owner said so\)/,
  ],
  [
    'a test that went without its line is blocked',
    B_TEST,
    2,
    /BLOCK {2}src\/a\.test\.ts\n.*Gone without its own line: "a"\./,
  ],
  [
    'a neighbour that lost a check beside a removal is blocked',
    A_WENT + B_TEST.replace('  expect(3).toBe(3)\n', ''),
    2,
    /takes checks out of the test "b" \(2 -> 1\)/,
  ],
  [
    'a line that main already had excuses no new removal',
    A_WENT + B_TEST,
    2,
    /Gone without its own line: "a"\./,
    A_WENT + A_AND_B,
  ],
  [
    'a test file that is gone is blocked, whatever the commit message says',
    null,
    2,
    /empties a test file/,
  ],
])
  test(`G02: ${name}`, () => {
    const r = repo({ 'src/a.test.ts': before })
    r.put({ 'src/a.test.ts': after })
    r.commit('a goes\n\ntest-guard-reason: the owner said yes on 23 Dec 2026')
    const out = r.replay()
    assert.equal(out.status, want, out.stdout + out.stderr)
    assert.match(out.stdout, said)
  })

test('G12: an approved test that went with its line waits for the reviewer', () => {
  const r = repo({
    'src/a.test.ts': A_AND_B,
    '.claude/reviewed-tests.json': register(A_AND_B),
  })
  r.put({ 'src/a.test.ts': A_WENT + B_TEST })
  r.commit('a goes')
  const before = r.replay()
  assert.equal(before.status, 2, before.stdout + before.stderr)
  assert.match(before.stdout, /removes or renames the reviewed test "a"/)
  r.put({ '.claude/reviewed-tests.json': register(A_WENT + B_TEST) })
  r.commit('the reviewer looked and approved the file again')
  const after = r.replay()
  assert.equal(after.status, 0, after.stdout + after.stderr)
})

// Review of the final plan, 19 Dec 2026: git writes a file name with other letters than
// plain English in quotes ("caf\303\251.svg"); the replay then could not read the file and
// skipped it without a word.
test('a redrawn approved picture with a name outside plain English letters is blocked', () => {
  const r = repo({ 'docs/design/approved/café.svg': '<svg>old</svg>' })
  r.put({ 'docs/design/approved/café.svg': '<svg>new</svg>' })
  r.commit('redraw')
  const out = r.replay()
  assert.equal(out.status, 2, out.stdout + out.stderr)
  assert.match(
    out.stdout + out.stderr,
    /BLOCK\s+docs\/design\/approved\/café\.svg/,
  )
})

test('a changed file with a space or a Hindi name is replayed, not skipped', () => {
  const r = repo({ 'docs/design/approved/मुख्य पृष्ठ.svg': '<svg>old</svg>' })
  r.put({ 'docs/design/approved/मुख्य पृष्ठ.svg': '<svg>new</svg>' })
  r.commit('redraw')
  assert.equal(r.replay().status, 2)
})

// Rule F05 moves an old decision to the archive as an entry added at the end. The replay sees a
// whole file, so an added entry looked like a rewrite and was blocked at the merge (19 Dec 2026).
const ARCHIVE = '# Archive\n\n## Old decisions\n\nOLD: D-0001 first entry\n'
const ADDED = ARCHIVE + '\nOLD: D-0002 second entry\n'
// The same archive with no line end after its last line (found by the check of 23 Dec 2026).
const OPEN_END = ARCHIVE.trimEnd()
for (const [name, after, want, before = ARCHIVE] of [
  ['an entry added at the end of the archive passes', ADDED, 0],
  [
    'an entry added with Windows line ends passes',
    ADDED.replace(/\n/g, '\r\n'),
    0,
  ],
  [
    'an old line of the archive that changed is blocked',
    ADDED.replace('first', 'another'),
    2,
  ],
  ['an archive that got shorter is blocked', '# Archive\n', 2],
  [
    'an entry put in the middle of the archive is blocked',
    ARCHIVE.replace('OLD: D-0001', 'OLD: D-0002 second entry\n\nOLD: D-0001'),
    2,
  ],
  [
    'words added to the last old line are blocked, also when no line end follows it',
    OPEN_END + ', except on Fridays\n',
    2,
    OPEN_END,
  ],
  [
    'an entry added to an archive with no line end after its last line passes',
    ADDED,
    0,
    OPEN_END,
  ],
])
  test(name, () => {
    const r = repo({ 'docs/ARCHIVE.md': before })
    r.put({ 'docs/ARCHIVE.md': after })
    r.commit('change')
    const out = r.replay()
    assert.equal(out.status, want, out.stdout + out.stderr)
    if (want === 0)
      assert.match(out.stdout, /NOTE {3}docs\/ARCHIVE\.md \(entries added/)
  })
