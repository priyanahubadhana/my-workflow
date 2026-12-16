// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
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
  const out = execFileSync('node', [script, dir, '--name', 'Cli demo'], {
    cwd: dir,
  }).toString()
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
