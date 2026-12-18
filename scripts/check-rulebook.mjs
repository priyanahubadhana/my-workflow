#!/usr/bin/env node
// Checks the one rule book against the inventory.
//
// Purpose: every item of docs/RULEBOOK-INVENTORY.md is in RULEBOOK.md exactly
// once as a rule, in its first-listed section; a second section gets one
// pointer line and nothing else; no rule exists that the inventory does not
// list.
//
// A rule is a heading:   ### [F05] Title
// A pointer is a line:   - See [F05] (...)
// A section is a heading: ## S3 Title   (the opening: ## Opening ...)
//
// The section "## Work in progress: tested once the book is live" lists, one
// line each (- [ID] ...), every Open rule under "**Still open" and every rule
// whose In force line says "not built yet" under "**Decided"; it lists no
// other ID.
//
// An inventory row marked "Dropped" is no rule and has no pointer. Every
// behaviour rule has one "**Reason:**" line (the licence notes L01 to L05 need
// none). The book never says "from the merge of this rule book" (the merge was
// on 14 Dec 2026) or "analyze check" (no such check exists), and every
// scripts/*.mjs that it names exists.
//
// Run: node scripts/check-rulebook.mjs [inventory] [rulebook]
// Exit code 0 when everything holds, 1 when anything fails.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isMain, lf } from './lib.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const inventoryPath =
  process.argv[2] ?? join(root, 'docs', 'RULEBOOK-INVENTORY.md')
const bookPath = process.argv[3] ?? join(root, 'RULEBOOK.md')

/** Reads the inventory's table rows: ID, target sections, status. */
export function readInventory(text) {
  const rows = []
  for (const line of lf(text).split('\n')) {
    const cells = line.split('|').map((cell) => cell.trim())
    // A table row starts with an empty cell (before the first pipe).
    if (cells.length < 6 || !/^[A-Z]\d\d$/.test(cells[1])) continue
    const sections = cells[4].split(',').map((name) => name.trim())
    const status = cells[5].replaceAll('*', '')
    rows.push({
      id: cells[1],
      sections: sections.map((name) => (name === 'all' ? 'Opening' : name)),
      later: status.startsWith('Decided, later'),
      open: status.startsWith('Open'),
      dropped: status.startsWith('Dropped'),
    })
  }
  return rows
}

/** Reads the book: rules, pointers and every other [ID] tag, with its section. */
export function readBook(text) {
  const rules = []
  const pointers = []
  const strays = []
  const wip = []
  const deadWords = []
  const scripts = []
  let section = null
  let rule = null
  let inWip = false
  let wipList = null
  const lines = lf(text).split('\n')
  lines.forEach((line, index) => {
    const at = index + 1
    for (const [words, why] of DEAD_WORDS)
      if (line.toLowerCase().includes(words)) deadWords.push({ at, words, why })
    for (const named of line.matchAll(/scripts\/[\w./-]*?\.mjs/g))
      scripts.push({ at, path: named[0] })
    const sectionHead = line.match(/^## (S\d+|Opening)\b/)
    if (line.startsWith('## ')) {
      section = sectionHead ? sectionHead[1] : null
      inWip = line.startsWith('## Work in progress')
      wipList = null
      rule = null
      return
    }
    if (inWip) {
      if (line.startsWith('**Still open')) wipList = 'open'
      else if (line.startsWith('**Decided')) wipList = 'built'
      const entry = line.match(/^- \[([A-Z]\d\d)\] \S/)
      if (entry) wip.push({ id: entry[1], list: wipList, at })
      else if (/\[[A-Z]\d\d\]/.test(line)) strays.push({ at, line })
      return
    }
    const ruleHead = line.match(/^### \[([A-Z]\d\d)\] \S/)
    if (ruleHead) {
      rule = {
        id: ruleHead[1],
        section,
        at,
        ste: 0,
        reason: 0,
        plain: 0,
        status: '',
      }
      rules.push(rule)
      return
    }
    const pointer = line.match(/^- See \[([A-Z]\d\d)\]/)
    if (pointer) {
      pointers.push({ id: pointer[1], section, at })
      // A pointer line holds one tag only.
      if ((line.match(/\[[A-Z]\d\d\]/g) ?? []).length > 1)
        strays.push({ at, line })
      return
    }
    if (/\[[A-Z]\d\d\]/.test(line)) strays.push({ at, line })
    if (!rule) return
    if (line.startsWith('**Rule (STE):** ')) rule.ste += 1
    if (line.startsWith('**Reason:** ')) rule.reason += 1
    if (line.startsWith('**In plain words:** ')) rule.plain += 1
    const status = line.match(/^_(In force|Open): .*Source: .+_$/)
    if (status) {
      rule.status = status[1]
      rule.notBuilt = /not built yet/.test(line)
    }
  })
  return { rules, pointers, strays, wip, deadWords, scripts }
}

/** Phrases that must not come back, with the reason the check prints. */
const DEAD_WORDS = [
  [
    'from the merge of this rule book',
    'the merge was on 14 Dec 2026: write "now (since 14 Dec)"',
  ],
  ['analyze check', 'no analyze check exists: name the check that really runs'],
]

/** The licence notes (section S13) are the only rules without a Reason line. */
const needsReason = (id) => !id.startsWith('L')

/**
 * Compares the two. Returns the list of failures (empty when all holds).
 * `exists` says whether a path from the repository root exists.
 */
export function check(
  inventory,
  book,
  exists = (path) => existsSync(join(root, path)),
) {
  const failures = []
  const known = new Map(inventory.map((row) => [row.id, row]))

  for (const row of inventory) {
    const [first, ...others] = row.sections
    const mine = book.rules.filter((rule) => rule.id === row.id)
    if (row.dropped) {
      if (mine.length)
        failures.push(`${row.id}: is dropped in the inventory, but is a rule`)
      if (book.pointers.some((pointer) => pointer.id === row.id))
        failures.push(
          `${row.id}: is dropped in the inventory, but has a pointer`,
        )
      continue
    }
    if (mine.length !== 1) {
      failures.push(`${row.id}: is a rule ${mine.length} times, must be 1`)
      continue
    }
    const rule = mine[0]
    if (rule.section !== first)
      failures.push(
        `${row.id}: rule is in ${rule.section}, its first section is ${first}`,
      )
    if (rule.ste !== 1) failures.push(`${row.id}: needs one "Rule (STE)" line`)
    if (needsReason(row.id) && rule.reason !== 1)
      failures.push(`${row.id}: needs one "Reason" line`)
    if (rule.plain !== 1)
      failures.push(`${row.id}: needs one "In plain words" line`)
    if (!rule.status)
      failures.push(`${row.id}: needs an "In force" or "Open" line with Source`)
    if (row.open !== (rule.status === 'Open'))
      failures.push(
        `${row.id}: inventory says ${row.open ? 'Open' : 'decided'}, the book marks it "${rule.status}"`,
      )

    const points = book.pointers.filter((pointer) => pointer.id === row.id)
    for (const section of others) {
      const here = points.filter((pointer) => pointer.section === section)
      if (here.length !== 1)
        failures.push(
          `${row.id}: has ${here.length} pointers in ${section}, must be 1`,
        )
    }
    for (const pointer of points) {
      if (!others.includes(pointer.section))
        failures.push(
          `${row.id}: pointer on line ${pointer.at} is in ${pointer.section}, which the inventory does not list as its second section`,
        )
    }
  }

  for (const rule of book.rules)
    if (!known.has(rule.id))
      failures.push(
        `${rule.id}: rule on line ${rule.at} is not in the inventory`,
      )
  for (const pointer of book.pointers)
    if (!known.has(pointer.id))
      failures.push(
        `${pointer.id}: pointer on line ${pointer.at} is not in the inventory`,
      )
  const wip = book.wip ?? []
  for (const rule of book.rules) {
    const want =
      rule.status === 'Open' ? 'open' : rule.notBuilt ? 'built' : null
    const listed = wip.filter((entry) => entry.id === rule.id)
    if (want && listed.length !== 1)
      failures.push(
        `${rule.id}: is ${want === 'open' ? 'Open' : 'not built yet'} and is listed ${listed.length} times in "Work in progress", must be 1`,
      )
    for (const entry of listed) {
      if (!want)
        failures.push(
          `${rule.id}: "Work in progress" line ${entry.at} lists a rule that is neither Open nor not built yet`,
        )
      else if (entry.list !== want)
        failures.push(
          `${rule.id}: "Work in progress" line ${entry.at} is in the wrong list (must be under "${want === 'open' ? 'Still open' : 'Decided'}")`,
        )
    }
  }
  for (const entry of wip)
    if (!book.rules.some((rule) => rule.id === entry.id))
      failures.push(
        `${entry.id}: "Work in progress" line ${entry.at} names no rule of the book`,
      )
  for (const dead of book.deadWords ?? [])
    failures.push(`line ${dead.at}: "${dead.words}": ${dead.why}`)
  for (const named of book.scripts ?? [])
    if (!exists(named.path))
      failures.push(
        `line ${named.at}: names ${named.path}, which does not exist`,
      )
  for (const stray of book.strays)
    failures.push(
      `line ${stray.at}: an [ID] tag outside a rule heading or a pointer line`,
    )
  return failures
}

function main() {
  const inventory = readInventory(readFileSync(inventoryPath, 'utf8'))
  const book = readBook(readFileSync(bookPath, 'utf8'))
  const failures = check(inventory, book)
  const twoSections = inventory.filter((row) => row.sections.length > 1)

  console.log(`Inventory rows: ${inventory.length}`)
  console.log(`Rules in the book: ${book.rules.length}`)
  console.log(
    `Rows with a second section: ${twoSections.length}; pointers in the book: ${book.pointers.length}`,
  )
  console.log(
    `Marked "later" in the inventory: ${inventory.filter((row) => row.later).length}; open: ${inventory
      .filter((row) => row.open)
      .map((row) => row.id)
      .join(', ')}`,
  )
  const perSection = new Map()
  for (const rule of book.rules)
    perSection.set(rule.section, (perSection.get(rule.section) ?? 0) + 1)
  console.log(
    `Work in progress lines: ${book.wip.length} (open ${book.wip.filter((entry) => entry.list === 'open').length}, not built yet ${book.wip.filter((entry) => entry.list === 'built').length})`,
  )
  console.log(
    'Rules per section: ' +
      [...perSection].map(([name, count]) => `${name} ${count}`).join(', '),
  )
  if (inventory.length === 0) failures.push('the inventory has no rows')
  if (failures.length === 0) {
    console.log(
      'PASS: every inventory ID that is not dropped is a rule exactly once, in its first section, with its Reason line (licence notes exempt); pointers only where the inventory lists a second section; "Work in progress" lists every Open and every not-built rule, and nothing else; no dead words; every named script exists.',
    )
    return
  }
  console.log(`FAIL: ${failures.length} problem(s)`)
  for (const failure of failures) console.log(`- ${failure}`)
  process.exitCode = 1
}

if (isMain(import.meta.url)) main()
