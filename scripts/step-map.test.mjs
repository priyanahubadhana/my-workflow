// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  OUTPUT_LIMIT,
  build,
  currentStep,
  projectName,
  readMap,
  ruleShort,
  ruleText,
} from './step-map.mjs'

const script = fileURLToPath(new URL('./step-map.mjs', import.meta.url))
const book = readFileSync(
  fileURLToPath(new URL('../RULEBOOK.md', import.meta.url)),
  'utf8',
)
const run = (cwd) =>
  execFileSync('node', [script], { input: JSON.stringify({ cwd }) }).toString()

function project(state, claude = '# Demo\n\nProject: Demo notes\n') {
  const dir = mkdtempSync(join(tmpdir(), 'step-map-'))
  mkdirSync(join(dir, '.git'))
  if (claude !== null) writeFileSync(join(dir, 'CLAUDE.md'), claude)
  if (state !== undefined) {
    mkdirSync(join(dir, 'docs'))
    writeFileSync(join(dir, 'docs', 'STATE.md'), state)
  }
  return dir
}

test('the book has 15 steps, in order, each with rules that exist', () => {
  const map = readMap(book)
  assert.equal(map.steps.length, 15)
  map.steps.forEach((step, i) => {
    assert.equal(step.number, i)
    assert.ok(step.rules.length > 0, step.name)
    for (const id of step.rules)
      assert.ok(ruleText(book, id), `${step.name}: ${id}`)
  })
  const names = map.steps.map((s) => s.name)
  assert.ok(names.indexOf('Grill') < names.indexOf('Spec'), 'grill before spec')
  assert.ok(names.indexOf('Explore') < names.indexOf('Planning talk'))
})

test('the current step is found by number or by name', () => {
  const { steps } = readMap(book)
  assert.equal(currentStep('Current step: 2 Explore', steps).name, 'Explore')
  assert.equal(currentStep('- **Current step:** 5', steps).name, 'Grill')
  assert.equal(currentStep('current step: read-back', steps).name, 'Read-back')
  assert.equal(currentStep('no such line', steps), null)
})

test("a new chat sees the map, the step and only that step's rules", () => {
  const out = run(project('# State\n\nCurrent step: 2 Explore\n'))
  assert.match(out, /## The steps in order/)
  // The map opens with two paragraphs: who starts a skill (shown) and the lines about the map
  // itself (left out). Joined into one, the whole opening would drop out of every note.
  assert.match(out, /Claude suggests a work skill in one line/)
  assert.doesNotMatch(out, /Rules that hold in every step:/)
  assert.match(out, /Current step: 2 Explore \(from docs\/STATE\.md\)/)
  assert.match(out, /- \[P27\] The step map/)
  assert.match(out, /- \[F18\] Builds on and reuse/)
  assert.doesNotMatch(out, /- \[P05\]/, 'the spec rules stay out')
})

// Fix A (look back of 17 Dec): Claude Code keeps 10,000 characters of a hook's
// output, so every step's note must fit, with room to spare.
// The path is as long as a real installed plugin path (114 characters on 22 Dec 2026), so
// the test measures the note that a chat really gets.
test('every step fits in what a chat keeps', () => {
  const paths = { plugin: `/${'p'.repeat(119)}` }
  const { steps } = readMap(book)
  for (const step of [...steps, null]) {
    const state = step
      ? `Current step: ${step.number} ${step.name}\n`
      : '# State\n'
    const out = build(project(state), book, { paths })
    assert.ok(
      out.length <= OUTPUT_LIMIT,
      `step ${step?.number ?? 'not set'}: ${out.length} characters`,
    )
  }
})

// Plan 18 Dec, change 2.1: rule F01 wants the five always-ask stops in every new chat.
test('every step shows the five stops (rule A01)', () => {
  const { steps } = readMap(book)
  for (const step of steps) {
    const out = build(
      project(`Current step: ${step.number} ${step.name}\n`),
      book,
    )
    assert.match(out, /- \[A01\] The one always-ask list: .*money/, step.name)
  }
})

// D-0027 (2): six more first sentences say what to do.
test('the short forms of A09, F16, G14, I08, K02 and P27 carry the rule', () => {
  assert.match(ruleShort(book, 'A09'), /never in the owner's account/)
  assert.match(ruleShort(book, 'F16'), /never overrides/)
  assert.match(
    ruleShort(book, 'G14'),
    /never use an approval to skip the tests/,
  )
  assert.match(ruleShort(book, 'I08'), /Keep the deny list/)
  assert.match(ruleShort(book, 'K02'), /retell it in your own words first/)
  assert.match(ruleShort(book, 'P27'), /write notes only/)
})

// D-0027 (1): the short core of rule F01 is in every start note: the five stops, the
// never-ever rules of section S1 and "no token gate".
test('every step shows the short core (rule F01)', () => {
  const { steps } = readMap(book)
  const core = ['A01', 'G01', 'G03', 'G04', 'G05', 'F13', 'G06', 'G07', 'A06']
  for (const step of steps) {
    const out = build(
      project(`Current step: ${step.number} ${step.name}\n`),
      book,
    )
    for (const id of core)
      assert.match(out, new RegExp(`- \\[${id}\\] `), `${step.name}: ${id}`)
  }
})

// Plan 18 Dec, change 2.3: the short form is the first sentence, so it must carry the rule.
test('the short forms of M02 and F07 carry the rule', () => {
  assert.match(ruleShort(book, 'M02'), /3 times/)
  assert.match(ruleShort(book, 'F07'), /keep going/)
})

test('the note names the rule book, the principles and the status line', () => {
  const out = build(project('Current step: 9 Build\n'), book, {
    paths: { plugin: '/p' },
  })
  assert.match(
    out,
    /The my-workflow folder \(written <my-workflow>[^)]*\): \/p\./,
  )
  assert.match(
    out,
    /the rule book \(RULEBOOK\.md\) and the principles \(PRINCIPLES\.md\)/,
  )
  assert.match(out, /When the step changes during the chat/)
  assert.match(out, /- \[F10\] The status line: Start each message/)
  assert.match(out, /Time left: not known yet/)
  assert.doesNotMatch(out, /The work-skills menu/, 'the skill menu stays out')
})

test('after a compact, the opening line is not asked for again', () => {
  const dir = project('Current step: 2 Explore\n')
  assert.match(build(dir, book), /Open your first reply with/)
  const again = build(dir, book, { source: 'compact' })
  assert.match(again, /^Working in Demo notes/)
  assert.doesNotMatch(again, /Open your first reply with/)
})

test('with no current step, the chat is told to set one', () => {
  const out = run(project('# State\n'))
  assert.match(out, /Current step: not set/)
  assert.doesNotMatch(out, /### \[/)
})

// The owner's PC test of 17 Dec: a Windows checkout can turn every line end
// into CRLF; the map must still be found, in the book and in the state file.
test('a CRLF rule book and a CRLF state file still give the map', () => {
  const crlf = (s) => s.replace(/\n/g, '\r\n')
  assert.equal(readMap(crlf(book)).steps.length, 15)
  const dir = project(crlf('# State\n\nCurrent step: 2 Explore\n'))
  const out = build(dir, crlf(book))
  assert.match(out, /Current step: 2 Explore \(from docs\/STATE\.md\)/)
  assert.match(out, /- \[P27\] The step map/)
  assert.doesNotMatch(out, /\r/)
})

// Rule P28 (owner, 16 Dec, D-0010 (answer 13)): one repository is one project, every
// chat opens with "Working in <name>", and no project means a scratch session.
test('case 1: a Project line gives "Working in <name>", then the map', () => {
  const out = run(project('Current step: 2 Explore\n'))
  assert.match(out, /^Working in Demo notes \(/)
  assert.match(out, /Open your first reply with "Working in Demo notes"/)
  assert.match(out, /## The steps in order/)
  assert.doesNotMatch(out, /Scratch session/)
})

test('case 2: a git folder with no Project line is a scratch session', () => {
  for (const claude of [null, '# Notes\n\n## Project\n\nNo line here.\n']) {
    const out = run(project('Current step: 2 Explore\n', claude))
    assert.match(out, /^Scratch session: save nothing/)
    assert.match(out, /has no line "Project: <name>"/)
    assert.doesNotMatch(out, /Working in|The steps in order/)
  }
})

// Plan 18 Dec, change 6.5: a new project's folder names the skill that prepares it.
test('case 2: the note names the setup skill', () => {
  const out = run(project('Current step: 0\n', null))
  assert.match(out, /\/my-workflow:setup-project/)
  assert.match(out, /rule P29/)
})

// Final plan (19 Dec), first chat of the real run: "save nothing" and "run the set-up, which
// makes files" stood side by side, and the owner was told only "Scratch session".
test('case 2: the note says that the set-up is the one exception to "save nothing"', () => {
  const out = run(project('Current step: 0\n', null))
  assert.match(out, /^Scratch session: save nothing/)
  assert.match(out, /The one exception is the set-up/)
  assert.match(out, /\(this folder is not set up as a project yet\)/)
})

test('case 3: no git folder is a scratch session that saves nothing', () => {
  const out = run(mkdtempSync(join(tmpdir(), 'no-git-')))
  assert.match(out, /^Scratch session: save nothing/)
  assert.match(out, /not in a project repository/)
  assert.match(out, /do not commit, push or keep any file/)
  assert.doesNotMatch(out, /The steps in order/)
})

test('the Project line is read in its usual forms, and a CRLF file', () => {
  assert.equal(projectName('Project: ARIA'), 'ARIA')
  assert.equal(projectName('- **Project:** Learning Notes'), 'Learning Notes')
  assert.equal(projectName('**Project: Video editor**'), 'Video editor')
  assert.equal(projectName('# T\r\n\r\nProject: Obsidian\r\n'), 'Obsidian')
  assert.equal(projectName('Project: <name>'), null, 'the template blank')
  assert.equal(projectName('## Project\n\nA notes app.'), null)
  assert.equal(projectName(''), null)
})

test('a CRLF CLAUDE.md in .claude/ still names the project', () => {
  const dir = project('Current step: 2 Explore\n', null)
  mkdirSync(join(dir, '.claude'))
  writeFileSync(join(dir, '.claude', 'CLAUDE.md'), '# X\r\nProject: ARIA\r\n')
  const out = build(dir, book)
  assert.match(out, /^Working in ARIA \(/)
  assert.doesNotMatch(out, /\r/)
})

test('a chat started above its repositories finds the project below', () => {
  const top = mkdtempSync(join(tmpdir(), 'cloud-'))
  const one = join(top, 'my-app')
  mkdirSync(join(one, '.git'), { recursive: true })
  writeFileSync(join(one, 'CLAUDE.md'), 'Project: My app\n')
  mkdirSync(join(top, 'plain-repo', '.git'), { recursive: true })
  assert.match(build(top, book), /^Working in My app \(/)
  const two = join(top, 'other')
  mkdirSync(join(two, '.git'), { recursive: true })
  writeFileSync(join(two, 'CLAUDE.md'), 'Project: Other\n')
  const out = build(top, book)
  assert.match(
    out,
    /holds 2 project repositories: (My app, Other|Other, My app)/,
  )
  assert.doesNotMatch(out, /The steps in order/)
})

test('a subfolder of the repository, given as a Windows-style path on Windows', () => {
  const dir = project('Current step: 2 Explore\n')
  mkdirSync(join(dir, 'src', 'deep'), { recursive: true })
  // join() gives backslashes on Windows (the CI windows job runs this file).
  const out = run(join(dir, 'src', 'deep'))
  assert.match(out, /^Working in Demo notes \(/)
  assert.match(out, /Current step: 2 Explore/)
})

// Plan 18 Dec, change 7.1: when the note cannot be built, the chat is told why.
test('a missing rule book is reported in one line, and never blocks', () => {
  const plugin = mkdtempSync(join(tmpdir(), 'no-book-'))
  mkdirSync(join(plugin, 'scripts'))
  for (const f of ['step-map.mjs', 'lib.mjs'])
    writeFileSync(
      join(plugin, 'scripts', f),
      readFileSync(fileURLToPath(new URL(`./${f}`, import.meta.url))),
    )
  const out = execFileSync('node', [join(plugin, 'scripts', 'step-map.mjs')], {
    input: JSON.stringify({ cwd: project('Current step: 2 Explore\n') }),
  }).toString()
  assert.match(
    out,
    /^The my-workflow start note could not be built: .+\. Say so in your first reply\.\n$/,
  )
})

test('bad input never blocks', () => {
  const out = execFileSync('node', [script], {
    input: 'not json',
    cwd: mkdtempSync(join(tmpdir(), 'no-git-')),
  }).toString()
  assert.match(out, /^Scratch session: save nothing/)
})

// Final plan (19 Dec), problem 14: the note told Claude to read every rule in full
// before acting on it; rule P27 asks that only for the current step's rules.
test('the note asks for a full read only of the current step (rule P27)', () => {
  const out = build(project('Current step: 9 Build\n'), book)
  assert.doesNotMatch(
    out,
    /read a rule in full in the rule book before you act/,
  )
  assert.match(out, /The short form of an every-step rule is enough to act on/)
  assert.match(out, /Read these rules in full in the rule book before work/)
})

// Final plan (19 Dec), problem 14: no rule is printed twice (the "Doubt" line of
// D-0026: rule A01 came twice at steps 9 and 12).
test('no rule is printed twice in a note', () => {
  const { steps } = readMap(book)
  for (const step of steps) {
    const out = build(
      project(`Current step: ${step.number} ${step.name}\n`),
      book,
    )
    const ids = [...out.matchAll(/^- \[([A-Z]\d\d)\] \S/gm)].map((m) => m[1])
    const twice = ids.filter((id, i) => ids.indexOf(id) !== i)
    assert.deepEqual(twice, [], `step ${step.number} ${step.name}`)
    for (const id of step.rules)
      assert.match(out, new RegExp(`\\[${id}\\]`), `${step.name}: ${id}`)
  }
  // A rule of the step that is also an every-step rule is still named there.
  const build9 = build(project('Current step: 9 Build\n'), book)
  assert.match(build9, /Also rules of this step \(printed above\): .*\[A01\]/)
})

// Final plan (19 Dec), problem 15: the skills write the plugin's folder as
// <my-workflow>; the note says once where that folder is.
test('the note says where the my-workflow folder is', () => {
  const out = build(project('Current step: 0 Project heading\n'), book, {
    paths: { plugin: '/p' },
  })
  assert.match(
    out,
    /The my-workflow folder \(written <my-workflow> in the skills\): \/p\./,
  )
})
