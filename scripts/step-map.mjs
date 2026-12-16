// SessionStart hook (rule P27): shows the step map, the current step and only
// that step's rules, so a new chat knows where the work stands and what to
// read, without loading the whole rule book.
//
// The map is the section "## The steps in order" of RULEBOOK.md. The current
// step is the line "Current step: <number> <name>" in the project's live state
// file (rule F11). The hook stays quiet outside a git folder (rule P23) and
// never blocks the session: on any error it prints nothing.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { input, isMain, lf } from './lib.mjs'

const BOOK = join(dirname(fileURLToPath(import.meta.url)), '..', 'RULEBOOK.md')

// Where a project keeps its one live state file, first match wins.
export const STATE_FILES = [
  'docs/STATE.md',
  'STATE.md',
  'docs/state.md',
  'state.md',
]

/** Reads the map: the section text and its steps (number, name, rule IDs). */
export function readMap(text0) {
  const book = lf(text0)
  const start = book.indexOf('\n## The steps in order\n')
  if (start < 0) return null
  const end = book.indexOf('\n## ', start + 1)
  const text = book.slice(start + 1, end < 0 ? undefined : end).trim()
  const steps = []
  for (const line of text.split('\n')) {
    const m = line.match(/^(\d+)\. \*\*(.+?)\.\*\* .*?Rules: ([A-Z0-9, ]+)\.$/)
    if (!m) continue
    steps.push({
      number: Number(m[1]),
      name: m[2],
      rules: m[3].split(',').map((id) => id.trim()),
    })
  }
  return { text, steps }
}

/** Finds the current step from the state file's "Current step:" line. */
export function currentStep(stateText, steps) {
  const m = lf(stateText).match(/^\W*Current step:\W*(.+)$/im)
  if (!m) return null
  const said = m[1].trim().toLowerCase()
  const num = said.match(/^(\d+)/)
  if (num) return steps.find((s) => s.number === Number(num[1])) ?? null
  return steps.find((s) => said.startsWith(s.name.toLowerCase())) ?? null
}

/** The full text of one rule, from its heading to the next heading. */
export function ruleText(text0, id) {
  const book = lf(text0)
  const head = `\n### [${id}] `
  const start = book.indexOf(head)
  if (start < 0) return null
  const next = book.slice(start + head.length).search(/\n#{2,3} /)
  const end = next < 0 ? book.length : start + head.length + next
  return book.slice(start + 1, end).trim()
}

function findGitRoot(dir) {
  let at = dir
  for (;;) {
    if (existsSync(join(at, '.git'))) return at
    const up = dirname(at)
    if (up === at) return null
    at = up
  }
}

/** Builds the text the new chat sees, or null when the hook stays quiet. */
export function build(cwd, text0) {
  const book = lf(text0)
  const root = findGitRoot(cwd)
  if (!root) return null
  const map = readMap(book)
  if (!map || map.steps.length === 0) return null
  const stateFile = STATE_FILES.find((f) => existsSync(join(root, f)))
  const state = stateFile ? readFileSync(join(root, stateFile), 'utf8') : ''
  const step = currentStep(state, map.steps)
  const out = ['Step map (my-workflow rule book, rule P27):', '', map.text, '']
  if (!step) {
    const where = stateFile ?? 'the live state file (for example docs/STATE.md)'
    out.push(
      `Current step: not set. Ask the owner which step the work is in, or start at step 0 for new work, and write "Current step: <number> <name>" in ${where}.`,
    )
    return out.join('\n')
  }
  out.push(
    `Current step: ${step.number} ${step.name} (from ${stateFile}). Read these rules in full before work in this step; do not load the other steps' rules:`,
    '',
  )
  for (const id of step.rules) {
    const text = ruleText(book, id)
    if (text) out.push(text, '')
  }
  return out.join('\n').trim()
}

if (isMain(import.meta.url)) {
  try {
    const cwd = input().cwd || process.cwd()
    const text = build(cwd, readFileSync(BOOK, 'utf8'))
    if (text) process.stdout.write(text + '\n')
  } catch {
    // Never block a session start.
  }
  process.exit(0)
}
