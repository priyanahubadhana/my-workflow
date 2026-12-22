// Run: node --test scripts/*.test.mjs
// Rule P23: the start-of-work check. The copies of a repository here are real git folders; only
// GitHub's answer about the tests is given by hand, because a test must not ask GitHub.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ASK_MS,
  QUESTIONS,
  TOTAL_MS,
  askGithub,
  build,
  call,
  problems,
} from './start-check.mjs'

const script = fileURLToPath(new URL('./start-check.mjs', import.meta.url))
const git = (cwd, ...a) =>
  execFileSync(
    'git',
    ['-c', 'user.name=T', '-c', 'user.email=t@example.com', ...a],
    { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim()
const commit = (dir, name) => {
  writeFileSync(join(dir, name), name)
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', name)
}

// One "GitHub" (a bare repository), the owner's folder, and a second folder that pushes newer work.
function copies({ workflows = false } = {}) {
  const top = mkdtempSync(join(tmpdir(), 'start-check-'))
  const hub = join(top, 'hub.git')
  git(top, 'init', '-q', '--bare', '-b', 'main', hub)
  const mine = join(top, 'mine')
  git(top, 'clone', '-q', hub, mine)
  git(mine, 'switch', '-q', '-C', 'main')
  writeFileSync(join(mine, 'CLAUDE.md'), '# Demo\n\nProject: Demo notes\n')
  if (workflows) {
    mkdirSync(join(mine, '.github', 'workflows'), { recursive: true })
    writeFileSync(join(mine, '.github', 'workflows', 'tests.yml'), 'on: push\n')
  }
  commit(mine, 'first.txt')
  git(mine, 'push', '-q', '-u', 'origin', 'main')
  const other = join(top, 'other')
  git(top, 'clone', '-q', hub, other)
  return { top, hub, mine, other }
}

const SLUG = 'https://github.com/demo/notes'
const NOW = Date.parse('2026-12-22T12:00:00Z')
const runOf = (dir, more = {}) => ({
  name: 'Tests',
  event: 'pull_request',
  head_branch: 'main',
  head_sha: git(dir, 'rev-parse', 'HEAD'),
  conclusion: 'success',
  created_at: '2026-12-22T10:00:00Z',
  ...more,
})
const withRuns = (...runs) => ({
  originUrl: SLUG,
  now: NOW,
  ask: () => ({ status: 0, out: JSON.stringify(runs) }),
})

test('a current folder with green tests says nothing', () => {
  const { mine } = copies({ workflows: true })
  assert.deepEqual(problems(mine, withRuns(runOf(mine))), [])
})

test('newer work on GitHub for this branch: the copy is old', () => {
  const { mine, other } = copies()
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  const before = git(mine, 'rev-parse', 'HEAD', 'origin/main')
  const said = problems(mine)
  assert.equal(said.length, 1)
  assert.match(said[0], /copy is old/)
  assert.match(said[0], /"main"/)
  // The check only looks: no branch in the folder moves.
  assert.equal(git(mine, 'rev-parse', 'HEAD', 'origin/main'), before)
})

test('newer work that was fetched but not pulled is still an old copy', () => {
  const { mine, other } = copies()
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  git(mine, 'fetch', '-q')
  assert.match(problems(mine).join('\n'), /copy is old/)
})

test('own work that is not pushed yet is not an old copy', () => {
  const { mine } = copies()
  commit(mine, 'mine.txt')
  assert.deepEqual(problems(mine), [])
})

test('a work branch without the newest main says so', () => {
  const { mine, other } = copies()
  git(mine, 'switch', '-q', '-c', 'work')
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  const said = problems(mine)
  assert.equal(said.length, 1)
  assert.match(said[0], /"work" does not hold the newest main/)
})

test('a work branch that holds the newest main says nothing', () => {
  const { mine } = copies()
  git(mine, 'switch', '-q', '-c', 'work')
  commit(mine, 'mine.txt')
  assert.deepEqual(problems(mine), [])
})

for (const conclusion of ['failure', 'timed_out', 'startup_failure'])
  test(`a test run that ended as ${conclusion} is red, with its branch and name`, () => {
    const { mine } = copies({ workflows: true })
    const said = problems(
      mine,
      withRuns(runOf(mine), runOf(mine, { name: 'Guard replay', conclusion })),
    )
    assert.equal(said.length, 1)
    assert.match(said[0], /red on GitHub/)
    assert.match(said[0], /"main": Guard replay\./)
  })

test('the tests of the commit on GitHub are read, also when work here is not pushed', () => {
  const { mine } = copies({ workflows: true })
  const red = runOf(mine, { conclusion: 'failure' })
  commit(mine, 'mine.txt')
  assert.match(problems(mine, withRuns(red)).join('\n'), /"main": Tests/)
})

test('red tests on a work branch are told to a chat on main', () => {
  const { mine } = copies({ workflows: true })
  git(mine, 'switch', '-q', '-c', 'work')
  commit(mine, 'mine.txt')
  git(mine, 'push', '-q', '-u', 'origin', 'work')
  const red = runOf(mine, { head_branch: 'work', conclusion: 'failure' })
  git(mine, 'switch', '-q', 'main')
  assert.match(problems(mine, withRuns(red)).join('\n'), /"work": Tests/)
  // An old red branch that nobody touches is not today's work.
  const old = { ...red, created_at: '2026-12-01T10:00:00Z' }
  assert.deepEqual(problems(mine, withRuns(old)), [])
})

test('only the newest run of the newest commit counts', () => {
  const { mine } = copies({ workflows: true })
  const again = runOf(mine)
  const first = runOf(mine, { conclusion: 'failure' })
  assert.deepEqual(problems(mine, withRuns(again, first)), [])
  const older = runOf(mine, { head_sha: 'a'.repeat(40), conclusion: 'failure' })
  assert.deepEqual(problems(mine, withRuns(again, older)), [])
})

test('tests that still run are not red', () => {
  const { mine } = copies({ workflows: true })
  assert.deepEqual(
    problems(mine, withRuns(runOf(mine, { conclusion: null }))),
    [],
  )
})

test('the question to GitHub names the repository and its test runs', () => {
  const asked = []
  const run = (tool, args) => asked.push([tool, ...args])
  askGithub('demo/notes', undefined, run)
  askGithub('demo/notes', 'abc123', run)
  const address = 'repos/demo/notes/actions/runs?per_page=100'
  assert.deepEqual(asked[0].slice(0, 3), ['gh', 'api', address])
  assert.equal(asked[1][2], `${address}&head_sha=abc123`)
  // Every field that the check reads must be asked for.
  for (const field of Object.keys(runOf(copies().mine)))
    assert.match(asked[0].at(-1), new RegExp(`\\b${field}\\b`))
})

test('red tests on main are told when 100 newer runs hide them, and when they are old', () => {
  const { mine } = copies({ workflows: true })
  const red = runOf(mine, {
    conclusion: 'failure',
    created_at: '2026-12-01T10:00:00Z',
  })
  const other = runOf(mine, { head_branch: 'busy', head_sha: 'b'.repeat(40) })
  const asked = []
  const ask = (_, sha) => {
    asked.push(sha)
    const runs = sha === red.head_sha ? [red] : Array(100).fill(other)
    return { status: 0, out: JSON.stringify(runs) }
  }
  const said = problems(mine, { originUrl: SLUG, now: NOW, ask })
  assert.match(said.join('\n'), /"main": Tests/)
  assert.deepEqual(asked, [undefined, red.head_sha])
})

test('red tests on this branch are told when a full page shows only its green run', () => {
  const { mine } = copies({ workflows: true })
  git(mine, 'switch', '-q', '-c', 'work')
  commit(mine, 'mine.txt')
  git(mine, 'push', '-q', '-u', 'origin', 'work')
  const green = runOf(mine, { head_branch: 'work', name: 'Nightly' })
  const red = { ...green, name: 'Tests', conclusion: 'failure' }
  const ask = (_, sha) => {
    const runs = sha === red.head_sha ? [green, red] : Array(100).fill(green)
    return { status: 0, out: JSON.stringify(runs) }
  }
  const said = problems(mine, { originUrl: SLUG, now: NOW, ask })
  assert.match(said.join('\n'), /"work": Tests\./)
})

// A broken folder (the example of rule P23: a broken link to main, so a fetch failed).
const link = (dir, ref, text) => {
  const file = join(dir, '.git', ...ref.split('/'))
  mkdirSync(join(file, '..'), { recursive: true })
  writeFileSync(file, `${text}\n`)
}

for (const [what, ref, text] of [
  ['an unreadable link to main of GitHub', 'refs/remotes/origin/main', 'junk'],
  [
    'a link to main of GitHub with no commit behind it',
    'refs/remotes/origin/main',
    '1234567890123456789012345678901234567890',
  ],
  ['an unreadable link to the local main', 'refs/heads/main', 'junk'],
  ['a second copy of a link', 'refs/remotes/origin/main 2', 'junk'],
  ['an unreadable tag', 'refs/tags/v1', 'junk'],
])
  test(`${what} is a problem of its own`, () => {
    const { mine } = copies()
    link(mine, ref, text)
    const said = problems(mine)
    assert.equal(said.length, 1)
    assert.match(said[0], /link in this folder is broken/)
    assert.match(said[0], new RegExp(ref))
  })

test('a folder that git cannot read is a problem, not a healthy folder', () => {
  const { mine } = copies()
  writeFileSync(join(mine, '.git', 'HEAD'), 'junk\n')
  const said = problems(mine)
  assert.equal(said.length, 1)
  assert.match(said[0], /Git cannot read this folder/)
})

test('when GitHub gives no test result, the chat is told, not "green"', () => {
  const { mine } = copies({ workflows: true })
  for (const got of [
    { status: null, out: '' },
    { status: 1, out: '[]' },
    { status: 0, out: 'not json' },
  ]) {
    const said = problems(mine, { originUrl: SLUG, ask: () => got })
    assert.equal(said.length, 1)
    assert.match(said[0], /could not read the test results/)
  }
})

test('a project with no GitHub tests is not asked about them', () => {
  const { mine } = copies()
  const ask = () => assert.fail('asked GitHub')
  assert.deepEqual(problems(mine, { originUrl: SLUG, ask }), [])
})

test('a GitHub copy that cannot be reached is a problem of its own', () => {
  const { top, mine } = copies()
  git(mine, 'remote', 'set-url', 'origin', join(top, 'gone.git'))
  const said = problems(mine)
  assert.equal(said.length, 1)
  assert.match(said[0], /could not reach the GitHub copy/)
})

test('a folder with no GitHub copy says nothing', () => {
  const { mine } = copies()
  git(mine, 'remote', 'remove', 'origin')
  assert.deepEqual(problems(mine), [])
})

test('a shallow copy gives no false "old copy"', () => {
  const { top, hub, mine, other } = copies()
  git(mine, 'switch', '-q', '-c', 'work')
  commit(mine, 'mine.txt')
  git(mine, 'push', '-q', '-u', 'origin', 'work')
  assert.ok(other)
  const cut = join(top, 'cut')
  git(
    top,
    'clone',
    '-q',
    '--depth',
    '1',
    '-b',
    'work',
    `file://${hub.replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1')}`,
    cut,
  )
  assert.equal(git(cut, 'rev-parse', '--is-shallow-repository'), 'true')
  assert.deepEqual(problems(cut), [])
})

// The script as the hook runs it.
const run = (input) =>
  spawnSync('node', [script], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  })

test('the hook prints the problem, and never blocks the chat', () => {
  const { mine, other } = copies()
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  const r = run({ cwd: mine, source: 'startup' })
  assert.equal(r.status, 0)
  assert.match(r.stdout, /Demo notes/)
  assert.match(r.stdout, /copy is old/)
  assert.match(r.stdout, /first reply/)
})

test('the hook finds the project below the folder the chat starts in', () => {
  const { top, mine, other } = copies()
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  assert.ok(mine)
  assert.match(run({ cwd: top, source: 'startup' }).stdout, /copy is old/)
})

test('the hook is quiet in a healthy project, a scratch folder and after a compact', () => {
  const { mine, other } = copies()
  assert.equal(run({ cwd: mine, source: 'startup' }).stdout, '')
  commit(other, 'newer.txt')
  git(other, 'push', '-q')
  assert.equal(run({ cwd: mine, source: 'compact' }).stdout, '')
  const none = mkdtempSync(join(tmpdir(), 'start-check-none-'))
  const r = run({ cwd: none, source: 'startup' })
  assert.equal(r.status, 0)
  assert.equal(r.stdout, '')
})

// Time: a slow GitHub must not eat the time of the hook.
test('a program that never answers is stopped at its limit', () => {
  // A server that listens and never ends by itself: without the limit this test never ends.
  const forever = "require('node:net').createServer().listen(0, '127.0.0.1')"
  const r = call(process.execPath, ['-e', forever], process.cwd(), 1000)
  assert.equal(r.status, null)
})

test('when the time is used up no further project is looked at, and the chat is told', () => {
  const top = mkdtempSync(join(tmpdir(), 'start-check-slow-'))
  for (const name of ['a', 'b']) {
    mkdirSync(join(top, name, '.git'), { recursive: true })
    writeFileSync(join(top, name, 'CLAUDE.md'), `Project: Demo ${name}\n`)
  }
  let clock = 0
  const looked = []
  const look = (root) => {
    looked.push(root)
    clock += TOTAL_MS + 1
    return []
  }
  const text = build(top, { now: () => clock, look })
  assert.equal(looked.length, 1)
  assert.match(text, /Demo b: not checked, GitHub was too slow/)
})

test('the plugin runs the check once at the start of a chat, with time for GitHub', () => {
  const hooks = JSON.parse(
    readFileSync(new URL('../hooks/hooks.json', import.meta.url), 'utf8'),
  )
  const mine = hooks.hooks.SessionStart.flatMap((g) => g.hooks).filter((h) =>
    h.command.includes('scripts/start-check.mjs'),
  )
  assert.equal(mine.length, 1)
  // The last project may start at TOTAL_MS and then asks its questions.
  assert.ok(TOTAL_MS + QUESTIONS * ASK_MS < mine[0].timeout * 1000)
})
