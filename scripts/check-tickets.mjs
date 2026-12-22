// Rule P04: the link check for tickets saved as files.
// Run from a project's root: node <my-workflow>/scripts/check-tickets.mjs [root]
// It reads every open ticket in .scratch/<feature>/issues/*.md (resolved tickets are skipped)
// and fails when a Picture or Source line is missing or points to a path that does not exist,
// or when a claimed ticket has no Files. A Picture must also be listed in
// docs/design/approved-pictures.txt, so that the picture guard protects it (rule G06; build skill,
// rule P24). It also fails when a ticket's spec is a Change in progress box with no "Size:" line
// (rule P02), and when every ticket is resolved but the live state file still names step 8 or 9
// (rule P27: a pull request carries the state file as it will be true after its merge).
// It also fails when an open ticket has three failed reviews in a row and no "Rethink:" line after
// them: the idea behind the work is then in doubt, not only its details (rule M02; look back of
// photo-cleaner, 22 Dec 2026).
// Exit 0 when all is well, 1 with one line per problem.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { globRe, isMain, lf } from './lib.mjs'
import { STATE_FILES } from './step-map.mjs'

const PLACEHOLDER = /^filled in by the manager/i

// "**Status:** resolved", "Status: resolved" and "- **Status:** resolved" all read as one field.
export function field(text, name) {
  const re = new RegExp(`^[-*\\s]*\\**${name}:\\**\\s*(.*)$`, 'im')
  const m = text.match(re)
  return m ? m[1].replace(/\*+$/, '').trim() : null
}

// A pointer may be a bare path, `a path`, or a Markdown link [text](path); an #anchor is dropped.
export function target(value) {
  let v = value.trim()
  const link = v.match(/\]\(([^)]+)\)/)
  if (link) v = link[1]
  v = v.replace(/^`|`$/g, '').trim()
  return v.split('#')[0].trim()
}

function exists(root, ticketDir, p) {
  return existsSync(resolve(root, p)) || existsSync(resolve(ticketDir, p))
}

// The project's approved-pictures list, read the same way as the rule guard reads it
// (scripts/guard-rules.mjs, rule 6): one path or glob per line with /, # for a note, case ignored.
// Like the guard, a line written with backslashes matches nothing. Both use globRe from lib.mjs.
export function approvedList(root) {
  const file = join(root, 'docs', 'design', 'approved-pictures.txt')
  if (!existsSync(file)) return null
  return lf(readFileSync(file, 'utf8'))
    .split('\n')
    .map((l) => l.trim().toLowerCase())
    .filter((l) => l && !l.startsWith('#'))
}

// The picture's path from the project root, with forward slashes, whether the ticket wrote it
// from the root or from its own folder, with / or a backslash.
export function pictureKey(root, ticketDir, p) {
  const clean = p.split('\\').join('/')
  const abs = existsSync(resolve(root, clean))
    ? resolve(root, clean)
    : resolve(ticketDir, clean)
  return relative(root, abs).split('\\').join('/').toLowerCase()
}

export function isApproved(list, key) {
  return list.some((g) => globRe(g).test(key))
}

export function tickets(root) {
  const scratch = join(root, '.scratch')
  if (!existsSync(scratch)) return []
  const out = []
  for (const feature of readdirSync(scratch)) {
    const dir = join(scratch, feature, 'issues')
    if (!existsSync(dir) || !statSync(dir).isDirectory()) continue
    for (const f of readdirSync(dir).sort()) {
      if (f.endsWith('.md')) out.push(join(dir, f))
    }
  }
  return out
}

// The file a Source line points to, from the root or from the ticket's own folder.
function sourceFile(root, ticketDir, p) {
  const clean = p.split('\\').join('/')
  return [resolve(root, clean), resolve(ticketDir, clean)].find(
    (f) => existsSync(f) && statSync(f).isFile(),
  )
}

// The reviews of a ticket, read from its "### Round <n>: pass|fail" headings: how many failed in
// a row, and the round headings with no result that can be read. A passed review or a filled
// "Rethink:" line starts the count again; the bare placeholder <...> is not filled.
export const RETHINK_AFTER = 3
// Filled: at least four words, and not only the copied placeholder <...>.
const filled = (value) => {
  const text = (value ?? '').replace(/^\W*(?=<)|(?<=>)\W*$/g, '')
  return (
    !/^<[^<>]*>$/.test(text) &&
    (text.match(/[\p{L}\p{N}]+/gu) ?? []).length >= 4
  )
}
export function reviews(text) {
  let failed = 0
  const unread = []
  for (const line of lf(text).split('\n')) {
    if (/^#{2,4}\s+Round\s+\d+/i.test(line)) {
      const result = line.match(/\b(pass|fail)(ed)?\b\W*$/i)
      if (!result) unread.push(line.trim())
      else failed = result[1].toLowerCase() === 'fail' ? failed + 1 : 0
      continue
    }
    if (filled(field(line, 'Rethink'))) failed = 0
  }
  return { failed, unread }
}

export function check(root) {
  const problems = []
  const approved = approvedList(root)
  const sized = new Set()
  let open = 0
  const all = tickets(root)
  for (const file of all) {
    const text = lf(readFileSync(file, 'utf8'))
    const name = relative(root, file).split('\\').join('/')
    const status = (field(text, 'Status') || '').toLowerCase()
    if (status.startsWith('resolved')) continue
    open++
    for (const key of ['Picture', 'Source']) {
      const value = field(text, key)
      if (!value) {
        problems.push(`${name}: no ${key}: line`)
        continue
      }
      if (key === 'Picture' && /^none\b/i.test(value)) continue
      const p = target(value)
      if (!p) problems.push(`${name}: ${key}: is empty`)
      else if (!exists(root, dirname(file), p.split('\\').join('/')))
        problems.push(
          `${name}: ${key}: ${p} does not exist (moved or renamed?)`,
        )
      else if (key === 'Source') {
        // Rule P02: the size and its reason stand at the top of the plan.
        const src = sourceFile(root, dirname(file), p)
        if (src && !sized.has(src)) {
          sized.add(src)
          const spec = lf(readFileSync(src, 'utf8'))
          if (/^## Change in progress/m.test(spec) && !field(spec, 'Size'))
            problems.push(
              `${relative(root, src).split('\\').join('/')}: the Change in progress box has no "Size:" line. Write the size (big, small or tiny) and its reason at the top of the box (rule P02).`,
            )
        }
      } else if (key === 'Picture') {
        const k = pictureKey(root, dirname(file), p)
        if (!approved)
          problems.push(
            `${name}: Picture: ${k} is not protected: docs/design/approved-pictures.txt is missing. Add the file with this path (rule G06).`,
          )
        else if (!isApproved(approved, k))
          problems.push(
            `${name}: Picture: ${k} is not in docs/design/approved-pictures.txt. Add it, so the picture guard protects it (rule G06).`,
          )
      }
    }
    const { failed, unread } = reviews(text)
    for (const line of unread)
      problems.push(
        `${name}: "${line}" does not end with "pass" or "fail", so the failed reviews cannot be counted. Write it as "### Round <n>: pass" or "### Round <n>: fail".`,
      )
    if (failed >= RETHINK_AFTER)
      problems.push(
        `${name}: ${failed} failed reviews in a row. Stop: do not start another fix or review on the same idea. Write down the one idea that all these tries share, test it, and add the line "Rethink: <what was wrong with the idea, and what changes now>" under the last round, in at least four words (rule M02).`,
      )
    if (status.startsWith('claimed')) {
      const files = field(text, 'Files')
      if (!files || PLACEHOLDER.test(files))
        problems.push(
          `${name}: claimed, but Files: is not filled in (rule P03)`,
        )
    }
  }
  // Rule P27: when the last ticket is resolved, the state file moves on in the same pull request.
  if (all.length && open === 0) {
    const stateName = STATE_FILES.find((f) => existsSync(join(root, f)))
    const line = stateName
      ? lf(readFileSync(join(root, stateName), 'utf8')).match(
          /^[\s>*_-]*Current step:[*_]*[ \t]*((8|9)\b[^\n]*)$/im,
        )
      : null
    if (line)
      problems.push(
        `${stateName} still says "Current step: ${line[1].trim()}", and every ticket is resolved. Write the step that comes next and take the finished build plan out of "Next" (rule P27).`,
      )
  }
  return { open, problems }
}

if (isMain(import.meta.url)) {
  const root = resolve(process.argv[2] || '.')
  const { open, problems } = check(root)
  if (problems.length) {
    console.error(
      `check-tickets: ${problems.length} problem(s) in open tickets (rule P04):`,
    )
    for (const p of problems) console.error(`- ${p}`)
    process.exit(1)
  }
  console.log(`check-tickets: ok, ${open} open ticket(s) checked`)
}
