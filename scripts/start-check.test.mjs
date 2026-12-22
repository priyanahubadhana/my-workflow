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
import { problems } from './start-check.mjs'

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
const answer = (...runs) => ({ out: JSON.stringify({ check_runs: runs }) })
const green = { name: 'tests', status: 'completed', conclusion: 'success' }
const red = { name: 'tests', status: 'completed', conclusion: 'failure' }

test('a current folder with green tests says nothing', () => {
  const { mine } = copies({ workflows: true })
  assert.deepEqual(
    problems(mine, { originUrl: SLUG, ask: () => answer(green) }),
    [],
  )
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

test('red tests on GitHub are named, with the branch', () => {
  const { mine } = copies({ workflows: true })
  const said = problems(mine, {
    originUrl: SLUG,
    ask: () => answer(green, { ...red, name: 'Guard replay' }),
  })
  assert.equal(said.length, 1)
  assert.match(said[0], /red on GitHub/)
  assert.match(said[0], /"main"/)
  assert.match(said[0], /Guard replay/)
})

test('the tests of the commit on GitHub are read, not of an unpushed commit', () => {
  const { mine } = copies({ workflows: true })
  const pushed = git(mine, 'rev-parse', 'HEAD')
  commit(mine, 'mine.txt')
  const asked = []
  problems(mine, {
    originUrl: SLUG,
    ask: (slug, sha) => {
      asked.push([slug, sha])
      return answer(green)
    },
  })
  assert.deepEqual(asked, [['demo/notes', pushed]])
})

test('tests that still run are not red', () => {
  const { mine } = copies({ workflows: true })
  const running = { name: 'tests', status: 'in_progress', conclusion: null }
  assert.deepEqual(
    problems(mine, { originUrl: SLUG, ask: () => answer(running) }),
    [],
  )
})

test('when GitHub gives no test result, the chat is told, not "green"', () => {
  const { mine } = copies({ workflows: true })
  for (const got of [{ failed: 'no gh' }, { out: 'not json' }]) {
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

test('the plugin runs the check at the start of a chat, with time for GitHub', () => {
  const hooks = JSON.parse(
    readFileSync(new URL('../hooks/hooks.json', import.meta.url), 'utf8'),
  )
  const mine = hooks.hooks.SessionStart.flatMap((g) => g.hooks).filter((h) =>
    h.command.includes('scripts/start-check.mjs'),
  )
  assert.equal(mine.length, 1)
  assert.ok(mine[0].timeout >= 20)
})
