// Rule A02: the check before a question page is shown to the owner.
// Run: node <my-workflow>/scripts/check-question-page.mjs <page.html>
// It reads a page made from skills/to-questionnaire/card-page.html and fails when a card breaks
// the card format of lesson G (owner, 18 Dec 2026) or the picture rules of PRINCIPLES.md:
// - the card order: picture (with a caption, one meaning per colour), word list, "decided before"
//   box (go and reopen cards only), the problem, today, after, the question, up to three options
//   (Claude's pick first and ticked, each with a "What we would lose" line), the answer box,
//   "Explain this" (closed), "Compare the ways" (closed, five filled rows), details for Claude;
// - the question's own number on every block (no fixed "1 Look, 2 Pick");
// - a go card offers only "Yes, do it" and "Not now"; a card that names a decision is a go card
//   (or a reopen card that names the real problem); a setup card shows the skill's own default
//   next to the owner's answer;
// - the word-list terms are real (a file, a skill folder, a rule-book or glossary term);
// - each card takes an answer (data-ask) or says that the copy button skips it;
// - a format line at the top and a "How you can help" line at the end of the page.
// It never fails a page for its length (it reports the words to read) or for a repeated picture.
// It warns, but does not fail, on a bare count with no list and on "the original text" with no quote.
// Exit 0 when all is well (warnings printed), 1 with one line per problem.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMain, lf } from './lib.mjs'

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), '..')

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

// The first element that carries the given attribute: { index, attrs, inner } or null.
function element(html, attr) {
  const m = html.match(
    new RegExp(`<(\\w+)\\b([^>]*\\b${attr}\\b[^>]*)>([\\s\\S]*?)</\\1>`, 'i'),
  )
  return m ? { index: m.index, attrs: m[2], inner: m[3] } : null
}

// The inner text of the first element that carries the given attribute, or null.
function attrText(html, attr) {
  const e = element(html, attr)
  return e ? text(e.inner) : null
}

// The same, without its bold label ("<b>Today:</b> ..."): empty when only the label is there.
function valueText(html, attr) {
  const e = element(html, attr)
  return e ? text(e.inner.replace(/^\s*<b\b[^>]*>[\s\S]*?<\/b>/i, '')) : ''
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

// Where a word-list term may come from: the plugin's rule book, principles and README, and the
// project's own glossary, CLAUDE.md and README (rule A02 and lesson G point 16: no made-up names).
function termBook(root) {
  const files = [
    join(PLUGIN, 'RULEBOOK.md'),
    join(PLUGIN, 'PRINCIPLES.md'),
    join(PLUGIN, 'README.md'),
    join(root, 'GLOSSARY.md'),
    join(root, 'docs', 'GLOSSARY.md'),
    join(root, 'CLAUDE.md'),
    join(root, 'README.md'),
  ]
  return [...new Set(files)]
    .filter((f) => existsSync(f))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')
    .toLowerCase()
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function realTerm(term, root = process.cwd(), book = termBook(root)) {
  const t = term
    .replace(/[`"“”‘’]/g, '')
    .replace(/[:.]+$/, '')
    .trim()
  if (!t) return false
  // A path in the project or in the plugin. A term with a slash is always a path. A term that
  // only ends like a file ending ("Node.js") may be a name: when no such file exists, look
  // for it in the books below, as for any other term.
  const slash = /[/\\]/.test(t)
  if (slash || /\.\w{1,5}$/.test(t)) {
    if ([root, PLUGIN].some((b) => existsSync(join(b, t)))) return true
    if (slash) return false
  }
  // A skill folder: "build", "/build", "/my-workflow:build", "the build skill".
  const skill = t
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/\s+skill$/, '')
    .replace(/^\/(?:my-workflow:)?/, '')
  if (
    /^[a-z0-9-]+$/.test(skill) &&
    [PLUGIN, root].some(
      (b) =>
        existsSync(join(b, 'skills', skill, 'SKILL.md')) ||
        existsSync(join(b, '.claude', 'skills', skill, 'SKILL.md')),
    )
  )
    return true
  // A term written in the rule book, the principles or the glossary (a rule ID counts too).
  const phrase = t
    .toLowerCase()
    .replace(/^(?:the|a|an)\s+/, '')
    .replace(/\s+/g, ' ')
  const forms = new Set([phrase, phrase.replace(/s$/, ''), `${phrase}s`])
  // The quote marks go out of the book as they went out of the term: the rule book writes
  // `"done" examples`, and the term `"Done" example` names the same thing.
  const plain = String(book).replace(/[`"“”‘’]/g, '')
  return [...forms].some(
    (f) =>
      f.length > 1 &&
      new RegExp(`(?<![\\w-])${escape(f)}(?![\\w-])`).test(plain),
  )
}

// A count with no list near it: "6 of the 9 skills" or "seven open lines" with no colon or list.
const NUM =
  '(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|twenty)'
const COUNT = new RegExp(
  `\\b${NUM}\\s+of\\s+the\\s+${NUM}\\b|\\b${NUM}\\s+(?:[a-z-]+\\s+)?(?:skills|rules|files|items|lines|cards|tests|answers|steps|pages|checks|folders|options|tickets|decisions|points|parts|doubts)\\b`,
  'i',
)
const OLD_TEXT =
  /\b(?:the\s+)?(?:original|old)\s+(?:text|wording|line|lines|advice)\b/i

function warnText(cardHtml, say) {
  const h = strip(strip(cardHtml, 'svg'), 'script')
  const blocks = [
    ...h.matchAll(/<(p|li|h2|span)\b[^>]*>([\s\S]*?)<\/\1>(\s*<[uo]l\b)?/gi),
  ]
  const seen = new Set()
  for (const [, , inner, list] of blocks) {
    const s = text(inner)
    if (!s || seen.has(s)) continue
    seen.add(s)
    const c = s.match(COUNT)
    if (c && !list) {
      const after = s.slice(c.index + c[0].length)
      if (!/[:(][^.]*,/.test(after) && !/[:(][^.]*\band\b/.test(after))
        say(`a count with no list: "${c[0]}"; name the things it counts`)
    }
    const o = s.match(OLD_TEXT)
    if (o && !/[“”"‘]|<q\b|<blockquote\b/i.test(inner))
      say(`"${o[0].trim()}" with no quote; quote it or say it in one line`)
  }
}

const ORDER = [
  ['the picture', (b) => b.search(/<figure\b/i)],
  ['the word list', (b) => element(b, 'data-words')?.index ?? -1],
  [
    'the "decided before" box',
    (b) =>
      (element(b, 'data-decided-open') ?? element(b, 'data-reopen'))?.index ??
      -1,
  ],
  ['The problem', (b) => element(b, 'data-problem-now')?.index ?? -1],
  ['Today', (b) => element(b, 'data-today')?.index ?? -1],
  ['After', (b) => element(b, 'data-after')?.index ?? -1],
  ['the question', (b) => b.search(/<h2\b/i)],
  ['the options', (b) => b.search(/<input\b[^>]*type="radio"/i)],
  ['the answer box', (b) => b.search(/<textarea\b/i)],
  ['"Explain this"', (b) => foldIndex(b, /Explain this/i)],
  ['"Compare the ways"', (b) => foldIndex(b, /Compare the ways/i)],
]

function folds(body) {
  return [...body.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/gi)].map(
    (m) => ({
      index: m.index,
      attrs: m[1],
      inner: m[2],
      summary: text(
        (m[2].match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i) || [])[1],
      ),
    }),
  )
}

function foldIndex(body, re) {
  const f = folds(body).find((d) => re.test(d.summary))
  return f ? f.index : -1
}

const WAYS = [
  ['ours', 'Our way today'],
  ['matt', 'Matt'],
  ['pstack', 'pstack'],
  ['anthropic', 'Anthropic'],
  ['best', 'Best for Claude'],
]

function checkCard(attrs, body, n, ctx) {
  const id = (attrs.match(/\bid="([^"]+)"/) || [])[1] || `card ${n}`
  const say = (p) => ctx.problems.push(`${id}: ${p}`)
  const warn = (p) => ctx.warnings.push(`${id}: ${p}`)
  const kind = (attrs.match(/\bdata-kind="([\w-]+)"/) || [])[1] || 'choice'
  const num = (id.match(/(\d+)/) || [])[1] || String(n)
  const qn = new RegExp(`\\bquestion\\s+${num}\\b`, 'i')
  const mark = `"Question ${num}"`

  // The answer flow: a card is copied by the button (data-ask), or it says the button skips it.
  if (
    !/\bdata-ask\b/.test(attrs) &&
    !/skips?\b/i.test(attrText(body, 'data-sample') ?? '')
  )
    say(
      'a card without data-ask must say plainly that the copy button skips it (data-sample)',
    )

  // The card order (lesson G, point 2).
  let last = { name: '', at: -1 }
  for (const [name, find] of ORDER) {
    const at = find(body)
    if (at === -1) continue
    if (at < last.at) say(`card order: ${last.name} must come after ${name}`)
    else last = { name, at }
  }

  // The question's own number on every block (lesson G, point 4).
  const dots = [...body.matchAll(/class="dot"[^>]*>\s*([^<\s]+)\s*</g)].map(
    (m) => m[1],
  )
  for (const d of new Set(dots))
    if (d !== num) say(`a step mark says "${d}"; every block carries ${mark}`)
  for (const m of body.matchAll(
    /<p\b[^>]*class="(?:step|lab)"[^>]*>([\s\S]*?)<\/p>/gi,
  ))
    if (!qn.test(text(m[1])))
      say(`the label "${text(m[1])}" does not carry ${mark}`)

  // (1) The picture, with a caption under it and a numbered step mark before it.
  const figures = [...body.matchAll(/<figure\b[\s\S]*?<\/figure>/gi)]
  if (!figures.length) say('no picture; a card starts with one picture')
  else {
    const before = body.slice(0, figures[0].index)
    const step = [
      ...before.matchAll(/<p\b[^>]*class="step"[^>]*>([\s\S]*?)<\/p>/gi),
    ].pop()
    if (!step || !qn.test(text(step[1])))
      say(`the picture has no step mark that carries ${mark}`)
  }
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
      if (ctx.colours.has(c) && ctx.colours.get(c).key !== key)
        say(
          `colour ${c} has two meanings on this page: "${ctx.colours.get(c).meaning}" and "${meaning}"`,
        )
      else ctx.colours.set(c, { key, meaning })
    }
  }

  // (2) The word list: numbered, and every term is a real thing (lesson G, points 9 and 16).
  const words = element(body, 'data-words')
  if (!words)
    say(
      'no word list (data-words): explain the project words, right under the picture',
    )
  else {
    if (!qn.test(text(words.inner))) say(`the word list does not carry ${mark}`)
    for (const m of words.inner.matchAll(
      /<li\b[^>]*>\s*<b\b[^>]*>([\s\S]*?)<\/b>/gi,
    )) {
      const term = text(m[1])
      if (!realTerm(term, ctx.root, ctx.book))
        say(
          `the word-list term "${term}" is not a real file, skill folder, rule-book or glossary term; call the thing by its real name`,
        )
    }
  }

  // (3) The "decided before" box: only on a go card or a reopen card.
  const box = element(body, 'data-decided-open') ?? element(body, 'data-reopen')
  if (box && kind !== 'go' && kind !== 'reopen')
    say(
      'the card names a decision ("decided before") but offers a new choice; make it a go card (data-kind="go")',
    )
  if (kind === 'go' || kind === 'reopen') {
    if (!box) say(`a ${kind} card needs the "decided before" box`)
    if (!attrText(body, 'data-was'))
      say(`a ${kind} card must say what was decided`)
    if (!attrText(body, 'data-where'))
      say(`a ${kind} card must say when and where it was decided`)
  }
  if (kind === 'go' && box && !/Only your go is open/i.test(text(box.inner)))
    say('a go card says "Only your go is open"')
  if (kind === 'reopen' && !attrText(body, 'data-problem'))
    say(
      'a "decided before" card must name the real problem behind asking again',
    )

  // (4) The problem, today and after (a setup card shows the default and the answer instead).
  if (kind === 'setup') {
    if (!valueText(body, 'data-default'))
      say("a setup card shows the skill's own default (data-default)")
    if (!valueText(body, 'data-yours'))
      say("a setup card shows the owner's answer (data-yours)")
  } else
    for (const [attr, name] of [
      ['data-problem-now', 'The problem'],
      ['data-today', 'Today'],
      ['data-after', 'After'],
    ])
      if (!valueText(body, attr))
        say(
          `no "${name}" line (${attr}); a card shows the problem, today and after`,
        )

  // (5) The question, numbered.
  const h2 = body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i)
  if (!h2) say('no question heading (<h2>)')
  else if (!new RegExp(`^question\\s+${num}\\b`, 'i').test(text(h2[1])))
    say(`the question does not start with ${mark}`)

  // (6) Up to three options, Claude's pick first and ticked, each with what we would lose.
  const labels = [...body.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)]
    .map((m) => m[1])
    .filter((l) => /type="radio"/i.test(l))
  const radios = labels.map((l) => l.match(/<input\b[^>]*>/i)[0])
  if (radios.length < 2 || radios.length > 3)
    say(
      `a card has up to three options (at least two); this one has ${radios.length}`,
    )
  if (radios.length && !/\schecked\b/.test(radios[0]))
    say("Claude's pick must be the first option, and ticked")
  if (radios.filter((r) => /\schecked\b/.test(r)).length > 1)
    say('only one option may be ticked')
  const pickAt = labels.findIndex((l) => /class="mine"/.test(l))
  if (labels.length && pickAt !== 0)
    say('the first option must carry the "My pick" tag')
  labels.forEach((l, i) => {
    if (
      !attrText(l, 'data-lose')
        ?.replace(/^what we would lose:/i, '')
        .trim()
    )
      say(`option ${i + 1} has no "What we would lose" line (data-lose)`)
  })
  if (kind === 'go') {
    const values = radios.map(
      (r) => (r.match(/value="([^"]*)"/) || [])[1] ?? '',
    )
    if (
      values.length !== 2 ||
      !/^Yes, do it/i.test(values[0]) ||
      !/^Not now/i.test(values[1])
    )
      say(
        'a go card offers only "Yes, do it" and "Not now"; it never reopens the decision',
      )
  }

  // (7) The answer box, numbered.
  const area = body.match(/<textarea\b[^>]*\bid="([^"]+)"/i)
  if (!/<textarea\b/i.test(body))
    say('no answer box; the owner types or speaks the answer there')
  else {
    const lab = area
      ? body.match(
          new RegExp(
            `<label\\b[^>]*for="${escape(area[1])}"[^>]*>([\\s\\S]*?)</label>`,
            'i',
          ),
        )
      : null
    if (!lab || !qn.test(text(lab[1])))
      say(`the answer box label does not carry ${mark}`)
  }

  // (8) "Explain this": closed, with the simple story and the exact line.
  const all = folds(body)
  const explain = all.find((d) => /Explain this/i.test(d.summary))
  if (!explain) say('no "Explain this" fold')
  else {
    if (/\bopen\b/i.test(explain.attrs))
      say('the "Explain this" fold must be closed by default')
    if (!qn.test(explain.summary))
      say(`the "Explain this" fold does not carry ${mark}`)
    if (!attrText(explain.inner, 'data-simple'))
      say(
        'the "Explain this" fold has no simple story (simple words, one everyday comparison, then the real thing)',
      )
    if (!attrText(explain.inner, 'data-exact'))
      say('the "Explain this" fold has no exact line')
  }

  // (9) "Compare the ways": its own closed fold, five filled rows, each source read or "not read, because".
  const ways = all.find((d) => /Compare the ways/i.test(d.summary))
  if (!ways) say('no "Compare the ways" fold')
  else {
    if (/\bopen\b/i.test(ways.attrs))
      say('the "Compare the ways" fold must be closed by default')
    if (!qn.test(ways.summary))
      say(`the "Compare the ways" fold does not carry ${mark}`)
    for (const [key, name] of WAYS) {
      const row = ways.inner.match(
        new RegExp(`<li\\b[^>]*data-way="${key}"[^>]*>([\\s\\S]*?)</li>`, 'i'),
      )
      const said = row
        ? text(row[1].replace(/<b\b[^>]*>[\s\S]*?<\/b>/i, ''))
        : ''
      if (!said) {
        say(`"Compare the ways" has no "${name}" row (data-way="${key}")`)
        continue
      }
      if (key === 'best') continue
      if (!/\bread\b/i.test(said))
        say(
          `"Compare the ways", ${name}: name what was read, or say "not read, because ..."`,
        )
      else if (/\bnot read\b/i.test(said) && /\bno rule\b/i.test(said))
        say(
          `"Compare the ways", ${name}: write "no rule" only for a source that was read`,
        )
    }
  }

  // The owner's own lines: a purpose and the decision check.
  if (!attrText(body, 'data-purpose'))
    say('no purpose line: say what the answer unlocks')
  if (!/^Already decided: \S/.test(attrText(body, 'data-decided') ?? ''))
    say(
      'no "Already decided: <file:line>" or "Already decided: no (searched)" line',
    )

  // Plain words in the part the owner reads; the word count is only reported.
  const read = readPart(body)
  for (const m of new Set(read.match(CODE) || []))
    say(`rule number or short name: "${m}" in the part the owner reads`)
  for (const m of new Set(read.match(SKILL) || []))
    say(`skill name: "${m}" in the part the owner reads`)
  warnText(body, warn)
  return { id, words: readWords(body) }
}

export function checkPage(source, { root = process.cwd() } = {}) {
  // Prettier may break a closing tag over two lines ("</label\n  >"): join it first.
  const html = lf(source)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(\w+)\s+>/g, '</$1>')
  const ctx = {
    problems: [],
    warnings: [],
    colours: new Map(),
    root,
    book: termBook(root),
  }
  for (const m of new Set(html.match(/\{\{[^}]*\}\}/g) || []))
    ctx.problems.push(`page: leftover placeholder ${m}`)
  if (!attrText(html, 'data-format'))
    ctx.problems.push(
      'page: no format line at the top (data-format): name the approved card format',
    )
  const cards = [
    ...html.matchAll(
      /<section\b([^>]*\bdata-card\b[^>]*)>([\s\S]*?)<\/section>/gi,
    ),
  ].map((m, i) => checkCard(m[1], m[2], i + 1, ctx))
  if (!cards.length)
    ctx.problems.push('page: no question card (<section data-card>)')
  if (!attrText(html, 'data-help'))
    ctx.problems.push('page: no "How you can help" line at the end (data-help)')
  return { cards, problems: ctx.problems, warnings: ctx.warnings }
}

// The project a page belongs to: the nearest folder above it with a .git, else the current folder.
function projectOf(file) {
  let d = resolve(dirname(file))
  for (;;) {
    if (existsSync(join(d, '.git'))) return d
    const up = dirname(d)
    if (up === d) return process.cwd()
    d = up
  }
}

if (isMain(import.meta.url)) {
  const file = process.argv[2]
  if (!file) {
    console.error('usage: node check-question-page.mjs <page.html>')
    process.exit(2)
  }
  const { cards, problems, warnings } = checkPage(readFileSync(file, 'utf8'), {
    root: projectOf(file),
  })
  if (problems.length) {
    console.error(
      `check-question-page: ${problems.length} problem(s) in ${file} (rule A02):`,
    )
    for (const p of problems) console.error(`- ${p}`)
    for (const w of warnings) console.error(`- warning: ${w}`)
    process.exit(1)
  }
  const words = cards.map((c) => `${c.id} ${c.words}`).join(', ')
  console.log(
    `check-question-page: ok, ${cards.length} card(s); words to read (no limit): ${words}`,
  )
  for (const w of warnings) console.log(`- warning: ${w}`)
}
