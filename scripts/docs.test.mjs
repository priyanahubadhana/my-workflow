// Run: node --test scripts/*.test.mjs
// Tests for the words (final plan, 19 Dec 2026). Several faults of the beginner test were in
// prose: a README that names a command before its install, a skill that names a line another
// file does not carry, a blank path nobody fills. One fact that lives in two files is checked
// here, so that a later rewording of one file fails a test and is not found by the next audit.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { field } from './check-tickets.mjs'
import { nextLines } from './setup-project.mjs'
import { readMap } from './step-map.mjs'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (f) => readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n')
const skills = readdirSync(join(ROOT, 'skills')).filter((d) =>
  existsSync(join(ROOT, 'skills', d, 'SKILL.md')),
)

const README = read('README.md')
const BOOK = read('RULEBOOK.md')
const BUILD = read('skills/build/SKILL.md')
const SETUP = read('skills/setup-project/SKILL.md')
const TICKETS = read('skills/to-tickets/SKILL.md')
const TRIAGE = read('skills/triage/SKILL.md')
const BRIEF = read('skills/triage/AGENT-BRIEF.md')
const BUILDER = read('agents/builder.md')
const REVIEWER = read('agents/reviewer.md')
const FORM = read('skills/to-spec/CHANGE-IN-PROGRESS.md')

// The files a beginner or a helper is sent to first.
const FRONT = {
  'README.md': README,
  'skills/build/SKILL.md': BUILD,
  'skills/setup-project/SKILL.md': SETUP,
  'skills/to-tickets/SKILL.md': TICKETS,
  'skills/triage/SKILL.md': TRIAGE,
  'agents/builder.md': BUILDER,
  'agents/reviewer.md': REVIEWER,
  'templates/CLAUDE-lines.md': read('templates/CLAUDE-lines.md'),
}

test('README: "Start here" comes first and has five lines', () => {
  const start = README.indexOf('## Start here')
  assert.ok(start > 0, 'the heading exists')
  assert.ok(start < README.indexOf('## What is inside'), 'before the details')
  const part = README.slice(start, README.indexOf('\n**Status', start))
  assert.deepEqual(part.match(/^\d\. /gm), ['1. ', '2. ', '3. ', '4. ', '5. '])
})

test('README: the install comes before the command it brings', () => {
  const at = README.indexOf('## Install in a project')
  const part = README.slice(at)
  const install = part.indexOf('/plugin install my-workflow@my-workflow')
  const setup = part.indexOf('/my-workflow:setup-project')
  assert.ok(install > 0 && setup > 0)
  assert.ok(install < setup, 'install first, then the set-up command')
})

test('README: no command with a blank that a person cannot fill', () => {
  assert.doesNotMatch(README, /<my-workflow>/)
})

test('every /my-workflow:<skill> that the front files and the step map name exists', () => {
  const texts = { ...FRONT, 'the step map': readMap(BOOK).text }
  for (const [file, body] of Object.entries(texts))
    for (const [, name] of body.matchAll(/\/my-workflow:([a-z][a-z0-9-]*)/g))
      assert.ok(skills.includes(name), `${file} names /my-workflow:${name}`)
})

test('every plugin script and starter that a front file names exists', () => {
  for (const [file, body] of Object.entries(FRONT)) {
    for (const [, p] of body.matchAll(/\bscripts\/([\w/-]+\.mjs)\b/g))
      assert.ok(existsSync(join(ROOT, 'scripts', p)), `${file}: scripts/${p}`)
    for (const [, p] of body.matchAll(
      /<my-workflow>\/(templates\/[\w./-]+\.\w+)/g,
    ))
      assert.ok(existsSync(join(ROOT, p)), `${file}: ${p}`)
  }
})

test('a helper brief that writes <my-workflow> says what it means', () => {
  // A chat gets the folder from its start note (scripts/step-map.test.mjs checks that).
  // A helper gets no start note, so a helper brief that uses the word must explain it.
  for (const f of ['agents/builder.md', 'agents/reviewer.md'])
    if (/<my-workflow>/.test(FRONT[f]))
      assert.match(FRONT[f], /`<my-workflow>` means the folder/, f)
})

test('set-up: the skill says the lines that the script prints', () => {
  assert.match(SETUP, /starts with "Not set up yet:" \(exit code 3\)/)
  assert.match(SETUP, /"GitHub's lock on main: \.\.\."/)
  const say = nextLines({ branch: 'setup-project' })
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2))
  assert.equal(say.length, 3)
  assert.match(SETUP, /"Your next step:"/)
  for (const line of say)
    assert.ok(SETUP.includes(line), `the skill carries: ${line}`)
  assert.doesNotMatch(SETUP, /cherry-pick/, 'the old order is gone')
})

test('a bug ticket: the brief, the builder and the reviewer use the same two lines', () => {
  for (const [name, body] of Object.entries({
    TRIAGE,
    BRIEF,
    BUILDER,
    REVIEWER,
  })) {
    assert.ok(body.includes('Where it first goes wrong:'), name)
    assert.ok(body.includes('Other places with the same fault:'), name)
  }
})

test('review rounds: one home, named by the ticket form, the build skill and the reviewer', () => {
  assert.match(TICKETS, /^## Review rounds$/m)
  assert.match(BUILD, /under `## Review rounds`/)
  assert.match(REVIEWER, /"Review rounds" sections/)
})

test('proof boxes: the same words for a box that cannot be done here', () => {
  for (const [name, body] of Object.entries({ BUILD, BUILDER, REVIEWER }))
    assert.ok(body.includes('"not done here: <why>"'), name)
  for (const box of ['Unit:', 'Live:', 'Perf:'])
    assert.ok(TICKETS.includes(`- [ ] ${box}`), box)
})

test('doubts: the kind that waits for the owner has one spelling', () => {
  assert.match(BUILD, /`Doubt \(waits for the owner\):`/)
  assert.match(BOOK, /### \[F07\] A doubt never stops a build/)
  assert.doesNotMatch(
    BUILD,
    /what waits for them \(only the stops of rule A01/,
    'the hand-over shows the waiting doubts too',
  )
})

test('the spec form carries the lines that the link check reads', () => {
  const box = FORM.slice(FORM.indexOf('```md'))
  assert.match(box, /^## Change in progress: /m)
  assert.ok(field(box, 'Size'), 'a Size line')
  assert.ok(field(box, 'Time guide'), 'a Time guide line')
})

test('the build skill asks for the required check only after the merge', () => {
  assert.match(
    BUILD,
    /after this pull request is merged and the check has run green once/,
  )
  assert.match(BUILD, /only where GitHub offers rulesets/)
  assert.ok(
    existsSync(join(ROOT, 'templates/project/.github/workflows/tests.yml')),
  )
})

test('the deep review comes before the merge when the merge is the release', () => {
  assert.match(BUILD, /the release is this pull request/)
  assert.match(readMap(BOOK).text, /When the merge itself is the release/)
  assert.match(BOOK, /A finding is must-fix when it breaks/)
})

test('helpers: the builder may tick its own proof boxes and nothing else outside Files', () => {
  assert.match(BUILDER, /and the Proof section of the card's own file/)
  assert.match(REVIEWER, /Read-only, except the register of approved tests/)
})

// Second round of real chats (19 Dec 2026): a new chat guessed at each of these places.
const QUESTIONS = read('skills/to-questionnaire/SKILL.md')
const ruleText = (id) => {
  const from = BOOK.indexOf(`### [${id}]`)
  assert.notEqual(from, -1, `rule ${id}`)
  return BOOK.slice(from, BOOK.indexOf('\n### [', from + 5))
}
const stepLine = (n) =>
  readMap(BOOK)
    .text.split('\n')
    .find((l) => l.startsWith(`${n}. **`))

test('planning with the owner away: the steps name rule A03, and the rule says what to write', () => {
  for (const n of [0, 1, 4])
    assert.match(stepLine(n), /Rules: [^\n]*\bA03\b/, `step ${n}`)
  assert.match(ruleText('A03'), /not corrected by the owner yet/)
  assert.match(ruleText('A03'), /the read-back \(step 6\) names each such line/)
})

test('the handoff rule: planning papers ride on the work branch, and the last message says what the next step needs', () => {
  const f12 = ruleText('F12')
  assert.match(f12, /Start the next chat with: continue on <branch>/)
  assert.match(f12, /with no pull request of their own/)
  assert.match(f12, /each command to type \(rule K01\)/)
  assert.match(f12, /each yes that the next step's skill waits for/)
  // The build skill starts its branch from the branch that holds the tickets.
  assert.match(BUILD, /from the branch that holds this feature's ticket files/)
})

test('a first feature: the time guide and the research step have words for a new project', () => {
  assert.match(stepLine(3), /neither the project nor a run of the real tool/)
  assert.match(stepLine(4), /no pace measured yet/)
  assert.match(stepLine(4), /docs\/notes\/<feature-slug>-shape\.md/)
})

test("an approved picture: the rule names the way in after the owner's yes", () => {
  assert.match(ruleText('G06'), /under the commit line of rule G14/)
  assert.match(ruleText('G14'), /guard-change-approved:/)
  assert.match(QUESTIONS, /under the commit line of rule G14/)
})

test('the question skill: one way for the set-up questions, and a helper for the boxes', () => {
  assert.match(QUESTIONS, /take his answers below as they stand/)
  assert.match(QUESTIONS, /as a setup card only when he asks for that/)
  assert.match(QUESTIONS, /\(proposed, <date>\)/)
  assert.match(
    QUESTIONS,
    /write the artifact's link into the handoff of the state file/,
  )
  assert.match(QUESTIONS, /wobbly-box\.mjs/)
  assert.ok(existsSync(join(ROOT, 'skills/to-questionnaire/wobbly-box.mjs')))
})

test('a new branch is made without tracking, so a push can never aim at main', () => {
  assert.match(
    read('templates/project/docs/STATE.md'),
    /git switch --no-track -c plan\/<short-name> origin\/main/,
  )
  assert.match(
    read('scripts/guard-rules.mjs'),
    /git switch --no-track -c <branch>/,
  )
  assert.match(read('scripts/setup-project.mjs'), /'--no-track'/)
})
