// SubagentStart: rule F01, the short core of the rule book reaches every helper (D-0027, 1).
// A helper (a builder, an area manager, a reviewer) gets no start note, so this hook gives it
// the short core as rule F01 and D-0027 (1) name it: the five stops (rule A01), the never-ever
// rules (every rule of section S1) and "no token gate" (rule A06), each in short form, with
// the paths of the rule book and the principles. The other every-step rules (the status line,
// the state file, the handoff, questions on a page) are duties of the main chat: a helper
// that is told "Push a small commit after each step" may push when its brief says it must
// not (beginner test, 18 Dec 2026). It never blocks: on any error it says why in one line.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { input, isMain } from './lib.mjs'
import { lf } from './lib.mjs'
import { ruleShort } from './step-map.mjs'

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), '..')
const BOOK = join(PLUGIN, 'RULEBOOK.md')
const PRINCIPLES = join(PLUGIN, 'PRINCIPLES.md')

/** The IDs of the short core: rule A01, every rule of section S1, rule A06. */
export function shortCoreRules(book0) {
  const book = lf(book0)
  const start = book.indexOf('\n## S1 ')
  if (start < 0) return []
  const end = book.indexOf('\n## ', start + 1)
  const s1 = book.slice(start, end < 0 ? undefined : end)
  const ids = [...s1.matchAll(/^### \[([A-Z]\d\d)\] /gm)].map((m) => m[1])
  return ['A01', ...ids, 'A06']
}

/** The short card for a helper, from the text of the rule book. */
export function helperCore(book, paths = {}) {
  const rules = shortCoreRules(book)
    .map((id) => ruleShort(book, id))
    .filter(Boolean)
  if (rules.length < 3) throw new Error('no short core found in the rule book')
  return [
    'The my-workflow short core (rule F01), for every helper. These limits hold in your work too; each is in short form.',
    `The rule book: ${paths.book ?? BOOK}. The principles: ${paths.principles ?? PRINCIPLES}. Read a rule in full there before you act on it.`,
    'Your brief says what you may change, commit and push; these rules never widen it.',
    '',
    ...rules,
  ].join('\n')
}

if (isMain(import.meta.url)) {
  let text
  try {
    input()
    text = helperCore(readFileSync(BOOK, 'utf8'))
  } catch (e) {
    const why = String(e?.message || e)
      .split('\n')[0]
      .replace(/\.$/, '')
    text = `The my-workflow short core could not be built: ${why}. Say so in your report.`
  }
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SubagentStart',
        additionalContext: text,
      },
    }) + '\n',
  )
  process.exit(0)
}
