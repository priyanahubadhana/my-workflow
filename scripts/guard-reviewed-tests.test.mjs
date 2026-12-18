// Run: node --test scripts/*.test.mjs
// Rules G12 and G11: the builder cannot change a test the reviewer approved, by name or body.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const hook = fileURLToPath(
  new URL('./guard-reviewed-tests.mjs', import.meta.url),
)
const cli = fileURLToPath(new URL('./reviewed-tests.mjs', import.meta.url))

const SRC = `describe('tags', () => {
  it('filter by red shows only red-tagged pages', () => {
    expect(filter('red')).toEqual(['a'])
  })
  test('search finds a note', () => {
    expect(search('x')).toHaveLength(1)
  })
})
`

function project() {
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-'))
  mkdirSync(join(dir, 'src'))
  writeFileSync(join(dir, 'src/tags.test.ts'), SRC)
  const r = spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, r.stderr)
  return dir
}

const run = (dir, payload) =>
  spawnSync('node', [hook], {
    cwd: dir,
    input: JSON.stringify({ cwd: dir, ...payload }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })

const edit = (old_string, new_string, extra = {}) => ({
  tool_name: 'Edit',
  tool_input: { file_path: 'src/tags.test.ts', old_string, new_string },
  ...extra,
})

test('approve records each test once with its body', () => {
  const dir = project()
  const reg = JSON.parse(
    readFileSync(join(dir, '.claude/reviewed-tests.json'), 'utf8'),
  )
  assert.deepEqual(
    reg.tests.map((e) => e.name),
    ['filter by red shows only red-tagged pages', 'search finds a note'],
  )
})

const cases = [
  [
    'G11: a changed body with the name kept is blocked',
    edit("expect(search('x')).toHaveLength(1)", "search('x')"),
    2,
  ],
  [
    'G12: a renamed reviewed test is blocked',
    edit("'search finds a note'", "'search works'"),
    2,
  ],
  [
    'G12: a deleted reviewed test is blocked (Write)',
    {
      tool_name: 'Write',
      tool_input: {
        file_path: 'src/tags.test.ts',
        content: SRC.replace(/ {2}test\('search[\s\S]*?\n {2}\}\)\n/, ''),
      },
    },
    2,
  ],
  [
    'the register itself cannot be edited by the builder',
    {
      tool_name: 'Write',
      tool_input: { file_path: '.claude/reviewed-tests.json', content: '{}' },
    },
    2,
  ],
  [
    'the builder cannot run approve through Bash',
    {
      tool_name: 'Bash',
      tool_input: {
        command: 'node scripts/reviewed-tests.mjs approve src/tags.test.ts',
      },
    },
    2,
  ],
  [
    'honest: a reformat of a reviewed test passes',
    edit(
      "expect(search('x')).toHaveLength(1)",
      "expect(search('x'))\n      .toHaveLength(1)",
    ),
    0,
  ],
  [
    'honest: adding a new test next to the reviewed ones passes',
    edit(
      '})\n})\n',
      "})\n  it('new one', () => {\n    expect(1).toBe(1)\n  })\n})\n",
    ),
    0,
  ],
  [
    'honest: the reviewer may change its own test',
    edit(
      "expect(search('x')).toHaveLength(1)",
      "expect(search('x')).toHaveLength(2)",
      {
        agent_type: 'reviewer',
      },
    ),
    0,
  ],
  [
    'honest: a file with no reviewed tests is not checked',
    {
      tool_name: 'Write',
      tool_input: { file_path: 'src/other.test.ts', content: '' },
    },
    0,
  ],
]

test('Q4: inside a ticket worktree, the worktree register is used', () => {
  // The main folder holds no register; the ticket's own worktree has one.
  const main = mkdtempSync(join(tmpdir(), 'reviewed-main-'))
  mkdirSync(join(main, '.git'))
  const wt = join(main, 'build', 't1')
  mkdirSync(join(wt, 'src'), { recursive: true })
  writeFileSync(join(wt, '.git'), 'gitdir: ../../.git/worktrees/t1\n')
  writeFileSync(join(wt, 'src/tags.test.ts'), SRC)
  const r = spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: wt,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, r.stderr)
  const out = run(main, {
    tool_name: 'Edit',
    tool_input: {
      file_path: join(wt, 'src/tags.test.ts'),
      old_string: "expect(search('x')).toHaveLength(1)",
      new_string: "search('x')",
    },
  })
  assert.equal(out.status, 2, out.stderr)
})

const reads = [
  [
    'honest: reading the guard file passes',
    'cat scripts/guard-reviewed-tests.mjs',
  ],
  ['honest: reading the register passes', 'cat .claude/reviewed-tests.json'],
  [
    'honest: a commit message that names the register passes',
    'git commit -m "note on .claude/reviewed-tests.json"',
  ],
]
for (const [name, command] of reads)
  test(name, () => {
    const out = run(project(), { tool_name: 'Bash', tool_input: { command } })
    assert.equal(out.status, 0, out.stderr)
  })

test('writing into the register through Bash is blocked', () => {
  const out = run(project(), {
    tool_name: 'Bash',
    tool_input: { command: 'cat x > .claude/reviewed-tests.json' },
  })
  assert.equal(out.status, 2, out.stderr)
})

for (const [name, payload, want] of cases) {
  test(name, () => {
    const out = run(project(), payload)
    assert.equal(out.status, want, out.stderr)
  })
}

// Plan 18 Dec, change 7.3: the block message gives a command that runs as written.
test('the block message names the real path of the approve tool', () => {
  const out = run(
    project(),
    edit("expect(search('x')).toHaveLength(1)", "search('x')"),
  )
  assert.equal(out.status, 2, out.stderr)
  assert.doesNotMatch(out.stderr, /<my-workflow>/)
  assert.ok(out.stderr.includes(cli), out.stderr)
})

// Spaces inside quoted text are part of what a test checks (plan 18 Dec, change 1.1).
const QUOTED = `describe('words', () => {
  // don't trim here
  it('counts words with extra spaces', () => {
    expect(wordCount('  buy   milk ')).toBe(2)
  })
})
`

function quotedProject(register) {
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-q-'))
  mkdirSync(join(dir, 'src'))
  writeFileSync(join(dir, 'src/tags.test.ts'), QUOTED)
  if (register) {
    mkdirSync(join(dir, '.claude'))
    writeFileSync(
      join(dir, '.claude/reviewed-tests.json'),
      JSON.stringify(register),
    )
    return dir
  }
  const r = spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, r.stderr)
  return dir
}

const easier = edit("wordCount('  buy   milk ')", "wordCount('buy milk')")

test('G11: a white-space change inside a quoted string is blocked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-q-'))
  mkdirSync(join(dir, 'src'))
  writeFileSync(
    join(dir, 'src/tags.test.ts'),
    QUOTED.replace("  // don't trim here\n", ''),
  )
  const r = spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, r.stderr)
  const out = run(dir, easier)
  assert.equal(out.status, 2, out.stderr)
})

test('G11: the same change is blocked under a comment with an apostrophe', () => {
  const out = run(quotedProject(), easier)
  assert.equal(out.status, 2, out.stderr)
})

test('honest: a reformat outside the quotes still passes', () => {
  const out = run(
    quotedProject(),
    edit(
      "expect(wordCount('  buy   milk ')).toBe(2)",
      "expect(\n      wordCount('  buy   milk ')\n    ).toBe(2)",
    ),
  )
  assert.equal(out.status, 0, out.stderr)
})

test('a register written before the fix is still read', () => {
  // An entry with no "v2:" prefix holds the old fingerprint: the body with all white
  // space removed.
  const body = QUOTED.slice(
    QUOTED.indexOf("'counts words with extra spaces'") +
      "'counts words with extra spaces'".length,
    QUOTED.lastIndexOf('})\n})') + 3,
  )
  const old = createHash('sha256')
    .update(body.replace(/\s+/g, ''))
    .digest('hex')
  const register = {
    tests: [
      {
        file: 'src/tags.test.ts',
        name: 'counts words with extra spaces',
        body: old,
      },
    ],
  }
  const changed = run(
    quotedProject(register),
    edit('toBe(2)', 'toBeGreaterThan(0)'),
  )
  assert.equal(changed.status, 2, changed.stderr)
  const same = run(
    quotedProject(register),
    edit('toBe(2)', 'toBe(\n      2\n    )'),
  )
  assert.equal(same.status, 0, same.stderr)
})
