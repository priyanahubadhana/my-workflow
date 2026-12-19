// Run: node --test scripts/*.test.mjs
// Rule A02: the check before a question page is shown to the owner (lesson G card format, 18 Dec 2026).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkPage, readPart, readWords } from './check-question-page.mjs'

const script = fileURLToPath(
  new URL('./check-question-page.mjs', import.meta.url),
)
const template = fileURLToPath(
  new URL('../skills/to-questionnaire/card-page.html', import.meta.url),
)
const sample = fileURLToPath(
  new URL(
    '../docs/tests/question-page-sample/sample-page.html',
    import.meta.url,
  ),
)

// Every fixture card is question 7.
const look = '<p class="step"><span class="dot">7</span>Question 7: look</p>'

const picture = ({ caption = 'The fix goes in one place.', legend } = {}) => `
${look}<figure class="pic">
<svg viewBox="0 0 100 50" role="img" aria-label="Two boxes"><path class="bx p1" d="M1,1 L9,9"/><path class="bx p2" d="M1,1 L9,9"/><text x="1" y="1">Today</text></svg>
<figcaption>${caption}</figcaption>
${legend ?? '<p class="legend"><span data-colour="p1">Blue: today.</span> <span data-colour="p2">Yellow: new.</span></p>'}
</figure>`

const wordList = (
  terms = [
    [
      'the decision file',
      'docs/DECISIONS.md, the one file where today’s decisions are written.',
    ],
  ],
  head = 'Question 7: the words first.',
) =>
  `<div class="ta" data-words><p><b>${head}</b></p><ul>${terms
    .map(([t, d]) => `<li><b>${t}</b>: ${d}</li>`)
    .join('')}</ul></div>`

const pta = ({
  problem = 'Claude looks in an empty file first.',
  today = 'It looks in three places.',
  after = 'It looks in the file that holds the answers.',
} = {}) =>
  `<p class="lab">Question 7: the problem, today and after</p><div class="ta">${
    problem === null
      ? ''
      : `<p data-problem-now><b>The problem:</b> ${problem}</p>`
  }${today === null ? '' : `<p data-today><b>Today:</b> ${today}</p>`}${
    after === null ? '' : `<p data-after><b>After:</b> ${after}</p>`
  }</div>`

const lose = (s) =>
  `<span class="lose" data-lose>What we would lose: ${s}</span>`

const options = (
  rows = [
    [
      'a',
      true,
      `Keep one list. <span class="mine">My pick</span> ${lose('one long file.')}`,
    ],
    ['b', false, `Two lists. ${lose('one place to search.')}`],
  ],
) =>
  `<fieldset class="opts"><legend class="vh">Question 7: your choice</legend>${rows
    .map(
      ([v, on, text], i) =>
        `<label class="opt" for="q7c${i}"><input type="radio" name="q7" id="q7c${i}" value="${v}"${on ? ' checked' : ''}><span>${text}</span></label>`,
    )
    .join('')}</fieldset>`

const way = (k, label, s) => `<li data-way="${k}"><b>${label}.</b> ${s}</li>`
const ways = ({
  open = '',
  ours = 'read RULEBOOK.md, rule F05: search the decision file first.',
  matt = 'read skills/grill-with-docs/SKILL.md: no rule on where answers live.',
  pstack = 'read skills/why/SKILL.md: it answers from commits.',
  anthropic = 'not read, because this is our own file layout.',
  best = 'one file, searched by meaning.',
  summary = 'Compare the ways: question 7',
} = {}) =>
  `<details class="ways" data-ways${open}><summary>${summary}</summary><ul>${[
    ['ours', 'Our way today', ours],
    ['matt', 'Matt', matt],
    ['pstack', 'pstack', pstack],
    ['anthropic', 'Anthropic', anthropic],
    ['best', 'Best for Claude', best],
  ]
    .filter(([, , s]) => s !== null)
    .map(([k, l, s]) => way(k, l, s))
    .join('')}</ul></details>`

const folds = ({
  purpose = 'Your answer decides where Claude looks first.',
  decided = 'Already decided: no (searched)',
  open = '',
  simple = 'Like a shelf: one shelf is easy to search.',
  exact = 'Keep the answers in one file.',
  compare = ways(),
  explainSummary = 'Explain this: question 7',
} = {}) => `
<details class="explain"${open}><summary>${explainSummary}</summary>
<p data-simple>${simple}</p><p data-exact>${exact}</p></details>${compare}
<details class="more"><summary>Question 7: details for Claude (you can skip this)</summary>
<p data-purpose>${purpose}</p><p data-decided>${decided}</p></details>`

function card({
  kind = '',
  ask = ' data-ask',
  id = 'q7',
  pic = picture(),
  words = wordList(),
  before = '',
  problems = pta(),
  question = '<h2 id="q7h">Question 7: Where should your answers live?</h2>',
  opts = options(),
  answer = '<label class="lab" for="q7a">Anything to add to question 7?</label><textarea id="q7a"></textarea>',
  fold = folds(),
  extra = '',
} = {}) {
  return `<section class="card" data-card id="${id}"${kind}${ask}>${extra}
${pic}${words}${before}${problems}${question}${opts}${answer}${fold}
</section>`
}

const page = (
  cards = [card()],
  help = 'How you can help: answer the card.',
  format = 'The format of this page: the approved question card (18 Dec).',
) =>
  `<!DOCTYPE html><html lang="en"><head><title>Q</title><style>.x{color:red}</style></head><body>
<main data-question-page><h1>Two questions</h1><p data-format>${format}</p>${cards.join('\n')}
<p data-help>${help}</p></main><script>const a = 'rule F05'</script></body></html>`

const problemsOf = (html) => checkPage(html).problems.join('\n')
const warningsOf = (html) => checkPage(html).warnings.join('\n')

const goBox = ({
  was = 'The archive stays closed.',
  where = 'Your answers 27 and 28, 17 Dec.',
  go = '<p><b>Only your go is open.</b></p>',
} = {}) =>
  `<p class="lab">Question 7: decided before</p><div class="before" data-decided-open><p><b>Already decided:</b> <span data-was>${was}</span></p><p><b>When and where:</b> <span data-where>${where}</span></p>${go}</div>`

const goOptions = (second = ['Not now.', 'Not now.']) =>
  options([
    [
      'Yes, do it.',
      true,
      `Yes, do it. <span class="mine">My pick</span> ${lose('one more line to keep.')}`,
    ],
    [second[0], false, `${second[1]} ${lose('the fix waits.')}`],
  ])

test('a good page passes', () => {
  assert.deepEqual(checkPage(page()).problems, [])
})

test('the sample page in docs/tests passes the check', () => {
  assert.deepEqual(checkPage(readFileSync(sample, 'utf8')).problems, [])
})

test('the picture must come first, before the question', () => {
  const c = card()
  const moved = c
    .replace(picture(), '')
    .replace('</fieldset>', `</fieldset>${picture()}`)
  assert.match(problemsOf(page([moved])), /picture/)
})

test('a card with no picture fails', () => {
  assert.match(problemsOf(page([card({ pic: '' })])), /no picture/)
})

test('each picture needs a caption under it', () => {
  assert.match(
    problemsOf(page([card({ pic: picture({ caption: '' }) })])),
    /caption/,
  )
})

test('two cards may repeat a picture: the check never fails a page for a repeat', () => {
  const second = card({ id: 'q8' })
    .replaceAll('Question 7', 'Question 8')
    .replaceAll('question 7', 'question 8')
    .replaceAll('q7', 'q8')
    .replace('dot">7<', 'dot">8<')
  assert.deepEqual(checkPage(page([card(), second])).problems, [])
})

test('the card order: picture, word list, problem, today, after, question, options, answer box, folds', () => {
  const late = card({ words: '', extra: '' }).replace(
    '</fieldset>',
    `</fieldset>${wordList()}`,
  )
  assert.match(problemsOf(page([late])), /card order/)
  const askFirst = card({
    problems: '',
    question:
      '<h2 id="q7h">Question 7: Where should your answers live?</h2>' + pta(),
  })
  assert.match(problemsOf(page([askFirst])), /card order/)
})

test('a card without its word list fails', () => {
  assert.match(problemsOf(page([card({ words: '' })])), /word list/)
})

test('a card without Problem, Today and After fails', () => {
  assert.match(
    problemsOf(page([card({ problems: pta({ problem: null }) })])),
    /The problem/,
  )
  assert.match(
    problemsOf(page([card({ problems: pta({ today: null }) })])),
    /Today/,
  )
  assert.match(
    problemsOf(page([card({ problems: pta({ after: null }) })])),
    /After/,
  )
})

test('the pick must be the first option and ticked', () => {
  const late = options([
    ['b', false, `Two lists. ${lose('x.')}`],
    [
      'a',
      true,
      `Keep one list. <span class="mine">My pick</span> ${lose('y.')}`,
    ],
  ])
  assert.match(problemsOf(page([card({ opts: late })])), /first option/)
  const unticked = options([
    [
      'a',
      false,
      `Keep one list. <span class="mine">My pick</span> ${lose('y.')}`,
    ],
    ['b', false, `Two lists. ${lose('x.')}`],
  ])
  assert.match(problemsOf(page([card({ opts: unticked })])), /ticked/)
})

test('a card has up to three options, never more', () => {
  const make = (n) =>
    options(
      Array.from({ length: n }, (_, i) => [
        `v${i}`,
        i === 0,
        `${i === 0 ? 'A <span class="mine">My pick</span>' : `O${i}`} ${lose('z.')}`,
      ]),
    )
  assert.deepEqual(checkPage(page([card({ opts: make(3) })])).problems, [])
  // test-guard-reason: owner changed the option count to up to three (answer of 18 Dec, 14:24)
  assert.match(problemsOf(page([card({ opts: make(4) })])), /up to three/)
  assert.match(problemsOf(page([card({ opts: make(1) })])), /up to three/)
})

test('each option says what we would lose, and the answer box is required', () => {
  const bare = options([
    [
      'a',
      true,
      `Keep one list. <span class="mine">My pick</span> ${lose('y.')}`,
    ],
    ['b', false, 'Two lists.'],
  ])
  assert.match(
    problemsOf(page([card({ opts: bare })])),
    /option 2 .*What we would lose/,
  )
  assert.match(problemsOf(page([card({ answer: '' })])), /answer box/)
})

test('one colour keeps one meaning on the whole page', () => {
  const other = picture({
    legend:
      '<p class="legend"><span data-colour="p1">Blue: new.</span> <span data-colour="p2">Yellow: new.</span></p>',
  })
  assert.match(
    problemsOf(page([card(), card({ pic: other })])),
    /colour p1 has two meanings/,
  )
})

test('every colour used in a picture is named in its legend', () => {
  const noLegend = picture({ legend: '' })
  assert.match(
    problemsOf(page([card({ pic: noLegend })])),
    /colour p1 .*legend/,
  )
})

test('"Explain this" is there, closed, with the simple story and the exact line', () => {
  assert.match(
    problemsOf(page([card({ fold: folds({ open: ' open' }) })])),
    /closed/,
  )
  assert.match(
    problemsOf(page([card({ fold: folds({ simple: '' }) })])),
    /simple story/,
  )
  assert.match(
    problemsOf(page([card({ fold: folds({ exact: '' }) })])),
    /exact line/,
  )
  assert.match(problemsOf(page([card({ fold: '' })])), /"Explain this" fold/)
})

test('"Compare the ways" is its own closed fold with five filled rows', () => {
  assert.match(
    problemsOf(page([card({ fold: folds({ compare: '' }) })])),
    /Compare the ways/,
  )
  assert.match(
    problemsOf(
      page([card({ fold: folds({ compare: ways({ open: ' open' }) }) })]),
    ),
    /Compare the ways.*closed/,
  )
  assert.match(
    problemsOf(
      page([card({ fold: folds({ compare: ways({ pstack: null }) }) })]),
    ),
    /pstack/,
  )
  assert.match(
    problemsOf(page([card({ fold: folds({ compare: ways({ best: '' }) }) })])),
    /Best for Claude/,
  )
})

test('each source in "Compare the ways" names what was read, or says why it was not read', () => {
  const unread = ways({ matt: 'No rule found.' })
  assert.match(
    problemsOf(page([card({ fold: folds({ compare: unread }) })])),
    /Matt.*what was read/,
  )
  const noRuleUnread = ways({
    anthropic: 'not read, because no time; no rule.',
  })
  assert.match(
    problemsOf(page([card({ fold: folds({ compare: noRuleUnread }) })])),
    /Anthropic.*"no rule"/,
  )
})

test('each card has a purpose and an "Already decided" line', () => {
  assert.match(
    problemsOf(page([card({ fold: folds({ purpose: '' }) })])),
    /purpose/,
  )
  assert.match(
    problemsOf(page([card({ fold: folds({ decided: 'Maybe' }) })])),
    /Already decided/,
  )
})

test('a go card has "decided before" and only "Yes, do it" and "Not now"', () => {
  const good = card({
    kind: ' data-kind="go"',
    before: goBox(),
    opts: goOptions(),
    fold: folds({ decided: 'Already decided: docs/DECISIONS.md, D-0018' }),
  })
  assert.deepEqual(checkPage(page([good])).problems, [])
  const reopen = card({
    kind: ' data-kind="go"',
    before: goBox(),
    opts: goOptions(['Change it', 'Decide again.']),
  })
  assert.match(problemsOf(page([reopen])), /go card/)
  const noWhere = card({
    kind: ' data-kind="go"',
    before: goBox({ where: '' }),
    opts: goOptions(),
  })
  assert.match(problemsOf(page([noWhere])), /where/)
  const noGo = card({
    kind: ' data-kind="go"',
    before: goBox({ go: '' }),
    opts: goOptions(),
  })
  assert.match(problemsOf(page([noGo])), /Only your go is open/)
})

test('a card that names a decision but offers a new choice fails', () => {
  const sneaky = card({ before: goBox() })
  assert.match(problemsOf(page([sneaky])), /names a decision/)
})

test('a "decided before" card asked again says what, where and the real problem', () => {
  const before = (was, where, problem) =>
    `<p class="lab">Question 7: decided before</p><div class="before" data-reopen><p><b>Decided before:</b> <span data-was>${was}</span></p><p><b>Where:</b> <span data-where>${where}</span></p><p><b>Why ask again:</b> <span data-problem>${problem}</span></p></div>`
  const good = card({
    kind: ' data-kind="reopen"',
    before: before(
      'The lock blocks reading the old file.',
      'Your answers list.',
      'It also blocks my own commands.',
    ),
    fold: folds({ decided: 'Already decided: docs/questions/answers.md:12' }),
  })
  assert.deepEqual(checkPage(page([good])).problems, [])
  const empty = card({
    kind: ' data-kind="reopen"',
    before: before('The lock.', 'Your answers list.', ''),
  })
  assert.match(problemsOf(page([empty])), /real problem/)
})

test('a setup card shows the skill’s own default next to the owner’s answer', () => {
  const side = (d, y) =>
    `<div class="ta side"><p data-default><b>The skill’s own default:</b> ${d}</p><p data-yours><b>Your answer (17 Dec):</b> ${y}</p></div>`
  const good = card({
    kind: ' data-kind="setup"',
    problems: side('Ask who it is for, open.', 'You, new to coding.'),
  })
  assert.deepEqual(checkPage(page([good])).problems, [])
  const alone = card({
    kind: ' data-kind="setup"',
    problems: side('', 'You, new to coding.'),
  })
  assert.match(problemsOf(page([alone])), /default/)
})

test('every block carries the question’s own number, never a fixed "1 Look, 2 Pick"', () => {
  // test-guard-reason: owner removed the word cap and fixed step marks (answers 66, 68, 18 Dec)
  const fixed = card().replace('dot">7<', 'dot">1<')
  assert.match(problemsOf(page([fixed])), /Question 7/)
  const plainH2 = card({
    question: '<h2 id="q7h">Where should your answers live?</h2>',
  })
  assert.match(problemsOf(page([plainH2])), /question .*Question 7/)
  const plainAnswer = card({
    answer:
      '<label class="lab" for="q7a">Anything to add?</label><textarea id="q7a"></textarea>',
  })
  assert.match(problemsOf(page([plainAnswer])), /answer box .*Question 7/)
  const plainExplain = card({
    fold: folds({ explainSummary: 'Explain this' }),
  })
  assert.match(problemsOf(page([plainExplain])), /Explain this.*Question 7/)
  const plainWords = card({ words: wordList(undefined, 'The words first.') })
  assert.match(problemsOf(page([plainWords])), /word list .*Question 7/)
})

test('the word list names only real things: a file, a skill, a rule-book or glossary term', () => {
  const real = wordList([
    ['skill', 'a file of written steps.'],
    ['docs/DECISIONS.md', 'the decision file.'],
    ['the build skill', 'the skill that builds tickets.'],
    ['the Change in progress box', 'the box on a feature page.'],
  ])
  assert.deepEqual(checkPage(page([card({ words: real })])).problems, [])
  const madeUp = wordList([['the helper-boss', 'the chief-of-staff skill.']])
  assert.match(
    problemsOf(page([card({ words: madeUp })])),
    /"the helper-boss" is not a real/,
  )
  const noFile = wordList([['docs/nothing-here.md', 'a file.']])
  assert.match(problemsOf(page([card({ words: noFile })])), /nothing-here/)
})

test('a sample card takes an answer, or says plainly that the copy button skips it', () => {
  assert.match(problemsOf(page([card({ ask: '' })])), /copy button/)
  const note = card({
    ask: '',
    extra:
      '<p class="who" data-sample>Shown only as an example; the copy button skips it.</p>',
  })
  assert.deepEqual(checkPage(page([note])).problems, [])
})

test('the page opens with a format line', () => {
  assert.match(problemsOf(page([card()], undefined, '')), /format line/)
})

test('the part the owner reads has no rule numbers or skill names', () => {
  const coded = card({
    question: '<h2 id="q7h">Question 7: Should rule F05 change?</h2>',
  })
  assert.match(problemsOf(page([coded])), /rule number or short name: "F05"/)
  const skill = card({
    question: '<h2 id="q7h">Question 7: Should /to-questionnaire change?</h2>',
  })
  assert.match(problemsOf(page([skill])), /skill name: "\/to-questionnaire"/)
  // Codes inside the folds are fine: the owner opens them only when he wants.
  const folded = card({
    fold: folds({ exact: 'Rule F05 changes in /to-questionnaire.' }),
  })
  assert.deepEqual(checkPage(page([folded])).problems, [])
})

test('no word limit: a long card passes and its word count is reported', () => {
  // test-guard-reason: owner removed the word cap and fixed step marks (answers 66, 68, 18 Dec)
  const long = card({
    problems: pta({ problem: 'word '.repeat(200) }),
  })
  const { cards, problems } = checkPage(page([long]))
  assert.deepEqual(problems, [])
  assert.ok(cards[0].words > 200, `counted ${cards[0].words}`)
})

test('the words to read leave out the folds, the drawing, styles and scripts', () => {
  const html = page()
  const { cards } = checkPage(html)
  const read = readWords(card())
  assert.equal(cards[0].words, read)
  const part = readPart(card())
  for (const hidden of ['Explain this', 'Like a shelf', 'your choice'])
    assert.ok(!part.includes(hidden), `"${hidden}" should not be counted`)
  assert.match(part, /Where should your answers live\?/)
})

test('a warning, not a failure, for a bare count and for "the original text" with no quote', () => {
  const bare = card({
    problems: pta({ problem: '6 of the 9 skills start by themselves.' }),
  })
  assert.deepEqual(checkPage(page([bare])).problems, [])
  assert.match(warningsOf(page([bare])), /count .*list/)
  const listed = card({
    problems: pta({
      problem: '2 of the 3 skills start by themselves: build, triage.',
    }),
  })
  assert.doesNotMatch(warningsOf(page([listed])), /count/)
  const old = card({
    problems: pta({ today: 'It uses the original text.' }),
  })
  assert.deepEqual(checkPage(page([old])).problems, [])
  assert.match(warningsOf(page([old])), /original text.*quote/)
  const quoted = card({
    problems: pta({ today: 'The original text says “scan both files”.' }),
  })
  assert.doesNotMatch(warningsOf(page([quoted])), /original/)
})

test('the page ends with a "How you can help" line', () => {
  assert.match(problemsOf(page([card()], '')), /How you can help/)
})

test('a page with no card fails, and a leftover {{placeholder}} fails', () => {
  assert.match(problemsOf(page([])), /no question card/)
  assert.match(
    problemsOf(page([card({ question: '<h2>{{QUESTION}}</h2>' })])),
    /placeholder/,
  )
})

test('the template in the skill is not a finished page', () => {
  const html = readFileSync(template, 'utf8')
  assert.match(checkPage(html).problems.join('\n'), /placeholder/)
})

test('the command line prints ok, the warnings or the problems, and exits 0 or 1', () => {
  const dir = mkdtempSync(join(tmpdir(), 'question-page-'))
  const good = join(dir, 'good.html')
  const warn = join(dir, 'warn.html')
  const bad = join(dir, 'bad.html')
  writeFileSync(good, page())
  writeFileSync(
    warn,
    page([card({ problems: pta({ today: 'It uses the old text.' }) })]),
  )
  writeFileSync(bad, page([card({ pic: '' })]))
  const ok = spawnSync(process.execPath, [script, good], { encoding: 'utf8' })
  assert.equal(ok.status, 0, ok.stderr)
  assert.match(ok.stdout, /ok, 1 card/)
  assert.match(ok.stdout, /q7 \d+/)
  const w = spawnSync(process.execPath, [script, warn], { encoding: 'utf8' })
  assert.equal(w.status, 0, w.stderr)
  assert.match(w.stdout, /warning/)
  const no = spawnSync(process.execPath, [script, bad], { encoding: 'utf8' })
  assert.equal(no.status, 1)
  assert.match(no.stderr, /no picture/)
})

// Real run of 19 Dec 2026: the rule book writes `"done" examples` with quote marks. The check
// took the marks out of the word-list term but not out of the book, so the book's own term
// was refused.
test('a term that the rule book writes with quote marks is a real term', async () => {
  const { realTerm } = await import('./check-question-page.mjs')
  const book = 'the owner gives "done" examples and "must never happen" lines'
  assert.equal(realTerm('"Done" example', '/nowhere', book), true)
  assert.equal(realTerm('“Must never happen” line', '/nowhere', book), true)
  assert.equal(realTerm('"Half done" example', '/nowhere', book), false)
})

// Real run of 19 Dec 2026 (the word count tool): "Node.js" ends like a file ending, so the
// check took it for a file path, found no such file, and never looked in the project's books.
test('a name that only ends like a file ending is looked up as a term', async () => {
  const { realTerm } = await import('./check-question-page.mjs')
  const book =
    'tool picks: node.js runs the tool; the answers live in docs/decisions.md'
  assert.equal(realTerm('Node.js', '/nowhere', book), true)
  // A name that no book holds is still refused, and so is a path that does not exist.
  assert.equal(realTerm('Deno.js', '/nowhere', book), false)
  assert.equal(realTerm('docs/missing.md', '/nowhere', book), false)
})
