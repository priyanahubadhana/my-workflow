// Run: node --test scripts/*.test.mjs
// Question 10 of the final plan: the work-skills menu of rule K01 is made from the skill
// folders, in the same place and with the same text.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  description,
  firstSentence,
  readSkills,
  update,
} from './skills-menu.mjs'
import { lf } from './lib.mjs'

const book = readFileSync(
  fileURLToPath(new URL('../RULEBOOK.md', import.meta.url)),
  'utf8',
)

test('the menu in the rule book matches the skill folders', () => {
  assert.equal(
    update(book, readSkills()),
    lf(book),
    'run: node scripts/skills-menu.mjs',
  )
})

test('a new skill shows up on the menu by itself', () => {
  const skills = { ...readSkills(), 'zz-new': 'Do a new job. More words.' }
  const next = update(book, skills)
  assert.match(next, /- `\/zz-new`: Do a new job\./)
  assert.match(next, /\*\*The work-skills menu\*\* \(49 skills/)
})

test('descriptions are read from the front matter, quotes and all', () => {
  assert.equal(
    description("---\nname: x\ndescription: 'It''s here. Two.'\n---\n"),
    "It's here. Two.",
  )
  assert.equal(
    firstSentence('Stop. That did not land.'),
    'Stop. That did not land.',
  )
  assert.equal(
    firstSentence('Use when writing a PR body'),
    'Use when writing a PR body.',
  )
})
