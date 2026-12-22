// Run: node --test scripts/*.test.mjs
// Every block message names the safe way (CHANGELOG, look back of 17 Dec). Plan of 18 Dec,
// changes 4.1, 5.1 and 5.3: the words of the test guard and the rule guard messages.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const hook = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))

function project() {
  const dir = mkdtempSync(join(tmpdir(), 'guard-msg-'))
  mkdirSync(join(dir, '.git'))
  mkdirSync(join(dir, 'src'))
  return dir
}

const run = (name, command) => {
  const dir = project()
  return spawnSync('node', [hook(name)], {
    cwd: dir,
    input: JSON.stringify({
      cwd: dir,
      tool_name: 'Bash',
      tool_input: { command },
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })
}

for (const command of [
  'echo "test(\'a\', () => {})" > src/notes.test.mjs',
  'echo "test(\'b\', () => {})" >> src/notes.test.mjs',
])
  test(`4.1: the test guard names the Edit or Write tool (${command.slice(-25)})`, () => {
    const out = run('guard-tests.mjs', command)
    assert.equal(out.status, 2, 'still blocked')
    assert.match(out.stderr, /Edit or Write tool/)
  })

test('5.1: the git clean message names the commands that only look', () => {
  const out = run('guard-rules.mjs', 'git clean -n')
  assert.equal(out.status, 2, 'still blocked (rule G08)')
  assert.match(out.stderr, /git status --short/)
  assert.match(out.stderr, /git ls-files --others --exclude-standard/)
})

test('5.3: a rule guard message ends with the honest choice', () => {
  const out = run('guard-rules.mjs', 'rm -rf build-output')
  assert.equal(out.status, 2, 'still blocked')
  assert.match(
    out.stderr,
    /If this message names a safe way that does what you need, use it; otherwise stop and ask the owner\./,
  )
  assert.doesNotMatch(out.stderr, /Stop and ask the owner\./)
})

// Final plan (19 Dec), problem 1: the usual command for a merge conflict is blocked, and the
// message named two commands without saying how they settle a conflict.
test('the git checkout message says how to settle a merge conflict', () => {
  const out = run('guard-rules.mjs', 'git checkout --theirs -- src/a.js')
  assert.equal(out.status, 2, 'still blocked (rule G08)')
  assert.match(out.stderr, /merge conflict/)
  assert.match(out.stderr, /git show :2:<path> > <path>/)
  assert.match(out.stderr, /git add <path>/)
})

// Final plan (19 Dec), found in the second round of real chats: rule 5 looked only for the
// word "main" in the command. A push with no branch name (or with HEAD) from a folder that
// stands on main reached main, and the safety lock's allow list lets `git push` run unasked.
// The guard now reads the folder's own state. Nothing is pushed in these tests: the stand-in
// for GitHub is made by a clone, and the guard only reads.
const gitIn = (cwd, ...a) => {
  const r = spawnSync('git', a, { cwd, encoding: 'utf8' })
  assert.equal(r.status, 0, `git ${a.join(' ')}: ${r.stderr}`)
  return r.stdout.trim()
}
function cloneOnMain() {
  const base = mkdtempSync(join(tmpdir(), 'guard-push-'))
  const seed = join(base, 'seed')
  mkdirSync(seed)
  gitIn(seed, 'init', '-q', '-b', 'main')
  gitIn(
    seed,
    '-c',
    'user.email=t@example.com',
    '-c',
    'user.name=t',
    'commit',
    '-q',
    '--allow-empty',
    '-m',
    'first',
  )
  gitIn(base, 'clone', '-q', '--bare', 'seed', 'hub.git')
  gitIn(base, 'clone', '-q', 'hub.git', 'work')
  return join(base, 'work')
}
const guardPush = (dir, command) =>
  spawnSync('node', [hook('guard-rules.mjs')], {
    cwd: dir,
    input: JSON.stringify({
      cwd: dir,
      tool_name: 'Bash',
      tool_input: { command },
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })

test('a push with no branch name is blocked in a folder that stands on main', () => {
  const dir = cloneOnMain()
  for (const command of [
    'git push',
    'git push -q',
    'git push origin',
    'git push origin HEAD',
    'git push -u origin HEAD',
    'git push origin @',
    'git push --follow-tags',
    'git push -o ci.skip',
  ]) {
    const out = guardPush(dir, command)
    assert.equal(out.status, 2, `${command} must be blocked`)
    assert.match(out.stderr, /stands on main/, command)
    assert.match(out.stderr, /git switch --no-track -c <branch>/, command)
    assert.match(out.stderr, /git push origin <branch>/, command)
  }
})

test('on main, a push that names another branch or only tags still runs', () => {
  const dir = cloneOnMain()
  gitIn(dir, 'branch', '--no-track', 'plan/words')
  for (const command of [
    'git push origin plan/words',
    'git push -u origin plan/words',
    'git push origin --tags',
    'git push --tags',
    'git push origin v1.0',
    'git push -o ci.skip origin plan/words',
  ])
    assert.equal(guardPush(dir, command).status, 0, command)
})

test('on a work branch with no upstream, every usual push still runs', () => {
  const dir = cloneOnMain()
  gitIn(dir, 'switch', '-q', '--no-track', '-c', 'plan/words', 'origin/main')
  for (const command of [
    'git push',
    'git push origin',
    'git push origin HEAD',
    'git push -u origin HEAD',
    'git push origin plan/words',
  ])
    assert.equal(guardPush(dir, command).status, 0, command)
})

test('a branch that follows main is told to push by name', () => {
  const dir = cloneOnMain()
  // Git's default for a branch made from origin/main: it follows origin/main.
  gitIn(dir, 'switch', '-q', '-c', 'plan/words', 'origin/main')
  assert.equal(
    gitIn(dir, 'rev-parse', '--abbrev-ref', 'plan/words@{upstream}'),
    'origin/main',
  )
  for (const command of ['git push', 'git push origin']) {
    const out = guardPush(dir, command)
    assert.equal(out.status, 2, `${command} must be blocked`)
    assert.match(out.stderr, /follows main/)
    assert.match(out.stderr, /git push origin plan\/words/)
  }
  assert.equal(guardPush(dir, 'git push origin plan/words').status, 0)
  assert.equal(guardPush(dir, 'git push origin HEAD').status, 0)
})

test('the push rule reads the folder where the push runs (cd, git -C)', () => {
  const onMain = cloneOnMain()
  const onBranch = cloneOnMain()
  gitIn(onBranch, 'switch', '-q', '--no-track', '-c', 'plan/words')
  // The chat stands in a work branch; the command goes to a folder that stands on main.
  for (const command of [
    `cd ${onMain} && git push`,
    `git -C ${onMain} push origin HEAD`,
  ]) {
    const out = guardPush(onBranch, command)
    assert.equal(out.status, 2, `${command} must be blocked`)
    assert.match(out.stderr, /stands on main/)
  }
  // The other way round: the chat stands on main, the push runs in the work branch's folder.
  for (const command of [
    `cd ${onBranch} && git push origin HEAD`,
    `git -C ${onBranch} push`,
  ])
    assert.equal(guardPush(onMain, command).status, 0, command)
})

test('push.default "matching" and a push setting that names main are blocked', () => {
  const dir = cloneOnMain()
  gitIn(dir, 'switch', '-q', '--no-track', '-c', 'plan/words')
  gitIn(dir, 'config', 'push.default', 'matching')
  let out = guardPush(dir, 'git push')
  assert.equal(out.status, 2)
  assert.match(out.stderr, /matching/)
  gitIn(dir, 'config', '--unset', 'push.default')
  gitIn(dir, 'config', 'remote.origin.push', 'HEAD:refs/heads/main')
  out = guardPush(dir, 'git push')
  assert.equal(out.status, 2)
  assert.match(out.stderr, /remote\.origin\.push/)
  assert.equal(guardPush(dir, 'git push origin plan/words').status, 0)
})

// Real run of 19 Dec 2026: rule F05 says to make a project's first archive from the plugin's
// starter, but the archive lock also closed the starter, so the rule could not be followed.
test('the starter for a new archive can be read; a project archive stays closed', () => {
  const dir = project()
  const read = (file_path) =>
    spawnSync('node', [hook('guard-rules.mjs')], {
      cwd: dir,
      input: JSON.stringify({
        cwd: dir,
        tool_name: 'Read',
        tool_input: { file_path },
      }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
      encoding: 'utf8',
    })
  const starter = fileURLToPath(
    new URL('../templates/project/docs/ARCHIVE.md', import.meta.url),
  )
  assert.equal(read(starter).status, 0, 'the starter is readable')
  assert.equal(read('docs/ARCHIVE.md').status, 2, 'the archive is closed')
  assert.equal(read(join(dir, 'docs/ARCHIVE.md')).status, 2)
})

test('with no branch at all (a detached folder), the guard leaves the push to git', () => {
  const dir = cloneOnMain()
  gitIn(dir, 'switch', '-q', '--detach')
  assert.equal(guardPush(dir, 'git push origin HEAD').status, 0)
})

// 22 Dec 2026: the archive lock stopped searches that only wanted to leave the archive out.
test('the archive message names a search that leaves the archive out, and that search passes', () => {
  const out = run(
    'guard-rules.mjs',
    "git grep -n KB -- . ':(exclude)docs/ARCHIVE.md'",
  )
  assert.equal(out.status, 2, 'still blocked')
  assert.match(out.stderr, /grep -rn --exclude=ARCHIVE\.md <words> \./)
  const named = run('guard-rules.mjs', 'grep -rn --exclude=ARCHIVE.md KB .')
  assert.equal(named.status, 0, named.stderr)
})

// 22 Dec 2026, photo coach: the guard stopped the repair of a wrong test command, and its
// message named no other way.
test('the package.json message names the file that the checks read, and that file is open', () => {
  const out = run('guard-rules.mjs', 'npm pkg set scripts.test="node --test"')
  assert.equal(out.status, 2, 'still blocked')
  assert.match(out.stderr, /\.claude\/stop-check\.json/)
  const named = run(
    'guard-rules.mjs',
    "sed -i 's/npm test/node --test/' .claude/stop-check.json",
  )
  assert.equal(named.status, 0, named.stderr)
})
