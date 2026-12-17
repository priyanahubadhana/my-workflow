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
    'docs/features/tags.md': '# Tags\n\n## Change in progress\n',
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
