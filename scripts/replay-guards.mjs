// Replays the plugin's file guards (the test guard and the rule guard) over a branch's whole
// change, as if each changed file had been written in one Write call. Hooks are not live in
// every session (a cloud session, a helper outside Claude Code, a session that did not start
// at the repository root), so this runs again on every pull request: what slipped past the
// guards during the work is caught before the merge.
// Usage, from the project's repository root (full history fetched):
//   node "<my-workflow>/scripts/replay-guards.mjs" <base> <head>
// Exit 0: nothing would have been blocked. Exit 2: at least one file would have been.
// The same exceptions as the live guards: a `test-guard-reason: <5+ words>` comment on the
// line (test guard; a test that went with its own line is shown as a NOTE), or a
// `guard-change-approved: <approved reason, 5+ words>` line in the head commit's message (rule
// guard only). Rule G14: this marker only approves a guard or picture change; it never skips the
// tests. The old `push-guard-skip:` line no longer counts here: it keeps only its pre-push
// meaning in each project.
// From the video editor (branch workflow-setup, scripts/sandbox/replay-guards.mjs), settled
// by lesson 2 and Point 6 (docs/VIDEO-EDITOR-LEARNINGS.md item 6). What changed: it also
// replays the rule guard and deleted or renamed files, and runs against a clean copy of the
// base so imported constants and the approved-pictures list are read as they were.
import { spawnSync, execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lf, testPathRe } from './lib.mjs'

const [base, head] = process.argv.slice(2)
if (!base || !head) {
  console.error('usage: replay-guards.mjs <base> <head>')
  process.exit(1)
}
const scripts = dirname(fileURLToPath(import.meta.url))
const plugin = join(scripts, '..')
const git = (...a) =>
  execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64e6 }).trim()
const show = (ref, f) => {
  try {
    return execFileSync('git', ['show', `${ref}:${f}`], {
      maxBuffer: 64e6,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    return null
  }
}

const from = git('merge-base', base, head)
// --no-renames: a renamed test shows as deleted plus added, so a test that moved away is seen.
// -z: names are split by a zero byte and come as they are. Without it git writes a name with
// other letters than plain English in quotes ("caf\303\251.svg"), and such a file was skipped.
const parts = git('diff', '-z', '--no-renames', '--name-status', from, head)
  .split('\0')
  .filter(Boolean)
const changes = []
for (let i = 0; i + 1 < parts.length; i += 2)
  changes.push({ status: parts[i][0], f: parts[i + 1] })
const APPROVED = /^guard-change-approved: ([^ ]+ ){4,}/m
const approvedLine = APPROVED.test(git('log', '-1', '--format=%B', head))
// The line also counts in a commit of this change that touched the file itself. A later
// commit on the same pull request (a ticket merge, the handoff) must not take an approval
// away: found in a real run of 19 Dec 2026, where the picture commit was not the newest one.
const approvedFor = (f) =>
  approvedLine ||
  APPROVED.test(git('log', '--format=%B', `${from}..${head}`, '--', f))

// A clean copy of the base: the guards read "before" from disk.
const dir = mkdtempSync(join(tmpdir(), 'replay-'))
git('worktree', 'add', '-q', '--detach', dir, from)
const env = {
  ...process.env,
  CLAUDE_PROJECT_DIR: dir,
  CLAUDE_PLUGIN_ROOT: plugin,
}
const guard = (name, input) =>
  spawnSync('node', [join(scripts, name)], {
    cwd: dir,
    env,
    input: JSON.stringify({
      tool_name: 'Write',
      tool_input: input,
      cwd: dir,
      replay: true,
    }),
    encoding: 'utf8',
  })

// Files that are not tests first, written into the copy as they go, so a test that imports
// a changed constant reads the new value. The list of approved pictures goes last: every
// picture is checked against the list as it was before the change, so a change cannot take a
// picture off the list and redraw it in the same breath (rule G06).
const PICTURES = 'docs/design/approved-pictures.txt'
const order = [
  ...changes.filter((c) => !testPathRe.test(c.f) && c.f !== PICTURES),
  ...changes.filter((c) => testPathRe.test(c.f)),
  ...changes.filter((c) => c.f === PICTURES),
]
const listLines = (buf) =>
  String(buf ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
const isArchiveFile = (p) => /(^|\/)archive\.md$/i.test(p)
let bad = 0
try {
  for (const { status, f } of order) {
    const after = status === 'D' ? Buffer.alloc(0) : show(head, f)
    if (after === null) {
      // A changed file is never skipped without a word. A submodule is a link, not a file.
      const link = git('ls-tree', head, '--', f).startsWith('160000')
      if (link) console.log(`NOTE   ${f} (a submodule link: not replayed)`)
      else {
        bad++
        console.log(`BLOCK  ${f}\n       it could not be read from the change.`)
      }
      continue
    }
    const path = join(dir, f)
    const input = { file_path: path, content: after.toString('utf8') }
    // The register of reviewed tests (rule G12): a change is shown, not blocked, because the
    // replay cannot tell the reviewer from the builder. A test whose body changed without a
    // new approval in this register is still blocked below (rule G11).
    if (f === '.claude/reviewed-tests.json')
      console.log(
        `NOTE   ${f} (reviewed tests re-approved: check who approved)`,
      )
    // A line that leaves the list of approved pictures takes a picture out of the guard.
    // It is shown, not blocked: the owner sees it before the merge.
    if (f === PICTURES) {
      const now = listLines(after)
      const gone = listLines(show(from, f)).filter((l) => !now.includes(l))
      if (gone.length)
        console.log(
          `NOTE   ${f} (no longer listed: ${gone.join(', ')}; check that the owner said so)`,
        )
    }
    for (const name of [
      'guard-tests.mjs',
      'guard-rules.mjs',
      'guard-reviewed-tests.mjs',
    ]) {
      if (
        name === 'guard-reviewed-tests.mjs' &&
        f === '.claude/reviewed-tests.json'
      )
        continue
      // An archive that only grew at its end (rule F05): every old line is still there, whole.
      // The last one too, so an old file with no line end at its very end is read with one.
      if (name === 'guard-rules.mjs' && status === 'M' && isArchiveFile(f)) {
        const old = lf(show(from, f)).replace(/\n?$/, '\n')
        if (lf(after).startsWith(old)) {
          console.log(`NOTE   ${f} (entries added at the end: rule F05)`)
          continue
        }
      }
      const r = guard(name, input)
      // A test that went with its own line (rule G02) is shown, so the owner sees it here.
      if (r.status !== 2 && name === 'guard-tests.mjs')
        for (const said of r.stdout.split('\n').filter(Boolean))
          console.log(`NOTE   ${f} (${said}; check that the owner said so)`)
      if (r.status !== 2) continue
      const why = r.stderr.trim().split('\n')[0]
      if (name === 'guard-rules.mjs' && approvedFor(f)) {
        console.log(`SKIP   ${f} (guard-change-approved line)\n       ${why}`)
        continue
      }
      bad++
      console.log(`BLOCK  ${f}\n       ${why}`)
      break
    }
    if (status === 'D') rmSync(path, { force: true })
    else {
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, after)
    }
  }
} finally {
  git('worktree', 'remove', '--force', dir)
}
console.log(
  `${changes.length} changed files replayed through the guards, ${bad} would have been blocked`,
)
process.exit(bad ? 2 : 0)
