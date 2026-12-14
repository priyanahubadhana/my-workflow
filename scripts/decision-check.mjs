// UserPromptSubmit hook: before Claude asks the owner a question or proposes
// a decision, it runs the decision check (owner, 14 Dec 2026).
// A simple reply ("yes", "check it", "continue") gets nothing added, so the
// full check never runs for it. Every other message gets one short reminder.
import { input } from './lib.mjs'

export const CHECK =
  'Decision check (my-workflow): only when you are about to ask the owner a question or propose a decision, ' +
  'first (1) search the decision home named in CLAUDE.md and put "Already decided: <file:line>" or ' +
  '"Already decided: no (searched)" on it; if found, follow it and say if it is still best; ' +
  'an answer marked "later, on the owner\'s yes" is decided (only its timing is open), so never ask it again as new; ' +
  're-run this check on a questionnaire page made earlier before you show it; ' +
  "(2) compare our current way, Matt Pocock's, pstack's and Anthropic's (say when one has no rule); " +
  '(3) give your pick and the case against it in one line; (4) end with how the owner can help. ' +
  'Skip all of this for simple answers, facts and reports. ' +
  'During a build, never stop for this: follow the current decision, add a "Doubt:" line to ' +
  '"Decisions to review" in the decision home, and continue.'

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
  if (isSimpleReply(prompt)) return null
  return {
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: CHECK,
    },
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = decide(input().prompt)
  if (out) process.stdout.write(JSON.stringify(out))
  process.exit(0)
}
