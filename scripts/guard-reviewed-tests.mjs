// PreToolUse (Edit|Write|MultiEdit|Bash): rule G12, the builder cannot change the reviewer's
// tests, and rule G11, a changed test body is flagged, not only a vanished test name.
// A test listed in `.claude/reviewed-tests.json` (see reviewed-tests.mjs) may not lose its
// name or change its body, and the register itself may not be changed, unless the hook fires
// inside a reviewer agent (an `agent_type` with "review" in its name). There is no reason
// comment: the way through is the reviewer's new look, that is, the reviewer re-approves.
// One edit passes before that look, so that the reviewer has something to look at: it takes
// tests out, each with its own line (rule G02, removed-tests.mjs), and does nothing else. The
// replay of the pull request still blocks it until the reviewer has approved the file again.
import { existsSync, readFileSync } from 'node:fs'
import { join, posix, relative, resolve } from 'node:path'
import {
  afterEdit,
  input,
  projectRoot,
  commands,
  git,
  lf,
  rootOf,
  rootsOf,
} from './lib.mjs'
import { cut, removal } from './removed-tests.mjs'
import { REGISTER, readRegister, problems, squeeze } from './reviewed-tests.mjs'
import { fileURLToPath } from 'node:url'

// The real path of the approve tool, so the command in the message runs as written.
const APPROVE = fileURLToPath(new URL('./reviewed-tests.mjs', import.meta.url))

const d = input()
const t = d.tool_input || {}
if (/review/i.test(String(d.agent_type || ''))) process.exit(0)

const fail = (msg) => {
  console.error(
    `Blocked by the reviewed-tests guard (rule G12): ${msg} Only the reviewer changes a test it added or approved. ` +
      'Fix the code instead, or stop and ask the reviewer for a new look; the reviewer then runs ' +
      `\`node "${APPROVE}" approve <file>\`.`,
  )
  process.exit(2)
}

// Commands that only read a file, and git commands that change no file.
const READS =
  /^(cat|head|tail|less|more|grep|egrep|rg|wc|diff|file|stat|ls|jq)$/
const GIT_READS = /^(show|diff|log|status|blame|add|commit|grep|ls-files)$/
const REG = /(^|[\\/])reviewed-tests\.json$/i
const TOOL = /(^|[\\/])reviewed-tests\.mjs$/i

if (d.tool_name === 'Bash') {
  for (const { w, prose } of commands(String(t.command || ''))) {
    if (!w.length) continue
    const c0 = posix
      .basename(w[0].replace(/\\/g, '/'))
      .toLowerCase()
      .replace(/\.exe$/, '')
    const named = (re) =>
      w.some((x, i) => i > 0 && !prose[i] && re.test(x.replace(/^\d*>>?/, '')))
    const intoRegister = w.some(
      (x, i) =>
        (/^\d*>>?./.test(x) && REG.test(x.replace(/^\d*>>?/, ''))) ||
        (/^\d*>>?$/.test(x) && REG.test(w[i + 1] || '')),
    )
    if (intoRegister)
      fail('this command writes into the register of reviewed tests.')
    if (c0 === 'node' && named(TOOL))
      fail('this command runs the tool that changes the register.')
    const g = git(w)
    const reads = READS.test(c0) || (g && GIT_READS.test(g.sub))
    if (named(REG) && !reads)
      fail('this command touches the register of reviewed tests.')
  }
  process.exit(0)
}

// The project folder is the one the file lives in (a ticket's own worktree has its own
// register), not the folder the chat started in. Every folder above the file that holds a
// .git is checked, so a .git put into a subfolder cannot hide the register; and letter case
// is ignored, because Windows reads `Tags.test.ts` and `tags.test.ts` as one file.
const abs = resolve(d.cwd || projectRoot(d), String(t.file_path || ''))
const roots = rootsOf(abs)
const started = String(projectRoot(d)).replace(/\\/g, '/').replace(/\/+$/, '')
const inStarted = abs
  .replace(/\\/g, '/')
  .toLowerCase()
  .startsWith(started.toLowerCase() + '/')
if (!roots.length || (inStarted && !roots.includes(started)))
  roots.push(started)
const same = (a, b) => a.toLowerCase() === b.toLowerCase()
for (const root of roots) {
  const rel = relative(root, abs).replace(/\\/g, '/')
  if (same(rel, REGISTER))
    fail('this edit changes the register of reviewed tests.')

  const entries = readRegister(root).filter((e) => same(e.file, rel))
  if (!entries.length) continue

  const onDisk = [abs, join(root, entries[0].file)].find((f) => existsSync(f))
  const disk = onDisk ? lf(readFileSync(onDisk, 'utf8')) : ''
  const after = afterEdit(d, disk)
  const found = problems(entries, after)
  if (!found.length) continue
  const { gone } = removal(disk, after)
  // A comment that stands on lines of its own may go with its test.
  const code = (s) => squeeze(lf(s).replace(/^\s*\/\/.*$/gm, ''))
  if (gone.length && !d.replay && code(after) === code(cut(disk, gone)))
    continue
  fail(
    `this edit to ${rel} ${found.join(', ')}.` +
      (gone.length && !d.replay
        ? ' A removal with its own line passes here when the edit does nothing else.'
        : ''),
  )
}
