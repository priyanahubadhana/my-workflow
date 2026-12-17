// Run: node --test scripts/*.test.mjs
// Rule A02: the check before a question page is shown to the owner.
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

const picture = ({ caption = 'The fix goes in one place.', legend } = {}) => `
<figure class="pic">
<svg viewBox="0 0 100 50" role="img" aria-label="Two boxes"><path class="bx p1" d="M1,1 L9,9"/><path class="bx p2" d="M1,1 L9,9"/><text x="1" y="1">Today</text></svg>
<figcaption>${caption}</figcaption>
${legend ?? '<p class="legend"><span data-colour="p1">Blue: today.</span> <span data-colour="p2">Yellow: new.</span></p>'}
</figure>`

const options = (
  rows = [
    ['a', true, 'Keep one list. <span class="mine">My pick</span>'],
    ['b', false, 'Two lists.'],
    ['c', false, 'Something else. Say it below.'],
  ],
) =>
  `<fieldset class="opts"><legend class="vh">Your choice</legend>${rows
    .map(
      ([v, on, text], i) =>
        `<label class="opt" for="q1c${i}"><input type="radio" name="q1" id="q1c${i}" value="${v}"${on ? ' checked' : ''}><span>${text}</span></label>`,
    )
    .join('')}</fieldset>`

const folds = ({
  purpose = 'Your answer decides where Claude looks first.',
  decided = 'Already decided: no (searched)',
  open = '',
  simple = 'Like a shelf: one shelf is easy to search.',
  exact = 'Keep the answers in one file.',
} = {}) => `
<details class="explain"${open}><summary>Explain this</summary>
<p data-simple>${simple}</p><p data-exact>${exact}</p></details>
<details class="more"><summary>Details for Claude (you can skip this)</summary>
<p data-purpose>${purpose}</p><p data-decided>${decided}</p></details>`

function card({
  kind = '',
  pic = picture(),
  question = '<h2 id="q1h">Where should your answers live?</h2>',
  opts = options(),
  downside = '<p class="down" data-downside><b>One downside of my pick:</b> one long file.</p>',
  before = '',
  answer = '<label for="q1a">Anything to add?</label><textarea id="q1a"></textarea>',
  fold = folds(),
} = {}) {
  return `<section class="card" data-card id="q1"${kind}>
<p class="step"><span class="dot">1</span>Look</p>${pic}
<p class="step"><span class="dot">2</span>Pick</p>${question}${before}${opts}${downside}${answer}${fold}
</section>`
}

const page = (cards = [card()], help = 'How you can help: answer the card.') =>
  `<!DOCTYPE html><html lang="en"><head><title>Q</title><style>.x{color:red}</style></head><body>
<main data-question-page><h1>Two questions</h1>${cards.join('\n')}
<p data-help>${help}</p></main><script>const a = 'rule F05'</script></body></html>`

const problemsOf = (html) => checkPage(html).problems.join('\n')

test('a good page passes', () => {
  assert.deepEqual(checkPage(page()).problems, [])
})

test('the picture must come first, before the question', () => {
  const c = card()
  const moved = c
    .replace(picture(), '')
    .replace('</fieldset>', `</fieldset>${picture()}`)
  assert.match(problemsOf(page([moved])), /picture first/)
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

test('the pick must be the first option and ticked', () => {
  const late = options([
    ['b', false, 'Two lists.'],
    ['a', true, 'Keep one list. <span class="mine">My pick</span>'],
  ])
  assert.match(problemsOf(page([card({ opts: late })])), /first option/)
  const unticked = options([
    ['a', false, 'Keep one list. <span class="mine">My pick</span>'],
    ['b', false, 'Two lists.'],
  ])
  assert.match(problemsOf(page([card({ opts: unticked })])), /ticked/)
})

test('a card needs 2 to 4 options', () => {
  const five = options(
    [0, 1, 2, 3, 4].map((i) => [
      `v${i}`,
      i === 0,
      i === 0 ? 'A <span class="mine">My pick</span>' : `O${i}`,
    ]),
  )
  assert.match(problemsOf(page([card({ opts: five })])), /2 to 4 options/)
})

test('the downside of the pick and the answer box are required', () => {
  assert.match(problemsOf(page([card({ downside: '' })])), /downside/)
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

test('a "decided before" card says what, where and the real problem', () => {
  const before = (was, where, problem) =>
    `<div class="before" data-reopen><p><b>Decided before:</b> <span data-was>${was}</span></p><p><b>Where:</b> <span data-where>${where}</span></p><p><b>Why ask again:</b> <span data-problem>${problem}</span></p></div>`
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

test('the part the owner reads has no rule numbers or skill names', () => {
  const coded = card({
    question: '<h2 id="q1h">Should rule F05 change?</h2>',
  })
  assert.match(problemsOf(page([coded])), /rule number or short name: "F05"/)
  const skill = card({
    question: '<h2 id="q1h">Should /to-questionnaire change?</h2>',
  })
  assert.match(problemsOf(page([skill])), /skill name: "\/to-questionnaire"/)
  // Codes inside the folds are fine: the owner opens them only when he wants.
  const folded = card({
    fold: folds({ exact: 'Rule F05 changes in /to-questionnaire.' }),
  })
  assert.deepEqual(checkPage(page([folded])).problems, [])
})

test('a card that is too long to read fails', () => {
  const long = card({
    downside: `<p class="down" data-downside><b>One downside of my pick:</b> ${'word '.repeat(160)}</p>`,
  })
  assert.match(problemsOf(page([long])), /words to read/)
})

test('the words to read leave out the folds, the drawing, styles and scripts', () => {
  const html = page()
  const { cards } = checkPage(html)
  const read = readWords(card())
  assert.equal(cards[0].words, read)
  const part = readPart(card())
  for (const hidden of ['Today', 'Explain this', 'Like a shelf', 'Your choice'])
    assert.ok(!part.includes(hidden), `"${hidden}" should not be counted`)
  assert.match(part, /Where should your answers live\?/)
})

test('every card keeps the steps 1 Look, 2 Pick', () => {
  const renumbered = card()
    .replace('dot">1<', 'dot">4<')
    .replace('dot">2<', 'dot">5<')
  assert.match(problemsOf(page([card(), renumbered])), /1 Look, 2 Pick/)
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

test('the command line prints ok or the problems, and exits 0 or 1', () => {
  const dir = mkdtempSync(join(tmpdir(), 'question-page-'))
  const good = join(dir, 'good.html')
  const bad = join(dir, 'bad.html')
  writeFileSync(good, page())
  writeFileSync(bad, page([card({ pic: '' })]))
  const ok = spawnSync(process.execPath, [script, good], { encoding: 'utf8' })
  assert.equal(ok.status, 0, ok.stderr)
  assert.match(ok.stdout, /ok, 1 card/)
  const no = spawnSync(process.execPath, [script, bad], { encoding: 'utf8' })
  assert.equal(no.status, 1)
  assert.match(no.stderr, /no picture/)
})
