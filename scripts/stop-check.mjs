// Stop and SubagentStop: rules P13 and P17. A builder may not end a ticket without green
// tests and quoted output, and may not change the code that sends data to the server
// without naming that change.
// It checks only a builder: an agent whose `agent_type` has "build" in its name (a subagent,
// or a session started with `--agent`). The owner's own chats are never held.
// Settings, optional, in the project's `.claude/stop-check.json`:
//   { "test": "npm test -- --run", "watched": ["src/sync/", "supabase/"], "base": "origin/main" }
// "test": the command that must pass when code changed (its real error is shown, not only
//   an exit code). "watched": folders that send data to the server (rule P17). "base": what
//   the change is measured against (default origin/main, then main).
// It holds the agent once: when `stop_hook_active` is true it lets the agent stop, so a
// test that cannot pass never loops forever; the reason was already given.
import { execSync, execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { input, projectRoot, rootOf } from './lib.mjs'

const d = input()
if (!/build/i.test(String(d.agent_type || ''))) process.exit(0)
if (d.stop_hook_active) process.exit(0)

// The builder's own copy: the git folder that holds its working folder (a ticket's worktree),
// and only when the input names none, the project folder.
const root = d.cwd ? rootOf(`${d.cwd}/.`, projectRoot(d)) : projectRoot(d)
const git = (...a) => {
  try {
    return execFileSync('git', a, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return null
  }
}
if (git('rev-parse', '--is-inside-work-tree') !== 'true') process.exit(0)

let cfg = {}
const cfgFile = join(root, '.claude', 'stop-check.json')
if (existsSync(cfgFile)) {
  try {
    cfg = JSON.parse(readFileSync(cfgFile, 'utf8'))
  } catch {
    console.error(`Stop check: ${cfgFile} is not valid JSON. Fix it first.`)
    process.exit(2)
  }
}

const base = [cfg.base, 'origin/main', 'main']
  .filter(Boolean)
  .map((b) => git('merge-base', 'HEAD', b))
  .find(Boolean)
const lines = (s) => (s ? s.split('\n').filter(Boolean) : [])
const changed = [
  ...new Set([
    ...(base ? lines(git('diff', '--name-only', base)) : []),
    ...lines(git('status', '--porcelain', '--untracked-files=all')).map((l) =>
      l.slice(3).replace(/^.* -> /, ''),
    ),
  ]),
]
const isCode = (f) => !/\.(md|txt)$/i.test(f) && !/^(docs|\.scratch)\//.test(f)
const code = changed.filter(isCode)
if (!code.length) process.exit(0)

const msg = String(d.last_assistant_message || '')
const problems = []

// P17: a change in a watched folder must be named in the message or in a changed ticket file.
const watched = (cfg.watched || []).map((w) => String(w).replace(/\\/g, '/'))
const tickets = changed
  .filter((f) => /^\.scratch\/[^/]+\/issues\/.+\.md$/.test(f))
  .map((f) => {
    try {
      return readFileSync(join(root, f), 'utf8')
    } catch {
      return ''
    }
  })
  .join('\n')
for (const w of watched) {
  const hits = code.filter((f) => f.startsWith(w))
  if (!hits.length) continue
  const named = [w, ...hits].some((x) => msg.includes(x) || tickets.includes(x))
  if (!named)
    problems.push(
      `the change touches ${w} (${hits.join(', ')}), the code that sends data to the server, and neither the ticket nor your report names it (rule P17). Name it and say why, or undo it.`,
    )
}

// P13: the project's test command must pass; its real output is shown when it fails.
if (cfg.test) {
  try {
    execSync(cfg.test, {
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe'],
      encoding: 'utf8',
      timeout: 10 * 60_000,
      maxBuffer: 64e6,
    })
  } catch (e) {
    const out = `${e.stdout || ''}\n${e.stderr || ''}`.trim().split('\n')
    problems.push(
      `the test command \`${cfg.test}\` is not green (rule P13). Its real output, last lines:\n${out.slice(-40).join('\n')}`,
    )
  }
}

// P13: the report quotes real test output in a code block, with a pass line and no failure.
const blocks = [...msg.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1])
// Node's own runner puts a sign in front of each count: "#" in Node 22, "ℹ" since Node 23.
// Windows can garble "ℹ", then its last piece is "╣" or "¹", or lose it ("?" or U+FFFD). Only
// these signs count, for the green and the red lines alike: "-pass 1" (ffmpeg) is no result,
// and "--fail 2>&1" (curl) is no failure. "pass 0" is a run that found no test. "cancelled" is
// a test that ran out of time: the run is red with "fail 0".
const passRe =
  /\b\d+\s+(passed|passing|pass)\b|(?:[#?╣¹\uFFFD]|ℹ\uFE0F?)\s*pass\s+[1-9]|\bTests?:\s+\d+\s+passed|\b\d+\/\d+\b.*\b(pass|behave)|\bok\b.*\d+|✓/i
const failRe =
  /\b([1-9]\d*)\s+(failed|failing)\b|(?:[#?╣¹\uFFFD]|ℹ\uFE0F?)\s*(fail|cancelled)\s+[1-9]|\bFAIL\b/
if (!blocks.some((b) => passRe.test(b) && !failRe.test(b)))
  problems.push(
    'your report does not quote green test output (rule P13). Run the tests and paste the real output, with its pass line, in a code block.',
  )

if (!problems.length) process.exit(0)
console.error(
  `Stop check: this ticket cannot end yet.\n- ${problems.join('\n- ')}`,
)
process.exit(2)
