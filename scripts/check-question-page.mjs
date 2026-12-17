// Rule A02: the check before a question page is shown to the owner.
// Run: node <my-workflow>/scripts/check-question-page.mjs <page.html>
// It reads a page made from skills/to-questionnaire/card-page.html and fails when a card breaks
// the card order of rule A02 or the picture rules of PRINCIPLES.md: the picture first, a caption
// under each picture, one meaning per colour, 2 to 4 options with Claude's pick first and ticked,
// the one downside of the pick, an answer box, the closed "Explain this" fold, no rule numbers or
// skill names in the part the owner reads, and a word count. It also checks the owner's own lines
// (17 Dec 2026): every card has a purpose and an "Already decided" line, and a card that asks a
// decided question again says what was decided, where, and the real problem.
// Exit 0 when all is well, 1 with one line per problem.
import { readFileSync } from 'node:fs'
import { isMain, lf } from './lib.mjs'

// The approved sample card has about 130 words to read; 150 leaves a little room.
export const WORD_LIMIT = 150

const strip = (html, tag) =>
  html.replace(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, 'gi'), ' ')

const ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  ldquo: '“',
  rdquo: '”',
  mdash: '—',
  ndash: '–',
}

function text(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#\d+|\w+);/g, (m, e) =>
      e[0] === '#'
        ? String.fromCharCode(Number(e.slice(1)))
        : (ENTITIES[e] ?? m),
    )
    .replace(/\s+/g, ' ')
    .trim()
}

// The inner text of the first element that carries the given attribute, or null.
function attrText(html, attr) {
  const m = html.match(
    new RegExp(`<(\\w+)\\b[^>]*\\b${attr}\\b[^>]*>([\\s\\S]*?)</\\1>`, 'i'),
  )
  return m ? text(m[2]) : null
}

// What the owner reads before opening a fold: no folds, no drawing, no styles or scripts,
// no text hidden for screen readers only (class "vh").
export function readPart(cardHtml) {
  let h = cardHtml
  for (const tag of ['details', 'svg', 'style', 'script']) h = strip(h, tag)
  h = h.replace(
    /<(\w+)\b[^>]*class="[^"]*\bvh\b[^"]*"[^>]*>[\s\S]*?<\/\1>/gi,
    ' ',
  )
  return text(h)
}

export const readWords = (cardHtml) =>
  readPart(cardHtml)
    .split(' ')
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length

const CODE = /\b(?:[A-Z]\d{2}|D-\d{4})\b/g
const SKILL = /(?<![\w.:/])\/[a-z][a-z0-9-]*(?::[a-z0-9-]+)?\b/g

function checkCard(attrs, body, n, colours, problems) {
  const id = (attrs.match(/\bid="([^"]+)"/) || [])[1] || `card ${n}`
  const say = (p) => problems.push(`${id}: ${p}`)

  // The sample card's path, in every card: 1 Look, 2 Pick (3 Send is once, at the end of the page).
  const dots = [...body.matchAll(/class="dot"[^>]*>\s*(\d+)\s*</g)].map(
    (m) => m[1],
  )
  if (dots.join(',') !== '1,2')
    say(
      `the steps in a card are "1 Look, 2 Pick"; this card has ${dots.join(', ') || 'none'}`,
    )

  // (1) The picture first, with a caption under it.
  const figures = [...body.matchAll(/<figure\b[\s\S]*?<\/figure>/gi)]
  const q = body.search(/<h2\b/i)
  if (!figures.length) say('no picture; a card starts with one picture')
  else if (q !== -1 && figures[0].index > q)
    say('the picture must come first, before the question (picture first)')
  if (q === -1) say('no question heading (<h2>)')
  for (const f of figures) {
    const fig = f[0]
    const cap = fig.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)
    const drawn = Math.max(fig.search(/<\/svg>/i), fig.search(/<img\b/i))
    if (!cap || !text(cap[1]))
      say('a picture has no caption; put one line under it')
    else if (drawn !== -1 && fig.indexOf(cap[0]) < drawn)
      say('the caption must come under the picture')
    // One meaning per colour: each fill used in the drawing is named once in the legend.
    const used = new Set(
      [...fig.matchAll(/class="[^"]*?\b(p\d+)\b[^"]*"/g)].map((m) => m[1]),
    )
    const named = new Map()
    for (const m of fig.matchAll(
      /<span\b[^>]*data-colour="([\w-]+)"[^>]*>([\s\S]*?)<\/span>/gi,
    ))
      named.set(m[1], text(m[2]))
    if (used.size > 1)
      for (const c of used)
        if (!named.has(c))
          say(`colour ${c} is used in the picture but not named in its legend`)
    for (const [c, meaning] of named) {
      const key = meaning.toLowerCase().replace(/[.\s]+$/, '')
      if (colours.has(c) && colours.get(c).key !== key)
        say(
          `colour ${c} has two meanings on this page: "${colours.get(c).meaning}" and "${meaning}"`,
        )
      else colours.set(c, { key, meaning })
    }
  }

  // (2) to (4) 2 to 4 options, Claude's pick first and ticked, its downside, an answer box.
  const radios = [...body.matchAll(/<input\b[^>]*type="radio"[^>]*>/gi)].map(
    (m) => m[0],
  )
  if (radios.length < 2 || radios.length > 4)
    say(`a card has 2 to 4 options; this one has ${radios.length}`)
  const ticked = radios.filter((r) => /\schecked\b/.test(r))
  if (radios.length && !/\schecked\b/.test(radios[0]))
    say("Claude's pick must be the first option, and ticked")
  if (ticked.length > 1) say('only one option may be ticked')
  const labels = [...body.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)]
    .map((m) => m[1])
    .filter((l) => /type="radio"/i.test(l))
  const pickAt = labels.findIndex((l) => /class="mine"/.test(l))
  if (labels.length && pickAt !== 0)
    say('the first option must carry the "My pick" tag')
  if (
    !attrText(body, 'data-downside')
      ?.replace(/one downside of my pick:/i, '')
      .trim()
  )
    say("the one downside of Claude's pick is missing")
  if (!/<textarea\b/i.test(body))
    say('no answer box; the owner types or speaks the answer there')

  // The "Explain this" fold: closed, with the simple story and the exact line.
  const explain = [
    ...body.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gi),
  ].find((m) =>
    /<summary\b[^>]*>[\s\S]*?Explain this[\s\S]*?<\/summary>/i.test(m[2]),
  )
  if (!explain) say('no "Explain this" fold')
  else {
    if (/\bopen\b/i.test(explain[1]))
      say('the "Explain this" fold must be closed by default')
    if (!attrText(explain[2], 'data-simple'))
      say(
        'the "Explain this" fold has no simple story (first-grader explanation)',
      )
    if (!attrText(explain[2], 'data-exact'))
      say('the "Explain this" fold has no exact line')
  }

  // The owner's own lines: a purpose, the decision check, and the real problem for a repeat.
  if (!attrText(body, 'data-purpose'))
    say('no purpose line: say what the answer unlocks')
  if (!/^Already decided: \S/.test(attrText(body, 'data-decided') ?? ''))
    say(
      'no "Already decided: <file:line>" or "Already decided: no (searched)" line',
    )
  if (/\bdata-kind="reopen"/.test(attrs)) {
    if (!attrText(body, 'data-was'))
      say('a "decided before" card must say what was decided')
    if (!attrText(body, 'data-where'))
      say('a "decided before" card must say where it was decided')
    if (!attrText(body, 'data-problem'))
      say(
        'a "decided before" card must name the real problem behind asking again',
      )
  }

  // Plain words in the part the owner reads, and the word count.
  const read = readPart(body)
  for (const m of new Set(read.match(CODE) || []))
    say(`rule number or short name: "${m}" in the part the owner reads`)
  for (const m of new Set(read.match(SKILL) || []))
    say(`skill name: "${m}" in the part the owner reads`)
  const words = readWords(body)
  if (words > WORD_LIMIT)
    say(`${words} words to read; keep a card under ${WORD_LIMIT}`)
  return { id, words }
}

export function checkPage(source) {
  const html = lf(source).replace(/<!--[\s\S]*?-->/g, ' ')
  const problems = []
  for (const m of new Set(html.match(/\{\{[^}]*\}\}/g) || []))
    problems.push(`page: leftover placeholder ${m}`)
  const colours = new Map()
  const cards = [
    ...html.matchAll(
      /<section\b([^>]*\bdata-card\b[^>]*)>([\s\S]*?)<\/section>/gi,
    ),
  ].map((m, i) => checkCard(m[1], m[2], i + 1, colours, problems))
  if (!cards.length)
    problems.push('page: no question card (<section data-card>)')
  if (!attrText(html, 'data-help'))
    problems.push('page: no "How you can help" line at the end (data-help)')
  return { cards, problems }
}

if (isMain(import.meta.url)) {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: node check-question-page.mjs <page.html>')
    process.exit(2)
  }
  const { cards, problems } = checkPage(readFileSync(file, 'utf8'))
  if (problems.length) {
    console.error(
      `check-question-page: ${problems.length} problem(s) in ${file} (rule A02):`,
    )
    for (const p of problems) console.error(`- ${p}`)
    process.exit(1)
  }
  const words = cards.map((c) => `${c.id} ${c.words}`).join(', ')
  console.log(
    `check-question-page: ok, ${cards.length} card(s); words to read: ${words}`,
  )
}
