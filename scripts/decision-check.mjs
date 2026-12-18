// UserPromptSubmit hook. Every message gets the every-reply line (owner,
// 16 Dec 2026, PRINCIPLES.md). Before Claude asks the owner a question or
// proposes a decision, it also runs the decision check (owner, 14 Dec 2026);
// a simple reply ("yes", "check it", "continue") gets only the every-reply line.
import { input, isMain } from './lib.mjs'

export const EVERY_REPLY =
  'In every reply (my-workflow): say honestly what would help you get the best result or decision, ' +
  'and give your own best recommendation, even if the owner disagrees; the owner may overrule it.'

export const CHECK =
  'Decision check (my-workflow): only when you are about to ask the owner a question or propose a decision, ' +
  'first (1) search the decision home named in CLAUDE.md and put "Already decided: <file:line>" or ' +
  '"Already decided: no (searched)" on it; search by meaning, not only by rule ID or exact words, ' +
  'and open every source the matching rules and answers cite; if found, follow it and say if it is still best; ' +
  'a small detail no answer names is your call: decide it and log it; ask only what no rule or answer settles; ' +
  'an answer marked "later, on the owner\'s yes" is decided (only its timing is open), so never ask it again as new; ' +
  're-run this check on a questionnaire page made earlier before you show it; ' +
  "(2) compare our current way, Matt Pocock's, pstack's and Anthropic's (say when one has no rule); " +
  '(3) give your pick and the case against it in one line; (4) end with how the owner can help (the every-reply line). ' +
  'Skip all of this for simple answers, facts and reports. ' +
  'During a build, decide freely inside the specs and the rules and continue: log each everyday decision as a "Doubt:" line in ' +
  '"Decisions to review" in the decision home; only a doubt that goes against a rule, or that the rules cannot settle, waits for the owner\'s approval.'

// A short reply with no question mark is a simple reply: yes, no, ok,
// continue, check it, merge it, go ahead.
export function isSimpleReply(prompt) {
  const text = String(prompt ?? '').trim()
  if (text === '') return true
  if (text.includes('?')) return false
  const words = text.split(/\s+/).length
  return words <= 4
}

export function decide(prompt) {
  return {
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: isSimpleReply(prompt)
        ? EVERY_REPLY
        : `${EVERY_REPLY} ${CHECK}`,
    },
  }
}

if (isMain(import.meta.url)) {
  const { prompt } = input()
  if (typeof prompt === 'string')
    process.stdout.write(JSON.stringify(decide(prompt)))
  process.exit(0)
}
