// Rule P04: the link check for tickets saved as files.
// Run from a project's root: node <my-workflow>/scripts/check-tickets.mjs [root]
// It reads every open ticket in .scratch/<feature>/issues/*.md (resolved tickets are skipped)
// and fails when a Picture or Source line is missing or points to a path that does not exist,
// or when a claimed ticket has no Files. Exit 0 when all is well, 1 with one line per problem.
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
      else if (!exists(root, dirname(file), p))
        problems.push(
          `${name}: ${key}: ${p} does not exist (moved or renamed?)`,
        )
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
