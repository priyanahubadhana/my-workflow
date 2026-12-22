// SessionStart hook (rules P28 and P27). First it names the project: the line
// "Project: <name>" in the repository's CLAUDE.md, so the chat opens with
// "Working in <name>". With no git folder, or no Project line, the chat is a
// scratch session that saves nothing (rule P28). Then, for a project only, it
// shows the step map, the current step and only that step's rules, so a new
// chat knows where the work stands and what to read, without loading the
// whole rule book.
//
// The map is the section "## The steps in order" of RULEBOOK.md. The current
// step is the line "Current step: <number> <name>" in the project's live state
// file (rule F11). Each rule is printed in its short form (ID, title and the
// first sentence of its rule line), with the path of the full rule book: Claude
// Code keeps only 10,000 characters of a hook's output, and the full rules of a
// step were up to 24,000 (look back of 17 Dec 2026, fix A). The hook never
// blocks the session: on any error it prints nothing.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { input, isMain, lf } from './lib.mjs'

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), '..')
const BOOK = join(PLUGIN, 'RULEBOOK.md')
const PRINCIPLES = join(PLUGIN, 'PRINCIPLES.md')

// Claude Code keeps 10,000 characters of hook output; the test keeps every step
// under this limit.
export const OUTPUT_LIMIT = 9500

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

/** One rule in short form: "- [ID] Title: first sentence of the rule line." */
export function ruleShort(text0, id) {
  const text = ruleText(text0, id)
  if (!text) return null
  const title = text.match(/^### \[[^\]]+\] (.+)$/m)?.[1] ?? ''
  const rule = (text.match(/\*\*Rule \(STE\):\*\*\s*(.+)/)?.[1] ?? '').trim()
  const first =
    rule.match(/^(.+?[.!?])(?=\s+[A-Z(`"]|$)/)?.[1] ?? rule.slice(0, 300)
  return `- [${id}] ${title}: ${first}`
}

/** The rule IDs on the map's line "Rules that hold in every step: ...". */
export function everyStepRules(mapText) {
  const line = mapText.match(/Rules that hold in every step: ([^\n]+)/)?.[1]
  // Each rule once, also when the line names it twice.
  return line
    ? [...new Set([...line.matchAll(/\b([A-Z]\d\d)\b/g)].map((m) => m[1]))]
    : []
}

// Where a project keeps its CLAUDE.md, first match wins (both are read by
// Claude Code).
export const CLAUDE_FILES = ['CLAUDE.md', '.claude/CLAUDE.md']

/** The name on the line "Project: <name>", or null when there is none. */
export function projectName(claudeText) {
  const m = lf(claudeText).match(/^[\s>*_-]*Project:[*_]*[ \t]*(.+)$/im)
  if (!m) return null
  const name = m[1].replace(/^[*_`\s]+|[*_`\s]+$/g, '')
  if (!name || /^<.*>$/.test(name)) return null
  return name
}

/** Reads the Project line of the CLAUDE.md in one folder. */
export function projectOf(dir) {
  for (const f of CLAUDE_FILES) {
    const file = join(dir, f)
    if (!existsSync(file)) continue
    const name = projectName(readFileSync(file, 'utf8'))
    if (name) return name
  }
  return null
}

/** Git folders one level down (a cloud chat can start above its repos). */
export function childRepos(dir) {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, '.git')))
      .map((d) => join(dir, d.name))
  } catch {
    return []
  }
}

const say = (words) =>
  `Open your first reply with "${words}", then the status line (rule F10).`

function scratch(why) {
  return [
    'Scratch session: save nothing (rule P28).',
    '',
    `${why} ${say('Scratch session: save nothing')} In a scratch session do not commit, push or keep any file; answer in the chat only. To work on a project, the owner opens the chat in that project's repository, whose CLAUDE.md has the line "Project: <name>".`,
  ].join('\n')
}

export function findGitRoot(dir) {
  let at = dir
  for (;;) {
    if (existsSync(join(at, '.git'))) return at
    const up = dirname(at)
    if (up === at) return null
    at = up
  }
}

/** Builds the text the new chat sees, or null when the hook stays quiet.
 * `source` is the SessionStart source: after a compact the chat is not new, so
 * the "open your first reply with" line is left out (question 12). */
export function build(cwd, text0, { source = 'startup', paths = {} } = {}) {
  const bookPath = paths.book ?? BOOK
  const principlesPath = paths.principles ?? PRINCIPLES
  const pluginPath = paths.plugin ?? PLUGIN
  const book = lf(text0)
  let root = findGitRoot(cwd)
  if (!root) {
    const projects = childRepos(cwd)
      .map((dir) => ({ dir, name: projectOf(dir) }))
      .filter((p) => p.name)
    if (projects.length === 0)
      return scratch(
        'This chat is not in a project repository (no git folder).',
      )
    if (projects.length > 1) {
      const list = projects.map((p) => p.name).join(', ')
      return `This chat holds ${projects.length} project repositories: ${list}. One repository is one project (rule P28). In your first reply, say which one the owner's message is about ("Working in <name>"), or ask if it is not clear.`
    }
    root = projects[0].dir
  }
  const name = projectOf(root)
  if (!name)
    return [
      'Scratch session: save nothing (rule P28).',
      '',
      `The repository ${root} has no line "Project: <name>" in its CLAUDE.md, so it is not set up as a project yet. ${say('Scratch session: save nothing')} Add "(this folder is not set up as a project yet)" to that line, so that the owner knows why. Do not commit, push or keep any file; answer in the chat only. The one exception is the set-up: when the owner asks to set up or start the project here, run the setup skill (/my-workflow:setup-project, rule P29); it makes the default files and that line, and its last step tells the owner that the folder is then a project.`,
    ].join('\n')
  const head =
    `Working in ${name} (the "Project:" line of CLAUDE.md, rule P28).` +
    (source === 'compact' ? '' : ` ${say(`Working in ${name}`)}`)
  const map = readMap(book)
  if (!map || map.steps.length === 0) return head
  const stateFile = STATE_FILES.find((f) => existsSync(join(root, f)))
  const state = stateFile ? readFileSync(join(root, stateFile), 'utf8') : ''
  const step = currentStep(state, map.steps)
  const everyIds = everyStepRules(map.text)
  const every = everyIds.map((id) => ruleShort(book, id)).filter(Boolean)
  const out = [
    head,
    '',
    `The rule book: ${bookPath}. The principles: ${principlesPath}; read them at the start of the work. The my-workflow folder (written <my-workflow> in the skills): ${pluginPath}. Below, each rule is in short form. The short form of an every-step rule is enough to act on; read it in full in the rule book when it does not settle your case. When the step changes during the chat, read the new step's rules in full there (rule P27). The step below is the step of this folder as it is now: when the owner says "continue on <branch>", fetch that branch, switch to it and read its state file first (rule F12).`,
    '',
    'Step map (my-workflow rule book, rule P27):',
    '',
    map.text,
    '',
    'Rules for every step (short form):',
    ...every,
    'Status line: until a pace is measured, write "Time left: not known yet".',
    '',
  ]
  if (!step) {
    const where = stateFile ?? 'the live state file (for example docs/STATE.md)'
    out.push(
      `Current step: not set. Ask the owner which step the work is in, or start at step 0 for new work, and write "Current step: <number> <name>" in ${where}.`,
    )
    return out.join('\n')
  }
  out.push(
    `Current step: ${step.number} ${step.name} (from ${stateFile}). Read these rules in full in the rule book before work in this step; do not load the other steps' rules:`,
  )
  // A rule of the step that is also an every-step rule is printed once, above.
  const above = step.rules.filter((id) => everyIds.includes(id))
  for (const id of step.rules) {
    if (above.includes(id)) continue
    const short = ruleShort(book, id)
    if (short) out.push(short)
  }
  if (above.length)
    out.push(
      `Also rules of this step (printed above): ${above.map((id) => `[${id}]`).join(', ')}.`,
    )
  return out.join('\n').trim()
}

if (isMain(import.meta.url)) {
  try {
    const d = input()
    const cwd = d.cwd || process.cwd()
    const text = build(cwd, readFileSync(BOOK, 'utf8'), { source: d.source })
    if (text) process.stdout.write(text + '\n')
  } catch (e) {
    // Never block a session start, but say why the note is missing.
    const why = String(e?.message || e)
      .split('\n')[0]
      .replace(/\.$/, '')
    process.stdout.write(
      `The my-workflow start note could not be built: ${why}. Say so in your first reply.\n`,
    )
  }
  process.exit(0)
}
