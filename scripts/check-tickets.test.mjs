// Run: node --test scripts/*.test.mjs
// Rule P04: the link check for tickets saved as files.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./check-tickets.mjs', import.meta.url))

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-tickets-'))
  const base = {
    'docs/approved/tags.png': 'png',
    'docs/design/approved-pictures.txt':
      '# approved pictures\ndocs/approved/**\n',
    'docs/features/tags.md':
      '# Tags\n\n## Change in progress: tag field\n\nSize: small (one part).\n',
  }
  for (const [f, body] of Object.entries({ ...base, ...files })) {
    if (body === null) continue
    mkdirSync(dirname(join(dir, f)), { recursive: true })
    writeFileSync(join(dir, f), body)
  }
  return dir
}

const ticket = (lines) =>
  `# 01: Tag field\n\n${lines.join('\n\n')}\n\n## Proof\n\n- [ ] Unit\n`
const T = '.scratch/tags/issues/01-tag-field.md'
const GOOD = [
  '**Status:** ready-for-agent',
  '**Blocked by:** None (can start immediately)',
  '**Picture:** docs/approved/tags.png',
  '**Source:** [the box](docs/features/tags.md#change-in-progress)',
  '**Files:** filled in by the manager at hand-out',
]

const run = (dir) => spawnSync('node', [script], { cwd: dir, encoding: 'utf8' })

test('a project with no .scratch folder passes quietly', () => {
  const r = run(project({}))
  assert.equal(r.status, 0)
  assert.match(r.stdout, /ok, 0 open/)
})

test('an open ticket whose links exist passes', () => {
  const r = run(project({ [T]: ticket(GOOD) }))
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /ok, 1 open/)
})

test('a moved picture fails and names the path', () => {
  const lines = GOOD.map((l) => l.replace('tags.png', 'tags-old.png'))
  const r = run(project({ [T]: ticket(lines) }))
  assert.equal(r.status, 1)
  assert.match(
    r.stderr,
    /Picture: docs\/approved\/tags-old\.png does not exist/,
  )
})

test('a missing Source line fails', () => {
  const r = run(
    project({ [T]: ticket(GOOD.filter((l) => !l.includes('Source'))) }),
  )
  assert.equal(r.status, 1)
  assert.match(r.stderr, /no Source: line/)
})

test('Picture: none passes for a ticket with no screen change', () => {
  const lines = GOOD.map((l) =>
    l.startsWith('**Picture') ? '**Picture:** none (no screen change)' : l,
  )
  assert.equal(run(project({ [T]: ticket(lines) })).status, 0)
})

test('a claimed ticket with Files still the placeholder fails', () => {
  const lines = GOOD.map((l) => l.replace('ready-for-agent', 'claimed'))
  const r = run(project({ [T]: ticket(lines) }))
  assert.equal(r.status, 1)
  assert.match(r.stderr, /claimed, but Files: is not filled in/)
})

test('a claimed ticket with Files filled in passes', () => {
  const lines = GOOD.map((l) =>
    l
      .replace('ready-for-agent', 'claimed')
      .replace('filled in by the manager at hand-out', 'src/tags/TagField.tsx'),
  )
  assert.equal(run(project({ [T]: ticket(lines) })).status, 0)
})

test('a resolved ticket is skipped, even with a broken link', () => {
  const lines = GOOD.map((l) =>
    l.replace('ready-for-agent', 'resolved').replace('tags.png', 'gone.png'),
  )
  const r = run(project({ [T]: ticket(lines) }))
  assert.equal(r.status, 0, r.stderr)
  assert.match(r.stdout, /ok, 0 open/)
})

test("Matt's plain form without bold is read too", () => {
  const lines = GOOD.map((l) => l.replace(/\*\*/g, ''))
  const bad = lines.map((l) => l.replace('tags.md', 'gone.md'))
  assert.equal(run(project({ [T]: ticket(lines) })).status, 0)
  assert.equal(run(project({ [T]: ticket(bad) })).status, 1)
})

// The picture lock (rule G06): a ticket's picture must be on the approved-pictures list,
// so that the guard protects it (gap 3 of the build skill design, rule P24).
const LIST = 'docs/design/approved-pictures.txt'

test('a picture that is not on the approved list fails and names the fix', () => {
  const r = run(
    project({ [T]: ticket(GOOD), [LIST]: 'docs/approved/other.png\n' }),
  )
  assert.equal(r.status, 1)
  assert.match(
    r.stderr,
    /docs\/approved\/tags\.png is not in docs\/design\/approved-pictures\.txt/,
  )
})

test('a picture with no approved list at all fails', () => {
  const r = run(project({ [T]: ticket(GOOD), [LIST]: null }))
  assert.equal(r.status, 1)
  assert.match(r.stderr, /approved-pictures\.txt is missing/)
})

test('Picture: none needs no approved list', () => {
  const lines = GOOD.map((l) =>
    l.startsWith('**Picture:**') ? '**Picture:** none (no screen change)' : l,
  )
  assert.equal(run(project({ [T]: ticket(lines), [LIST]: null })).status, 0)
})

test('a Windows path with backslashes and other letter case passes', () => {
  const lines = GOOD.map((l) =>
    l.replace('docs/approved/tags.png', 'docs\\approved\\tags.png'),
  )
  const r = run(
    project({ [T]: ticket(lines), [LIST]: 'Docs/Approved/*.PNG\r\n' }),
  )
  assert.equal(r.status, 0, r.stderr)
})

test('a picture path written from the ticket folder is matched from the root', () => {
  const lines = GOOD.map((l) =>
    l.replace('docs/approved/tags.png', '../../../docs/approved/tags.png'),
  )
  const r = run(
    project({ [T]: ticket(lines), [LIST]: 'docs/approved/tags.png\n' }),
  )
  assert.equal(r.status, 0, r.stderr)
})

test('a resolved ticket skips the picture lock too', () => {
  const lines = GOOD.map((l) =>
    l.startsWith('**Status:**') ? '**Status:** resolved' : l,
  )
  assert.equal(run(project({ [T]: ticket(lines), [LIST]: null })).status, 0)
})

// Final plan (19 Dec), problem 17: rule P02 wants the size at the top of the plan; a blank
// form line is seen, and the check fails when it was left out.
test('a spec box with no Size line fails, once for each box', () => {
  const T2 = '.scratch/tags/issues/02-tag-list.md'
  const r = run(
    project({
      [T]: ticket(GOOD),
      [T2]: ticket(GOOD),
      'docs/features/tags.md': '# Tags\n\n## Change in progress: tags\n',
    }),
  )
  assert.equal(r.status, 1)
  const hits = r.stderr.match(/has no "Size:" line/g) ?? []
  assert.equal(hits.length, 1, r.stderr)
  assert.match(r.stderr, /docs\/features\/tags\.md/)
})

test('a spec that is not a Change in progress box needs no Size line', () => {
  const lines = GOOD.map((l) =>
    l.startsWith('**Source:**') ? '**Source:** docs/old-spec.md' : l,
  )
  const r = run(
    project({ [T]: ticket(lines), 'docs/old-spec.md': '# Old spec\n' }),
  )
  assert.equal(r.status, 0, r.stderr)
})

// Final plan (19 Dec), problem 12: at the hand-over every ticket is resolved, and the state
// file must not still say that the build is running.
const RESOLVED = GOOD.map((l) =>
  l.startsWith('**Status:**') ? '**Status:** resolved' : l,
)

test('every ticket resolved and the state file still at Build: fails', () => {
  const r = run(
    project({
      [T]: ticket(RESOLVED),
      'docs/STATE.md': '# State\n\nCurrent step: 9 Build\n',
    }),
  )
  assert.equal(r.status, 1)
  assert.match(r.stderr, /docs\/STATE\.md still says "Current step: 9 Build"/)
})

test('every ticket resolved and the state file moved on: passes', () => {
  const r = run(
    project({
      [T]: ticket(RESOLVED),
      'docs/STATE.md': '# State\n\nCurrent step: 12 Release\n',
    }),
  )
  assert.equal(r.status, 0, r.stderr)
})

// Look back of 22 Dec 2026: in photo-cleaner, ticket 10 failed six reviews in a row on one idea.
// After three failed reviews the ticket needs a "Rethink:" line before the next try.
const reviewed = (lines, ...rounds) =>
  `${ticket(lines)}\n## Review rounds\n\n${rounds
    .map((r, i) =>
      r.startsWith('Rethink') || r.startsWith('**Rethink')
        ? `${r}\n`
        : `### Round ${i + 1}: ${r}\n\n1. ${r}: scripts/a.mjs:3 one line.\n`,
    )
    .join('\n')}`
const RETHINK =
  '**Rethink:** a list of banned words can never be complete; allow a short list instead.'

test('three failed reviews with no rethink: fails, names the ticket and what to write', () => {
  const r = run(project({ [T]: reviewed(GOOD, 'fail', 'fail', 'fail') }))
  assert.equal(r.status, 1)
  assert.match(r.stderr, /01-tag-field\.md/)
  assert.match(r.stderr, /3 failed reviews/)
  assert.match(r.stderr, /"Rethink: /)
})

test('two failed reviews need no rethink', () => {
  const r = run(project({ [T]: reviewed(GOOD, 'fail', 'fail') }))
  assert.equal(r.status, 0, r.stderr)
})

test('a rethink after the third failed review opens the way, in bold or plain', () => {
  for (const line of [RETHINK, RETHINK.replace(/\*\*/g, '')]) {
    const r = run(
      project({ [T]: reviewed(GOOD, 'fail', 'fail', 'fail', line, 'fail') }),
    )
    assert.equal(r.status, 0, r.stderr)
  }
})

test('three more failed reviews after a rethink need a new one', () => {
  const r = run(
    project({
      [T]: reviewed(
        GOOD,
        'fail',
        'fail',
        'fail',
        RETHINK,
        'fail',
        'fail',
        'fail',
      ),
    }),
  )
  assert.equal(r.status, 1)
  assert.match(r.stderr, /3 failed reviews/)
})

test('an empty rethink line does not count', () => {
  const r = run(
    project({ [T]: reviewed(GOOD, 'fail', 'fail', 'fail', '**Rethink:**') }),
  )
  assert.equal(r.status, 1)
})

test('the line of the error message, copied but not filled in, does not count', () => {
  const asked = run(
    project({ [T]: reviewed(GOOD, 'fail', 'fail', 'fail') }),
  ).stderr.match(/"(Rethink: <[^"]*>)"/)
  assert.ok(asked)
  for (const line of [
    asked[1],
    `**Rethink:** ${asked[1].slice(9)}`,
    `Rethink: "${asked[1].slice(9)}".`,
    'Rethink: todo',
  ]) {
    const r = run(
      project({ [T]: reviewed(GOOD, 'fail', 'fail', 'fail', line) }),
    )
    assert.equal(r.status, 1, line)
  }
})

test('a round heading with extra words is counted, and one with no result is named', () => {
  const dated = '(21 Dec, 10:30): fail'
  const r = run(
    project({
      [T]: `${ticket(GOOD)}\n### Round 1 ${dated}\n\n### Round 2 - fail\n\n### Round 3: **fail**\n`,
    }),
  )
  assert.equal(r.status, 1)
  assert.match(r.stderr, /3 failed reviews/)
  const open = run(
    project({ [T]: `${ticket(GOOD)}\n### Round 1: see below\n` }),
  )
  assert.equal(open.status, 1)
  assert.match(open.stderr, /"### Round 1: see below"/)
})

test('a rethink written before the third failed review does not count for it', () => {
  const r = run(
    project({ [T]: reviewed([...GOOD, RETHINK], 'fail', 'fail', 'fail') }),
  )
  assert.equal(r.status, 1)
})

test('a passed review starts the count again', () => {
  const r = run(
    project({ [T]: reviewed(GOOD, 'fail', 'fail', 'pass', 'fail') }),
  )
  assert.equal(r.status, 0, r.stderr)
})

test('a resolved ticket with many failed reviews is history', () => {
  const lines = GOOD.map((l) =>
    l.startsWith('**Status:**') ? '**Status:** resolved' : l,
  )
  const r = run(project({ [T]: reviewed(lines, 'fail', 'fail', 'fail') }))
  assert.equal(r.status, 0, r.stderr)
})

test('an open ticket and the state file at Build: passes', () => {
  const r = run(
    project({
      [T]: ticket(GOOD),
      'docs/STATE.md': '# State\n\nCurrent step: 9 Build\n',
    }),
  )
  assert.equal(r.status, 0, r.stderr)
})
