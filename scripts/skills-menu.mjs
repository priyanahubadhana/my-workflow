// Makes the work-skills menu of rule K01 from the skill folders, in its place in RULEBOOK.md
// (owner's answer to the final plan, question 10, 18 Dec 2026). The menu is every plugin
// skill that is not a flow skill (K01 part 1), a helper (K01 part 2) or an advice skill (the
// "Advice skills" line under the menu); each line is the first sentence of the skill's own
// description. The rule book keeps the menu in the same place with the same text; this
// script only writes it, so nobody keeps the list by hand.
// Run: node scripts/skills-menu.mjs          (write the menu into RULEBOOK.md)
//      node scripts/skills-menu.mjs --check  (exit 1 when the menu is out of date)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMain, lf } from './lib.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const START = '**The work-skills menu** ('
const END = '\n\n**Advice skills**'

/** The description of one SKILL.md (front matter), on one line. */
export function description(skillText) {
  const fm = lf(skillText).match(/^---\n([\s\S]*?)\n---/)
  if (!fm) return ''
  const m = fm[1].match(/^description:\s*(.*(?:\n[ \t]+.*)*)/m)
  if (!m) return ''
  return m[1]
    .replace(/\n[ \t]+/g, ' ')
    .trim()
    .replace(/^'([\s\S]*)'$/, (_, x) => x.replace(/''/g, "'"))
    .replace(/^"([\s\S]*)"$/, '$1')
    .replace(/^[>|]-?\s*/, '')
}

/** The first sentence of a description, ending with a full stop. A very short first
 * sentence ("Stop.") takes the next one with it. */
export function firstSentence(desc) {
  const re = /^(.+?[.!?])(?=\s|$)/
  let m = desc.match(re)
  let s = (m ? m[1] : desc).trim()
  if (m && s.length < 20) {
    const next = desc.slice(m[1].length).trim().match(re)
    if (next) s = `${s} ${next[1]}`
  }
  return /[.!?]$/.test(s) ? s : `${s}.`
}

/** The names in backticks of one K01 part, and of the "Advice skills" line. */
function namesOf(text) {
  return [...text.matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1])
}

/** Builds the menu block (the heading line and its lines) from the book and the skills. */
export function menu(book, skills) {
  const k01 = book.slice(book.indexOf('### [K01]'))
  const rule = k01.match(/\*\*Rule \(STE\):\*\*([^\n]+)/)?.[1] ?? ''
  const flow = namesOf(rule.match(/\(1\)([\s\S]*?)\(2\)/)?.[1] ?? '')
  const helpers = namesOf(rule.match(/\(2\)([\s\S]*?)\(3\)/)?.[1] ?? '')
  const advice = namesOf(k01.match(/\*\*Advice skills\*\*[^\n]*/)?.[0] ?? '')
  const skip = new Set([...flow, ...helpers, ...advice])
  const lines = Object.keys(skills)
    .filter((n) => !skip.has(n))
    .sort()
    .map((n) => `- \`/${n}\`: ${firstSentence(skills[n])}`)
  return (
    `${START}${lines.length} skills: every plugin skill that does a job when it is called and is not one of the 7 flow skills in (1) or one of the helpers in (2); each line is the first sentence of the skill's own description; made by \`scripts/skills-menu.mjs\` from the skill folders):\n\n` +
    lines.join('\n')
  )
}

/** Reads every skills/<name>/SKILL.md description. */
export function readSkills(root = ROOT) {
  const dir = join(root, 'skills')
  const out = {}
  for (const name of readdirSync(dir)) {
    const f = join(dir, name, 'SKILL.md')
    if (existsSync(f)) out[name] = description(readFileSync(f, 'utf8'))
  }
  return out
}

/** The book with its menu block replaced by a fresh one. */
export function update(book0, skills) {
  const book = lf(book0)
  const a = book.indexOf(START)
  const b = book.indexOf(END, a)
  if (a < 0 || b < 0) throw new Error('RULEBOOK.md has no work-skills menu')
  return book.slice(0, a) + menu(book, skills) + book.slice(b)
}

if (isMain(import.meta.url)) {
  const file = join(ROOT, 'RULEBOOK.md')
  const book = readFileSync(file, 'utf8')
  const next = update(book, readSkills())
  if (process.argv.includes('--check')) {
    if (next !== lf(book)) {
      console.error(
        'skills-menu: the work-skills menu in RULEBOOK.md is out of date. Run: node scripts/skills-menu.mjs',
      )
      process.exit(1)
    }
    console.log('skills-menu: the menu matches the skill folders.')
  } else {
    writeFileSync(file, next)
    console.log('skills-menu: menu written.')
  }
}
