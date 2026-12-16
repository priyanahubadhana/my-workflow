// PreToolUse (Edit|Write|MultiEdit|Bash): rule G12, the builder cannot change the reviewer's
// tests, and rule G11, a changed test body is flagged, not only a vanished test name.
// A test listed in `.claude/reviewed-tests.json` (see reviewed-tests.mjs) may not lose its
// name or change its body, and the register itself may not be changed, unless the hook fires
// inside a reviewer agent (an `agent_type` with "review" in its name). There is no reason
// comment: the way through is the reviewer's new look, that is, the reviewer re-approves.
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { input, projectRoot } from './lib.mjs'
import { REGISTER, readRegister, problems } from './reviewed-tests.mjs'

const d = input()
const t = d.tool_input || {}
if (/review/i.test(String(d.agent_type || ''))) process.exit(0)

const root = projectRoot(d)
const fail = (msg) => {
  console.error(
    `Blocked by the reviewed-tests guard (rule G12): ${msg} Only the reviewer changes a test it added or approved. ` +
      'Fix the code instead, or stop and ask the reviewer for a new look; the reviewer then runs ' +
      '`node <my-workflow>/scripts/reviewed-tests.mjs approve <file>`.',
  )
  process.exit(2)
}

if (d.tool_name === 'Bash') {
  const c = String(t.command || '')
  if (c.includes('reviewed-tests.json') || /reviewed-tests\.mjs\b/.test(c))
    fail('this command touches the register of reviewed tests.')
  process.exit(0)
}

const abs = resolve(d.cwd || root, String(t.file_path || ''))
const rel = relative(root, abs).replace(/\\/g, '/')
if (rel === REGISTER) fail('this edit changes the register of reviewed tests.')

const entries = readRegister(root).filter((e) => e.file === rel)
if (!entries.length) process.exit(0)

const disk = existsSync(abs) ? readFileSync(abs, 'utf8') : ''
const edits =
  d.tool_name === 'MultiEdit'
    ? t.edits || []
    : d.tool_name === 'Edit'
      ? [{ old_string: t.old_string, new_string: t.new_string }]
      : []
const after =
  d.tool_name === 'Write'
    ? String(t.content || '')
    : edits.reduce(
        (txt, e) =>
          txt.replace(String(e.old_string ?? ''), () =>
            String(e.new_string ?? ''),
          ),
        disk,
      )

const found = problems(entries, after)
if (found.length) fail(`this edit to ${rel} ${found.join(', ')}.`)
