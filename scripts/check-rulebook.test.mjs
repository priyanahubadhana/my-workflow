// Tests for check-rulebook.mjs: the checker must pass a complete book and must
// fail on each way a rule can be dropped, doubled or misplaced.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { check, readBook, readInventory } from './check-rulebook.mjs'

const inventoryText = [
  '| ID  | Item | Source | Section | Status |',
  '| --- | ---- | ------ | ------- | ------ |',
  '| F01 | One book | AUD:118 | all | Decided: yes. |',
  '| G01 | Tests | AUD:119 | S1, S10 | Decided: yes. |',
  '| A06 | No gate | AUD:144 | S2 | Decided, later on the owner\'s yes: "x". |',
  '| I05 | Prefix | VE1 B8 | S9, S11 | **Open, waits for the live test (A04).** |',
].join('\n')

const rule = (id, status = 'In force: now.') =>
  [
    `### [${id}] Title`,
    '',
    '**Rule (STE):** Do the thing.',
    '',
    '**Reason:** Because the thing matters.',
    '',
    '**In plain words:** The thing is done.',
    '',
    `_${status} Source: AUD:1._`,
    '',
  ].join('\n')

const goodBook = [
  '# The one rule book',
  '## How to read this book',
  '## Work in progress: tested once the book is live',
  '**Still open, tested after the merge:**',
  '- [I05] Prefix. Done when: tested.',
  '**Decided, but a tool still has to be built:**',
  '- [G01] Guard. Done when: built.',
  '## Opening: the one book',
  rule('F01'),
  '## S1 Never-ever rules',
  rule('G01', 'In force: now; the hook is not built yet.'),
  '## S2 Asking the owner',
  rule('A06'),
  '## S9 Skills',
  rule('I05', 'Open: waits for the live test.'),
  '## S10 Guards and settings',
  '- See [G01] (written in S1).',
  '## S11 Installing',
  '- See [I05] (written in S9).',
].join('\n')

const failuresOf = (bookText) =>
  check(readInventory(inventoryText), readBook(bookText))

test('reads IDs, sections and statuses from the inventory', () => {
  const rows = readInventory(inventoryText)
  assert.deepEqual(
    rows.map((row) => row.id),
    ['F01', 'G01', 'A06', 'I05'],
  )
  assert.deepEqual(rows[0].sections, ['Opening'])
  assert.deepEqual(rows[1].sections, ['S1', 'S10'])
  assert.equal(rows[2].later, true)
  assert.equal(rows[3].open, true)
})

test('a complete book passes', () => {
  assert.deepEqual(failuresOf(goodBook), [])
})

test('a dropped rule fails', () => {
  const book = goodBook.replace(rule('A06'), '')
  assert.match(failuresOf(book).join('\n'), /A06: is a rule 0 times/)
})

test('a rule written twice fails', () => {
  const book = goodBook + '\n' + rule('A06')
  assert.match(failuresOf(book).join('\n'), /A06: is a rule 2 times/)
})

test('a rule in the wrong section fails', () => {
  const book = goodBook
    .replace(rule('A06'), '')
    .replace('## S9 Skills', '## S9 Skills\n' + rule('A06'))
  assert.match(failuresOf(book).join('\n'), /A06: rule is in S9/)
})

test('a missing pointer fails', () => {
  const book = goodBook.replace('- See [G01] (written in S1).', '')
  assert.match(failuresOf(book).join('\n'), /G01: has 0 pointers in S10/)
})

test('a pointer where the inventory lists no second section fails', () => {
  const book = goodBook + '\n- See [A06] (written in S2).'
  assert.match(
    failuresOf(book).join('\n'),
    /A06: pointer on line \d+ is in S11/,
  )
})

test('a rule that the inventory does not list fails', () => {
  const book = goodBook + '\n' + rule('Z99')
  assert.match(failuresOf(book).join('\n'), /Z99: rule on line \d+ is not in/)
})

test('an [ID] tag in running text fails', () => {
  const book = goodBook + '\nAs [G01] says, keep the tests.'
  assert.match(failuresOf(book).join('\n'), /an \[ID\] tag outside/)
})

test('an open row must be marked Open, and only that row', () => {
  const wrong = goodBook.replace(
    'Open: waits for the live test.',
    'In force: now.',
  )
  assert.match(failuresOf(wrong).join('\n'), /I05: inventory says Open/)
})

test('an Open rule missing from "Work in progress" fails', () => {
  const book = goodBook.replace('- [I05] Prefix. Done when: tested.', '')
  assert.match(
    failuresOf(book).join('\n'),
    /I05: is Open and is listed 0 times/,
  )
})

test('a not-built rule missing from "Work in progress" fails', () => {
  const book = goodBook.replace('- [G01] Guard. Done when: built.', '')
  assert.match(
    failuresOf(book).join('\n'),
    /G01: is not built yet and is listed 0 times/,
  )
})

test('"Work in progress" listing a rule that is neither fails', () => {
  const book = goodBook.replace(
    '- [G01] Guard. Done when: built.',
    '- [G01] Guard. Done when: built.\n- [A06] No gate. Done when: x.',
  )
  assert.match(
    failuresOf(book).join('\n'),
    /A06: "Work in progress" line \d+ lists a rule that is neither/,
  )
})

test('a rule in the wrong "Work in progress" list fails', () => {
  const book = goodBook
    .replace('- [I05] Prefix. Done when: tested.', '')
    .replace(
      '- [G01] Guard. Done when: built.',
      '- [G01] Guard. Done when: built.\n- [I05] Prefix. Done when: tested.',
    )
  assert.match(failuresOf(book).join('\n'), /I05: .* is in the wrong list/)
})

test('a rule without its two layers or its status line fails', () => {
  const book = goodBook.replace('**In plain words:** The thing is done.', '')
  assert.match(failuresOf(book).join('\n'), /needs one "In plain words" line/)
})

test('a behaviour rule without its Reason line fails', () => {
  const book = goodBook.replace(
    rule('A06'),
    rule('A06').replace('**Reason:** Because the thing matters.', ''),
  )
  assert.match(failuresOf(book).join('\n'), /A06: needs one "Reason" line/)
})

test('a licence note needs no Reason line', () => {
  const inventory = readInventory(
    inventoryText + '\n| L01 | Licence | upstream | S13 | Decided: yes. |',
  )
  const licence = rule('L01').replace(
    '**Reason:** Because the thing matters.',
    '',
  )
  const book = readBook(goodBook + '\n## S13 Licences\n' + licence)
  assert.deepEqual(check(inventory, book), [])
})

test('a dropped row must not be a rule and needs none', () => {
  const inventory = readInventory(
    inventoryText.replace(
      'Decided, later on the owner\'s yes: "x".',
      'Dropped (18 Dec): replaced.',
    ),
  )
  const without = readBook(goodBook.replace(rule('A06'), ''))
  assert.deepEqual(check(inventory, without), [])
  assert.match(
    check(inventory, readBook(goodBook)).join('\n'),
    /A06: is dropped in the inventory, but is a rule/,
  )
})

test('the old phrase "from the merge of this rule book" fails', () => {
  const book = goodBook.replace(
    'In force: now.',
    'In force: from the merge of this rule book.',
  )
  assert.match(
    failuresOf(book).join('\n'),
    /"from the merge of this rule book": the merge was on 14 Dec 2026/,
  )
})

test('the dead words "analyze check" fail', () => {
  const book = goodBook.replace(
    '**Rule (STE):** Do the thing.',
    '**Rule (STE):** Do the thing. The analyze check fails without it.',
  )
  assert.match(failuresOf(book).join('\n'), /"analyze check": no analyze/)
})

test('a named script that does not exist fails', () => {
  const book = readBook(
    goodBook.replace(
      '**Rule (STE):** Do the thing.',
      '**Rule (STE):** Run `scripts/real.mjs` and `scripts/gone.mjs`.',
    ),
  )
  const failures = check(
    readInventory(inventoryText),
    book,
    (path) => path === 'scripts/real.mjs',
  ).join('\n')
  assert.match(failures, /names scripts\/gone\.mjs, which does not exist/)
  assert.doesNotMatch(failures, /scripts\/real\.mjs/)
})

test('the real rule book passes against the real inventory', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const inventory = readInventory(
    readFileSync(join(root, 'docs', 'RULEBOOK-INVENTORY.md'), 'utf8'),
  )
  const book = readBook(readFileSync(join(root, 'RULEBOOK.md'), 'utf8'))
  assert.equal(inventory.length, 105)
  assert.deepEqual(check(inventory, book), [])
})
