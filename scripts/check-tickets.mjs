// Rule P04: the link check for tickets saved as files.
// Run from a project's root: node <my-workflow>/scripts/check-tickets.mjs [root]
// It reads every open ticket in .scratch/<feature>/issues/*.md (resolved tickets are skipped)
// and fails when a Picture or Source line is missing or points to a path that does not exist,
// or when a claimed ticket has no Files. A Picture must also be listed in
// docs/design/approved-pictures.txt, so that the picture guard protects it (rule G06; build skill,
// rule P24). Exit 0 when all is well, 1 with one line per problem.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { isMain, lf } from './lib.mjs'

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
// Like the guard, a line written with backslashes matches nothing.
export function approvedList(root) {
  const file = join(root, 'docs', 'design', 'approved-pictures.txt')
  if (!existsSync(file)) return null
  return lf(readFileSync(file, 'utf8'))
    .split('\n')
    .map((l) => l.trim().toLowerCase())
    .filter((l) => l && !l.startsWith('#'))
}

const globRe = (g) =>
  new RegExp(
    '^' +
      g
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*/g, '§')
        .replace(/\*/g, '[^/]*')
        .replace(/§/g, '.*') +
      '$',
  )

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

export function check(root) {
  const problems = []
  const approved = approvedList(root)
  let open = 0
  for (const file of tickets(root)) {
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
      else if (key === 'Picture') {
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
    if (status.startsWith('claimed')) {
      const files = field(text, 'Files')
      if (!files || PLACEHOLDER.test(files))
        problems.push(
          `${name}: claimed, but Files: is not filled in (rule P03)`,
        )
    }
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
