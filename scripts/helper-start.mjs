// SubagentStart: rule F01, the short core of the rule book reaches every helper (D-0027, 1).
// A helper (a builder, an area manager, a reviewer) gets no start note, so this hook gives it
// the same short card that the start note shows in every step: the rules on the map's line
// "Rules that hold in every step" (the five stops, the never-ever rules of section S1, "no
// token gate", the status line and the others), each in short form, with the paths of the
// rule book and the principles. It never blocks: on any error it says why in one line.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { input, isMain } from './lib.mjs'
import { everyStepRules, readMap, ruleShort } from './step-map.mjs'

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), '..')
const BOOK = join(PLUGIN, 'RULEBOOK.md')
const PRINCIPLES = join(PLUGIN, 'PRINCIPLES.md')

/** The short card for a helper, from the text of the rule book. */
export function helperCore(book, paths = {}) {
  const map = readMap(book)
  const rules = everyStepRules(map?.text ?? '')
    .map((id) => ruleShort(book, id))
    .filter(Boolean)
  if (!rules.length) throw new Error('no rules found on the step map line')
  return [
    'The my-workflow short core (rule F01), for every helper. These rules hold in your work too; each is in short form.',
    `The rule book: ${paths.book ?? BOOK}. The principles: ${paths.principles ?? PRINCIPLES}. Read a rule in full there before you act on it.`,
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
