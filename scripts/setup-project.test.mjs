// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DEFAULT_FILES,
  claudeStarter,
  githubSlug,
  lockLine,
  missingIdentity,
  report,
  setupProject,
  withProjectLine,
} from './setup-project.mjs'
import { projectName } from './step-map.mjs'

const script = fileURLToPath(new URL('./setup-project.mjs', import.meta.url))
const starter = fileURLToPath(
  new URL('../templates/project-settings.json', import.meta.url),
)

function repo() {
  const dir = mkdtempSync(join(tmpdir(), 'setup-project-'))
  mkdirSync(join(dir, '.git'))
  return dir
}

test('an empty repository gets all seven files and a Project line', () => {
  const dir = repo()
  const r = setupProject(dir, 'Demo app')
  assert.deepEqual(r.created, DEFAULT_FILES)
  assert.deepEqual(r.skipped, [])
  for (const f of DEFAULT_FILES) assert.ok(existsSync(join(dir, f)), f)
  const claude = readFileSync(join(dir, 'CLAUDE.md'), 'utf8')
  assert.equal(projectName(claude), 'Demo app')
  assert.match(claude, /## Map/)
  assert.match(claude, /`docs\/DECISIONS\.md`: the decision home/)
  assert.doesNotMatch(claude, /<path>|<state path>|for example docs/)
  assert.match(claude, /`Current step: <number> <name>`/)
  assert.equal(claude.match(/<name>/g).length, 1)
  assert.match(readFileSync(join(dir, 'README.md'), 'utf8'), /^# Demo app/)
  assert.match(
    readFileSync(join(dir, 'docs/STATE.md'), 'utf8'),
    /^Current step: 0 Project heading$/m,
  )
})

test('the quality list and tool picks stay blank for the owner (rule e)', () => {
  const dir = repo()
  setupProject(dir, 'Demo')
  const claude = readFileSync(join(dir, 'CLAUDE.md'), 'utf8')
  assert.match(claude, /\*\*Quality list:\*\* \(blank/)
  assert.match(claude, /\*\*Tool picks:\*\* \(blank/)
})

test('the safety lock is a real copy of the starter, not a link (rule d)', () => {
  const dir = repo()
  setupProject(dir, 'Demo')
  const lock = join(dir, '.claude/settings.json')
  assert.equal(lstatSync(lock).isSymbolicLink(), false)
  assert.equal(readFileSync(lock, 'utf8'), readFileSync(starter, 'utf8'))
})

test('an existing file is never overwritten and is listed as skipped (rules a, f)', () => {
  const dir = repo()
  mkdirSync(join(dir, 'docs'))
  writeFileSync(join(dir, 'README.md'), 'mine\r\n')
  writeFileSync(join(dir, 'docs/STATE.md'), 'my state\n')
  mkdirSync(join(dir, '.claude'))
  writeFileSync(join(dir, '.claude/settings.json'), '{"mine":true}')
  const r = setupProject(dir, 'Demo')
  assert.deepEqual(r.skipped, [
    'README.md',
    'docs/STATE.md',
    '.claude/settings.json',
  ])
  assert.equal(readFileSync(join(dir, 'README.md'), 'utf8'), 'mine\r\n')
  assert.equal(readFileSync(join(dir, 'docs/STATE.md'), 'utf8'), 'my state\n')
  assert.equal(
    readFileSync(join(dir, '.claude/settings.json'), 'utf8'),
    '{"mine":true}',
  )
  const text = report(r)
  assert.match(text, /Created:\n- CLAUDE\.md/)
  assert.match(text, /Skipped, because it already existed:\n- README\.md/)
})

test('a second run creates nothing and changes nothing', () => {
  const dir = repo()
  setupProject(dir, 'Demo')
  const before = readFileSync(join(dir, 'CLAUDE.md'), 'utf8')
  const r = setupProject(dir, 'Other name')
  assert.deepEqual(r.created, [])
  assert.deepEqual(r.skipped, DEFAULT_FILES)
  assert.deepEqual(r.added, [])
  assert.equal(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), before)
})

test('a CRLF CLAUDE.md with no Project line gets only that line, CRLF kept (rule b)', () => {
  const dir = repo()
  writeFileSync(join(dir, 'CLAUDE.md'), '# My app\r\n\r\nMy own rules.\r\n')
  const r = setupProject(dir, 'My app')
  assert.deepEqual(r.added, ['Project: My app (in CLAUDE.md)'])
  const now = readFileSync(join(dir, 'CLAUDE.md'), 'utf8')
  assert.equal(now, '# My app\r\n\r\nProject: My app\r\n\r\nMy own rules.\r\n')
  assert.equal(projectName(now), 'My app')
})

test('a CLAUDE.md that already names its project is left alone', () => {
  const dir = repo()
  writeFileSync(join(dir, 'CLAUDE.md'), '# X\r\n\r\nProject: X\r\n')
  const r = setupProject(dir, 'Y')
  assert.deepEqual(r.added, [])
  assert.equal(
    readFileSync(join(dir, 'CLAUDE.md'), 'utf8'),
    '# X\r\n\r\nProject: X\r\n',
  )
})

test('.claude/CLAUDE.md counts as the CLAUDE.md', () => {
  const dir = repo()
  mkdirSync(join(dir, '.claude'))
  writeFileSync(join(dir, '.claude/CLAUDE.md'), 'Project: Z\n')
  const r = setupProject(dir, 'Z')
  assert.ok(r.skipped.includes('.claude/CLAUDE.md'))
  assert.equal(existsSync(join(dir, 'CLAUDE.md')), false)
})

test('a folder that is not a repository gets nothing (rule P28)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'setup-project-'))
  const r = setupProject(dir, 'Demo')
  assert.match(r.error, /not a project repository/)
  assert.equal(existsSync(join(dir, 'CLAUDE.md')), false)
})

test('a linked docs folder that leads outside the project is refused (rule c)', () => {
  const dir = repo()
  const away = mkdtempSync(join(tmpdir(), 'setup-away-'))
  // A junction needs no admin rights on Windows; elsewhere the type is ignored.
  symlinkSync(away, join(dir, 'docs'), 'junction')
  const r = setupProject(dir, 'Demo')
  assert.deepEqual(r.refused, [
    'docs/DECISIONS.md',
    'docs/IDEAS.md',
    'docs/STATE.md',
  ])
  assert.equal(existsSync(join(away, 'DECISIONS.md')), false)
})

test('the starter reads a CRLF template the same as LF', () => {
  const lines = readFileSync(
    fileURLToPath(new URL('../templates/CLAUDE-lines.md', import.meta.url)),
    'utf8',
  )
  const a = claudeStarter('N', lines)
  assert.equal(claudeStarter('N', lines.replace(/\n/g, '\r\n')), a)
  assert.doesNotMatch(a, /\r|Plain words/)
})

test('withProjectLine puts the line first when there is no heading', () => {
  assert.equal(withProjectLine('rules\n', 'A'), 'Project: A\n\nrules\n')
})

test('the script runs from the command line', () => {
  const dir = repo()
  // --local: this throw-away folder has no GitHub copy (see the door tests below).
  const out = execFileSync(
    'node',
    [script, dir, '--name', 'Cli demo', '--local'],
    { cwd: dir },
  ).toString()
  assert.match(out, /Created:\n- CLAUDE\.md/)
  assert.equal(
    projectName(readFileSync(join(dir, 'CLAUDE.md'), 'utf8')),
    'Cli demo',
  )
})

// A git setup with only the given global settings (no system file, no home).
function gitEnv(settings = '') {
  const dir = mkdtempSync(join(tmpdir(), 'setup-git-'))
  const global = join(dir, 'gitconfig')
  writeFileSync(global, settings)
  return {
    ...process.env,
    HOME: dir,
    USERPROFILE: dir,
    XDG_CONFIG_HOME: dir,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: global,
  }
}

test('no git user name or email: the list says do not commit and gives the commands', () => {
  const dir = repo()
  const r = setupProject(dir, 'Demo app', gitEnv())
  assert.deepEqual(r.identity, ['user.name', 'user.email'])
  const text = report(r)
  assert.match(text, /Do not commit yet: git has no user\.name or user\.email/)
  assert.match(text, /git config --global user\.name "Your Name"/)
  assert.match(text, /git config --global user\.email "you@example\.com"/)
})

test('only the email missing: the list names only the email', () => {
  const env = gitEnv('[user]\n\tname = Demo Owner\n')
  assert.deepEqual(missingIdentity(repo(), env), ['user.email'])
})

test('name and email set: no warning in the list', () => {
  const env = gitEnv(
    '[user]\n\tname = Demo Owner\n\temail = demo@example.com\n',
  )
  const r = setupProject(repo(), 'Demo app', env)
  assert.deepEqual(r.identity, [])
  assert.doesNotMatch(report(r), /Do not commit yet/)
})

// The door (beginner test, 18 Dec 2026, problem 1): set-up looks at GitHub first, then makes
// the files on a work branch that starts at GitHub's main. Main on the computer never gets a
// commit of its own, so there is nothing to cherry-pick and nothing to collide with the
// README that GitHub made. "GitHub" here is a bare repository in a temp folder.
const GIT = [
  '-c',
  'user.name=t',
  '-c',
  'user.email=t@t',
  '-c',
  'init.defaultBranch=main',
  // Windows runners check files out with CRLF; GitHub's README must stay byte for byte.
  '-c',
  'core.autocrlf=false',
]
const git = (cwd, ...a) => {
  const r = spawnSync('git', [...GIT, ...a], { cwd, encoding: 'utf8' })
  return { ...r, out: (r.stdout || '').trim() }
}
function github({ readme = true } = {}) {
  const top = mkdtempSync(join(tmpdir(), 'setup-door-'))
  const bare = join(top, 'github.git')
  git(top, 'init', '-q', '--bare', '-b', 'main', bare)
  const seed = join(top, 'seed')
  git(top, 'clone', '-q', bare, seed)
  const addReadme = () => {
    writeFileSync(join(seed, 'README.md'), '# demo\n')
    git(seed, 'add', '-A')
    git(seed, 'commit', '-q', '-m', 'Initial commit')
    git(seed, 'push', '-q', 'origin', 'HEAD:main')
  }
  if (readme) addReadme()
  const work = join(top, 'demo')
  git(top, 'clone', '-q', bare, work)
  // What pressing "Merge pull request" does on GitHub: a merge commit on main.
  const mergeOnGithub = (branch) => {
    git(seed, 'fetch', '-q', 'origin')
    git(seed, 'switch', '-q', '-C', 'main', 'origin/main')
    const m = git(
      seed,
      'merge',
      '-q',
      '--no-ff',
      '-m',
      'Merge pull request',
      `origin/${branch}`,
    )
    assert.equal(m.status, 0, m.stderr)
    git(seed, 'push', '-q', 'origin', 'main')
  }
  return { top, bare, seed, work, addReadme, mergeOnGithub }
}
const setup = (dir, ...args) =>
  spawnSync('node', [script, dir, '--name', 'Demo', ...args], {
    cwd: dir,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 't',
      GIT_AUTHOR_EMAIL: 't@t',
      GIT_COMMITTER_NAME: 't',
      GIT_COMMITTER_EMAIL: 't@t',
    },
  })

test('door: an empty GitHub repository gets one line for the owner and no file', () => {
  const g = github({ readme: false })
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(r.stdout, /^Not set up yet: /)
  assert.match(r.stdout, /add a README file there/)
  assert.match(r.stdout, /git push -u origin main/)
  assert.equal(r.stdout.trim().split('\n').length, 1, r.stdout)
  for (const f of DEFAULT_FILES)
    assert.equal(existsSync(join(g.work, f)), false, f)
})

test('door: with a README on GitHub the files are made on a work branch from its main', () => {
  const g = github()
  const r = setup(g.work)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.equal(git(g.work, 'branch', '--show-current').out, 'setup-project')
  assert.match(r.stdout, /Skipped, because it already existed:\n- README\.md/)
  assert.match(r.stdout, /Work branch: setup-project/)
  // Main on the computer is still GitHub's main: no commit of its own.
  assert.equal(
    git(g.work, 'rev-parse', 'main').out,
    git(g.work, 'rev-parse', 'origin/main').out,
  )
  assert.equal(readFileSync(join(g.work, 'README.md'), 'utf8'), '# demo\n')
})

test("door: commit, push, merge on GitHub, pull: no conflict, and main is GitHub's main", () => {
  const g = github()
  assert.equal(setup(g.work).status, 0)
  git(g.work, 'add', '-A')
  git(g.work, 'commit', '-q', '-m', 'Set up the seven default files (rule P29)')
  assert.equal(
    git(g.work, 'push', '-q', '-u', 'origin', 'setup-project').status,
    0,
  )
  g.mergeOnGithub('setup-project')
  git(g.work, 'switch', '-q', 'main')
  const pull = git(g.work, 'pull', '-q', '--ff-only')
  assert.equal(pull.status, 0, pull.stderr)
  assert.equal(git(g.work, 'status', '--porcelain').out, '')
  assert.equal(
    git(g.work, 'rev-parse', 'main').out,
    git(g.work, 'rev-parse', 'origin/main').out,
  )
  assert.ok(existsSync(join(g.work, 'CLAUDE.md')))
})

test('door: the beginner way (empty first, README added on GitHub, set-up again) works', () => {
  const g = github({ readme: false })
  assert.equal(setup(g.work).status, 3)
  g.addReadme()
  const r = setup(g.work)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.equal(git(g.work, 'branch', '--show-current').out, 'setup-project')
  assert.match(r.stdout, /Skipped, because it already existed:\n- README\.md/)
  assert.equal(git(g.work, 'status', '--porcelain').out.includes('UU'), false)
})

test('door: a folder with no GitHub copy gets one line; --local makes the files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'setup-local-'))
  git(dir, 'init', '-q')
  const r = setup(dir)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(r.stdout, /^Not set up yet: this folder has no GitHub copy/)
  assert.equal(existsSync(join(dir, 'CLAUDE.md')), false)
  const local = setup(dir, '--local')
  assert.equal(local.status, 0, local.stdout + local.stderr)
  assert.ok(existsSync(join(dir, 'CLAUDE.md')))
})

test('door: a second run stays on the work branch and makes nothing new', () => {
  const g = github()
  assert.equal(setup(g.work).status, 0)
  git(g.work, 'add', '-A')
  git(g.work, 'commit', '-q', '-m', 'set up')
  const r = setup(g.work)
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.equal(git(g.work, 'branch', '--show-current').out, 'setup-project')
  assert.match(r.stdout, /Created:\n- none/)
})

test('door: unsaved changes in the folder stop set-up with one line', () => {
  const g = github()
  writeFileSync(
    join(g.work, 'README.md'),
    '# demo\n\nmy own words, not saved yet\n',
  )
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(r.stdout, /^Not set up yet: /)
  assert.equal(git(g.work, 'branch', '--show-current').out, 'main')
  assert.equal(existsSync(join(g.work, 'CLAUDE.md')), false)
})

test('door: the list ends with what the owner does next, in plain words', () => {
  const g = github()
  const r = setup(g.work)
  assert.match(r.stdout, /Press "Merge pull request" on GitHub/)
  assert.match(r.stdout, /tell me in one sentence what you want to build/)
})

// Final plan (19 Dec), problem 5: rule F13 said GitHub locks main for every project. A
// private repository on a free plan has no rulesets, so set-up asks GitHub and says what is true.
test('lock: the GitHub address gives owner and name', () => {
  assert.equal(githubSlug('https://github.com/me/demo.git'), 'me/demo')
  assert.equal(githubSlug('https://github.com/me/demo'), 'me/demo')
  assert.equal(githubSlug('git@github.com:me/demo.git'), 'me/demo')
  assert.equal(githubSlug('/tmp/some/bare.git'), null)
})

test('lock: a private repository on a free plan is told plainly', () => {
  const line = lockLine('https://github.com/me/demo.git', () => ({
    failed:
      'gh: Upgrade to GitHub Pro or make this repository public to enable this feature. (HTTP 403)',
  }))
  assert.match(line, /^GitHub cannot lock main here/)
  assert.match(line, /Only Claude's own guards protect main/)
})

test('lock: no rule on main is said, with where the owner adds it', () => {
  const line = lockLine('https://github.com/me/demo.git', () => ({ out: '[]' }))
  assert.match(line, /^Main is not locked on GitHub yet/)
  assert.match(line, /Settings, Rules, Rulesets/)
})

test('lock: a pull-request rule on main is a lock', () => {
  const line = lockLine('https://github.com/me/demo.git', () => ({
    out: JSON.stringify([{ type: 'deletion' }, { type: 'pull_request' }]),
  }))
  assert.match(line, /^GitHub locks main/)
})

test('lock: rules without a pull-request rule are not called a lock', () => {
  const line = lockLine('https://github.com/me/demo.git', () => ({
    out: JSON.stringify([{ type: 'deletion' }]),
  }))
  assert.match(line, /^GitHub has rules on main \(deletion\), but none asks/)
})

test('lock: when GitHub cannot be asked, the line says so and never guesses', () => {
  const noTool = lockLine('https://github.com/me/demo.git', () => ({
    failed: 'spawnSync gh ENOENT',
  }))
  assert.match(noTool, /^I could not ask GitHub whether main is locked/)
  const notGithub = lockLine('/tmp/some/bare.git', () => {
    throw new Error('must not be asked')
  })
  assert.match(notGithub, /^I could not ask GitHub whether main is locked/)
  const odd = lockLine('https://github.com/me/demo.git', () => ({
    out: 'not json',
  }))
  assert.match(odd, /^I could not ask GitHub whether main is locked/)
})

test('door: the list says what is true about the lock on main', () => {
  const g = github()
  const r = setup(g.work)
  // A folder on this computer stands in for GitHub here, so GitHub cannot be asked.
  assert.match(
    r.stdout,
    /^GitHub's lock on main: I could not ask GitHub whether main is locked \(the remote "origin" is not a GitHub address\)/m,
  )
})

// Review of the final plan, 19 Dec 2026: the edges of the door.
const nothingChanged = (g, branch) => {
  assert.equal(git(g.work, 'branch', '--show-current').out, branch)
  assert.equal(existsSync(join(g.work, 'CLAUDE.md')), false)
}

test('door: the work branch starts at GitHub`s main and follows no branch', () => {
  const g = github()
  assert.equal(setup(g.work).status, 0)
  assert.equal(
    git(g.work, 'merge-base', 'setup-project', 'origin/main').out,
    git(g.work, 'rev-parse', 'origin/main').out,
  )
  // No upstream: a plain `git push` on this branch can never go to main.
  const upstream = git(
    g.work,
    'rev-parse',
    '--abbrev-ref',
    'setup-project@{upstream}',
  )
  assert.notEqual(upstream.status, 0, upstream.out)
})

test('door: a folder on another branch gets one line, and nothing changes', () => {
  const g = github()
  git(g.work, 'switch', '-q', '-c', 'feature-login')
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(
    r.stdout,
    /^Not set up yet: this folder is on the branch "feature-login"/,
  )
  nothingChanged(g, 'feature-login')
})

test('door: main with commits that GitHub does not have gets one line', () => {
  const g = github()
  writeFileSync(join(g.work, 'notes.txt'), 'mine\n')
  git(g.work, 'add', '-A')
  git(g.work, 'commit', '-q', '-m', 'my own work')
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(r.stdout, /^Not set up yet: main on this computer has 1 commit/)
  assert.match(r.stdout, /git push origin main/)
  nothingChanged(g, 'main')
})

test('door: an older work branch that does not hold GitHub`s main gets one line', () => {
  const g = github()
  git(g.work, 'switch', '-q', '--orphan', 'setup-project')
  writeFileSync(join(g.work, 'old.txt'), 'old try\n')
  git(g.work, 'add', '-A')
  git(g.work, 'commit', '-q', '-m', 'an old try')
  git(g.work, 'switch', '-q', 'main')
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(
    r.stdout,
    /^Not set up yet: a branch named "setup-project" is already/,
  )
  nothingChanged(g, 'main')
})

test('door: a work branch that is already on GitHub gets one line', () => {
  const g = github()
  git(g.seed, 'push', '-q', 'origin', 'HEAD:refs/heads/setup-project')
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(
    r.stdout,
    /^Not set up yet: GitHub already has a branch named "setup-project"/,
  )
  nothingChanged(g, 'main')
})

test('door: a GitHub copy with no branch named main is not called empty', () => {
  const g = github({ readme: false })
  writeFileSync(join(g.seed, 'README.md'), '# demo\n')
  git(g.seed, 'add', '-A')
  git(g.seed, 'commit', '-q', '-m', 'Initial commit')
  git(g.seed, 'push', '-q', 'origin', 'HEAD:refs/heads/master')
  const r = setup(g.work)
  assert.equal(r.status, 3, r.stdout + r.stderr)
  assert.match(
    r.stdout,
    /^Not set up yet: the repository on GitHub has no branch named "main" \(it has: master\)/,
  )
  assert.doesNotMatch(r.stdout, /still empty/)
})

test('door: main is refused as the work branch, and --local in a clone', () => {
  const g = github()
  const asMain = setup(g.work, '--branch', 'main')
  assert.equal(asMain.status, 3, asMain.stdout + asMain.stderr)
  assert.match(asMain.stdout, /^Not set up yet: the work branch cannot be main/)
  const local = setup(g.work, '--local')
  assert.equal(local.status, 3, local.stdout + local.stderr)
  assert.match(local.stdout, /^Not set up yet: this folder has a GitHub copy/)
  nothingChanged(g, 'main')
})

test('door: the lines for the owner carry no rule number', () => {
  const empty = setup(github({ readme: false }).work)
  assert.doesNotMatch(empty.stdout, /rule [A-Z]\d\d/)
  const dir = mkdtempSync(join(tmpdir(), 'setup-none-'))
  git(dir, 'init', '-q')
  assert.doesNotMatch(setup(dir).stdout, /rule [A-Z]\d\d/)
})

test('lock: the line can be asked for again, and it names the three settings', () => {
  const none = lockLine('https://github.com/me/demo.git', () => ({ out: '[]' }))
  assert.match(none, /require a pull request before merging/)
  assert.match(none, /restrict deletions/)
  assert.match(none, /block force pushes/)
  const g = github()
  const r = spawnSync('node', [script, g.work, '--lock'], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.match(r.stdout, /^GitHub's lock on main: /)
  assert.equal(existsSync(join(g.work, 'CLAUDE.md')), false, 'it makes no file')
})
