// Run: node --test scripts/*.test.mjs
// Rules P13 and P17: a builder ends a ticket only with green, quoted output, and names a
// change to the code that sends data to the server.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const hook = fileURLToPath(new URL('./stop-check.mjs', import.meta.url))
const GREEN = 'Done.\n\n```\n# pass 12\n# fail 0\n```\n'

function project(files = {}, cfg = null) {
  const dir = mkdtempSync(join(tmpdir(), 'stop-check-'))
  const git = (...a) =>
    spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a], {
      cwd: dir,
    })
  const put = (fs) => {
    for (const [f, body] of Object.entries(fs)) {
      mkdirSync(dirname(join(dir, f)), { recursive: true })
      writeFileSync(join(dir, f), body)
    }
  }
  put({ 'src/a.ts': 'export const a = 1\n', 'src/sync/push.ts': 'x\n' })
  if (cfg) put({ '.claude/stop-check.json': JSON.stringify(cfg) })
  git('init', '-q', '-b', 'main')
  git('add', '-A')
  git('commit', '-q', '-m', 'base')
  git('checkout', '-q', '-b', 'work')
  put(files)
  return dir
}

const run = (dir, payload) =>
  spawnSync('node', [hook], {
    cwd: dir,
    input: JSON.stringify({
      cwd: dir,
      hook_event_name: 'SubagentStop',
      agent_type: 'builder',
      ...payload,
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })

const CODE = { 'src/a.ts': 'export const a = 2\n' }
const SYNC = { 'src/sync/push.ts': 'y\n' }
const WATCH = { watched: ['src/sync/'] }
const ok = 'node -e "console.log(\'3 passed\')"'
const bad =
  'node -e "console.error(\'src/a.ts:1:7 Type error\'); process.exit(1)"'

const cases = [
  ['not a builder: never held', project(CODE), { agent_type: 'reviewer' }, 0],
  ['the main chat: never held', project(CODE), { agent_type: undefined }, 0],
  ['no code changed: passes', project({ 'docs/x.md': 'n\n' }), {}, 0],
  [
    'code changed, no quoted output: held',
    project(CODE),
    { last_assistant_message: 'Done, tests pass.' },
    2,
  ],
  [
    'code changed, quoted green output: passes',
    project(CODE),
    { last_assistant_message: GREEN },
    0,
  ],
  [
    'quoted output with a failure: held',
    project(CODE),
    { last_assistant_message: '```\n11 passed, 1 failed\n```' },
    2,
  ],
  [
    'the test command fails: held',
    project(CODE, { test: bad }),
    { last_assistant_message: GREEN },
    2,
  ],
  [
    'the test command passes and output is quoted: passes',
    project(CODE, { test: ok }),
    { last_assistant_message: GREEN },
    0,
  ],
  [
    'P17: a sync change not named: held',
    project(SYNC, WATCH),
    { last_assistant_message: GREEN },
    2,
  ],
  [
    'P17: a sync change named in the report: passes',
    project(SYNC, WATCH),
    {
      last_assistant_message: `Changed src/sync/push.ts as the ticket asks.\n${GREEN}`,
    },
    0,
  ],
  [
    'P17: a sync change named in the ticket file: passes',
    project(
      {
        ...SYNC,
        '.scratch/tags/issues/01-sync.md': 'Edits src/sync/ to send tags.\n',
      },
      WATCH,
    ),
    { last_assistant_message: GREEN },
    0,
  ],
  [
    'held once only: stop_hook_active lets it stop',
    project(CODE),
    { stop_hook_active: true, last_assistant_message: '' },
    0,
  ],
]

for (const [name, dir, payload, want] of cases) {
  test(name, () => {
    const out = run(dir, payload)
    assert.equal(out.status, want, out.stderr)
  })
}

test('a builder in its own worktree is checked there, not in the project root', () => {
  // The project folder is green; the builder's own copy (its worktree) is red.
  const main = project(CODE, { test: ok })
  const wt = project(CODE, { test: bad })
  const out = spawnSync('node', [hook], {
    cwd: wt,
    input: JSON.stringify({
      cwd: wt,
      hook_event_name: 'SubagentStop',
      agent_type: 'builder',
      last_assistant_message: GREEN,
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: main },
    encoding: 'utf8',
  })
  assert.equal(out.status, 2, out.stderr)
  assert.match(out.stderr, /Type error/)
})

test('a builder in a sub-folder of its worktree is checked at the worktree root', () => {
  const main = project(CODE, { test: ok })
  const wt = project(CODE, { test: bad })
  const out = spawnSync('node', [hook], {
    cwd: join(wt, 'src'),
    input: JSON.stringify({
      cwd: join(wt, 'src'),
      hook_event_name: 'SubagentStop',
      agent_type: 'builder',
      last_assistant_message: GREEN,
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: main },
    encoding: 'utf8',
  })
  assert.equal(out.status, 2, out.stderr)
})

test('the real build error is shown, not only an exit code', () => {
  const out = run(project(CODE, { test: bad }), {
    last_assistant_message: GREEN,
  })
  assert.match(out.stderr, /src\/a\.ts:1:7 Type error/)
})

// Node's own test runner ends with a summary, one line for each count, and a sign in front of
// each line: "#" in Node 22, "ℹ" since Node 23, as on the owner's PC. An emoji of that sign has a
// second, unseen character, and Windows can garble the sign or lose it. The sign differs; the
// words after it do not.
const SIGNS = [
  ['Node 22', '#'],
  ['Node 23 and newer', 'ℹ'],
  ['Node 23 and newer, written as an emoji', 'ℹ\uFE0F'],
  ['Node 23 and newer, garbled in one Windows way', 'Γä╣'],
  ['Node 23 and newer, garbled in another Windows way', 'â„¹'],
  ['Node 23 and newer, the sign lost', '?'],
  ['Node 23 and newer, the sign not readable', '\uFFFD'],
]
const summary = (sign, { pass = 21, fail = 0, cancelled = 0 } = {}) =>
  [
    `tests ${pass + fail + cancelled}`,
    'suites 0',
    `pass ${pass}`,
    `fail ${fail}`,
    `cancelled ${cancelled}`,
    'skipped 0',
    'todo 0',
    'duration_ms 59.742888',
  ].map((l) => `${sign} ${l}`)
const report = (quoted) => ({
  last_assistant_message: `Done.\n\n\`\`\`\n${quoted}\n\`\`\`\n`,
})
const held = (quoted) => run(project(CODE), report(quoted)).status === 2

for (const [name, sign] of SIGNS) {
  test(`${name}: a green summary passes`, () => {
    assert.equal(held(summary(sign).join('\n')), false)
    assert.equal(held(summary(sign).slice(0, 4).join(' / ')), false, 'one line')
  })
  test(`${name}: a summary with a failed test is held`, () => {
    const red = summary(sign, { pass: 20, fail: 1 })
    assert.equal(held(red.join('\n')), true)
    assert.equal(held(red.slice(0, 4).join(' / ')), true, 'one line')
  })
  test(`${name}: a summary with a test that ran out of time is held`, () => {
    // Node counts it as "cancelled", with "fail 0" beside it, and the run ends red.
    assert.equal(held(summary(sign, { cancelled: 1 }).join('\n')), true)
  })
}

test('the word "pass" with a number but no sign in front is no test result', () => {
  assert.equal(held('The compiler finished pass 3 of 3.'), true)
})

test('a line that only looks like a count is no test result', () => {
  for (const line of [
    'ffmpeg -y -i in.mp4 -pass 1 -an -f null /dev/null',
    'minify: pass 2 of 3',
    '- pass 1: collect the names',
    'tests 21, pass 21, fail 0', // typed again by hand, not the real output
  ])
    assert.equal(held(line), true, line)
})

test('the red words in a command or a title leave a green summary green', () => {
  for (const sign of ['#', 'ℹ'])
    for (const line of [
      '$ curl -s localhost:3000 --fail 2>&1',
      'ok 1 - login: fail 3 times locks the account',
      '▶ fail 3 times',
      '✔ cancelled 2 days before the start',
    ])
      assert.equal(held(`${line}\n${summary(sign).join('\n')}`), false, line)
})

test('a run that found no test is no proof', () => {
  for (const sign of ['#', 'ℹ'])
    assert.equal(held(summary(sign, { pass: 0 }).join('\n')), true, sign)
})
