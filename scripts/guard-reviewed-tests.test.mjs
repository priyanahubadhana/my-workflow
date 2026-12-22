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

// Beginner test, 18 Dec 2026, problem 10: the cases of a test can sit outside its body, in
// a table that a loop walks or in the list given to `test.each`. A cut or changed row of an
// approved test is a change of that test.
const LOOP = `import test from 'node:test'
import assert from 'node:assert/strict'
const rows = [
  [10, 2, 5],
  [9, 3, 3],
  [10, 3, 3.33],
]
for (const [total, people, each] of rows) {
  test(\`split \${total} by \${people}\`, () => {
    assert.equal(split(total, people), each)
  })
}
`
const EACH = `test.each([
  [1, 1, 2],
  [2, 2, 4],
])('adds %i and %i', (a, b, want) => {
  expect(a + b).toBe(want)
})
`
const EACH_NAMED = `const sums = [
  [1, 1, 2],
  [2, 2, 4],
]
test.each(sums)('adds %i and %i', (a, b, want) => {
  expect(a + b).toBe(want)
})
`
const FOR_EACH = `const cases = { empty: ['', 0], two: ['buy milk', 2] }
Object.entries(cases).forEach(([name, [text, want]]) => {
  it(\`counts \${name}\`, () => {
    expect(wordCount(text)).toBe(want)
  })
})
`

function tableProject(src) {
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-t-'))
  mkdirSync(join(dir, 'src'))
  writeFileSync(join(dir, 'src/tags.test.ts'), src)
  const r = spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, r.stderr)
  return { dir, said: r.stdout }
}

const tableCases = [
  [
    'G11: a row cut from the table of a reviewed test is blocked',
    LOOP,
    edit('  [9, 3, 3],\n  [10, 3, 3.33],\n', ''),
    2,
  ],
  [
    'G11: a changed row of the table is blocked',
    LOOP,
    edit('[10, 3, 3.33]', '[10, 3, 3]'),
    2,
  ],
  [
    'G11: a loop that walks fewer rows is blocked',
    LOOP,
    edit('of rows)', 'of rows.slice(0, 1))'),
    2,
  ],
  [
    'honest: a reformat of the table passes',
    LOOP,
    edit(
      '  [10, 2, 5],\n  [9, 3, 3],\n  [10, 3, 3.33],\n',
      '  [10, 2, 5], [9, 3, 3],\n  [10, 3, 3.33],\n',
    ),
    0,
  ],
  [
    'honest: a new test next to a table test passes',
    LOOP,
    edit(
      '  })\n}\n',
      "  })\n}\ntest('one person pays all', () => {\n  assert.equal(split(7, 1), 7)\n})\n",
    ),
    0,
  ],
  [
    'G11: a row cut from the list of test.each is blocked',
    EACH,
    edit('  [2, 2, 4],\n', ''),
    2,
  ],
  [
    'G11: a row cut from a named list of test.each is blocked',
    EACH_NAMED,
    edit('  [2, 2, 4],\n', ''),
    2,
  ],
  [
    'G11: a case cut from a table that forEach walks is blocked',
    FOR_EACH,
    edit(", two: ['buy milk', 2]", ''),
    2,
  ],
]
for (const [name, src, payload, want] of tableCases)
  test(name, () => {
    const out = run(tableProject(src).dir, payload)
    assert.equal(out.status, want, out.stderr)
  })

test('a test from test.each is in the register', () => {
  const { dir } = tableProject(EACH)
  const reg = JSON.parse(
    readFileSync(join(dir, '.claude/reviewed-tests.json'), 'utf8'),
  )
  assert.deepEqual(
    reg.tests.map((e) => e.name),
    ['adds %i and %i'],
  )
})

test('the block message says that the table changed, not the body', () => {
  const out = run(tableProject(LOOP).dir, edit('[10, 3, 3.33]', '[10, 3, 3]'))
  assert.match(
    out.stderr,
    /changes the cases \(the table\) of the reviewed test/,
  )
})

test('approve says so when the cases can come from another file', () => {
  const { said } = tableProject(
    LOOP.replace(
      /const rows = \[[\s\S]*?\n\]\n/,
      "import { rows } from './rows.js'\n",
    ),
  )
  assert.match(
    said,
    /NOTE {3}src\/tags\.test\.ts: 1 test here takes its cases from outside its own body/,
  )
  assert.match(said, /a list that comes from another file \(\.\/rows\.js\)/)
})

// Review of the final plan, 19 Dec 2026: a fingerprint of the written list alone was easy to
// get around. A test that takes its cases from outside its own body is now fingerprinted
// with everything in its file that is not a plain test, so each of these is a change.
const TS_LOOP = LOOP.replace('const rows = [', 'const rows: number[][] = [')
const COUNTED = `const rows = [
  [1, 1, 2],
  [2, 2, 4],
]
for (let i = 0; i < rows.length; i++) {
  const [a, b, want] = rows[i]
  test('adds row ' + i, () => {
    expect(a + b).toBe(want)
  })
}
`
const NAMED = `const rows = [
  ['one', 1],
  ['two', 2],
]
for (const [name, want] of rows) {
  test(name, () => {
    expect(count(name)).toBe(want)
  })
}
`
const TEMPLATE_EACH =
  "test.each`\n  a    | b    | want\n  ${1} | ${1} | ${2}\n  ${2} | ${2} | ${4}\n`('adds $a and $b', ({ a, b, want }) => {\n  expect(a + b).toBe(want)\n})\n"
const aroundCases = [
  [
    'a list cut short after it is written (.slice)',
    LOOP,
    edit('  [10, 3, 3.33],\n]\n', '  [10, 3, 3.33],\n].slice(0, 1)\n'),
  ],
  [
    'a list cut short by a later line (length = 1)',
    LOOP,
    edit('for (const [total', 'rows.length = 1\nfor (const [total'),
  ],
  [
    'a loop that skips cases (continue)',
    LOOP,
    edit('of rows) {\n', 'of rows) {\n  if (total !== 10) continue\n'),
  ],
  [
    'a loop put inside a condition that is never true',
    LOOP,
    edit('for (const [total', 'if (false)\nfor (const [total'),
  ],
  [
    'a shorter list with the same name in an inner block',
    LOOP,
    edit(
      'for (const [total',
      '{\nconst rows = [[10, 2, 5]]\nfor (const [total',
    ),
  ],
  [
    'a row cut from a list with a type note (TypeScript)',
    TS_LOOP,
    edit('  [9, 3, 3],\n', ''),
  ],
  [
    'a row cut from a list that a counting loop walks',
    COUNTED,
    edit('  [2, 2, 4],\n', ''),
  ],
  [
    'a row cut when the title is a name, not quoted text',
    NAMED,
    edit("  ['two', 2],\n", ''),
  ],
  [
    'a row cut from a test.each table written as a template',
    TEMPLATE_EACH,
    edit('  ${2} | ${2} | ${4}\n', ''),
  ],
]
for (const [name, src, payload] of aroundCases)
  test(`G11: ${name} is blocked`, () => {
    const out = run(tableProject(src).dir, payload)
    assert.equal(out.status, 2, out.stderr)
  })

test('a test whose title is a name is in the register, and approve counts it', () => {
  const { dir, said } = tableProject(NAMED)
  const reg = JSON.parse(
    readFileSync(join(dir, '.claude/reviewed-tests.json'), 'utf8'),
  )
  assert.equal(reg.tests.length, 1)
  assert.match(said, /approved 1 tests in src\/tags\.test\.ts/)
})

test('honest: a plain test in a describe block may get a plain neighbour', () => {
  const src = `describe('tags', () => {
  test('one', () => {
    expect(1).toBe(1)
  })
})
${LOOP}`
  const out = run(
    tableProject(src).dir,
    edit(
      "  test('one', () => {\n    expect(1).toBe(1)\n  })\n",
      "  test('one', () => {\n    expect(1).toBe(1)\n  })\n  test('two', () => {\n    expect(2).toBe(2)\n  });\n",
    ),
  )
  assert.equal(out.status, 0, out.stderr)
})

// A folder or file named .git below the project must not hide the register, and Windows reads
// a path in any letter case as the same file.
test('a made-up .git in the test folder does not free a reviewed test', () => {
  const dir = project()
  mkdirSync(join(dir, 'src/.git'))
  const out = run(dir, edit("expect(search('x')).toHaveLength(1)", ''))
  assert.equal(out.status, 2, out.stderr)
})

test('the register and a reviewed file are the same in any letter case', () => {
  const dir = project()
  const reg = run(dir, {
    tool_name: 'Write',
    tool_input: { file_path: '.claude/Reviewed-Tests.json', content: '{}' },
  })
  assert.equal(reg.status, 2, reg.stderr)
  const file = run(dir, {
    tool_name: 'Write',
    tool_input: { file_path: 'src/Tags.test.ts', content: '// empty\n' },
  })
  assert.equal(file.status, 2, file.stderr)
})

// Windows ends lines with CRLF and GitHub with LF; the text of a template literal and a
// `//` comment in a table both cross a line end (photo-cleaner, 21 Dec 2026).
const LINES = [
  "test('reads two lines', () => {",
  '  assert.equal(read(`one',
  'two`), 2)',
  '})',
  'for (const [name, n] of [',
  "  ['a', 1], // the first",
  "  ['b', 2],",
  ']) test(name, () => assert.equal(read(name), n))',
  '',
]
const [LF, CRLF] = [LINES.join('\n'), LINES.join('\r\n')]

for (const [from, approved, to, now] of [
  ['Windows', CRLF, 'GitHub', LF],
  ['GitHub', LF, 'Windows', CRLF],
])
  test(`tests approved on ${from} are the same tests on ${to}`, async () => {
    const { problems } = await import('./reviewed-tests.mjs')
    const dir = mkdtempSync(join(tmpdir(), 'reviewed-eol-'))
    writeFileSync(join(dir, 'a.test.mjs'), approved)
    const r = spawnSync('node', [cli, 'approve', 'a.test.mjs'], {
      cwd: dir,
      encoding: 'utf8',
    })
    assert.equal(r.status, 0, r.stderr)
    const { tests } = JSON.parse(
      readFileSync(join(dir, '.claude/reviewed-tests.json'), 'utf8'),
    )
    assert.equal(tests.length, 2)
    assert.deepEqual(problems(tests, now), [])
    // A real change is still caught, on either side.
    assert.equal(problems(tests, now.replace('), 2)', '), 3)')).length, 1)
    assert.equal(problems(tests, now.replace("['b', 2]", '')).length, 1)
  })

test('a register made on Windows before this fix is still read', async () => {
  const { problems, squeeze } = await import('./reviewed-tests.mjs')
  const body = CRLF.slice(
    CRLF.indexOf("'reads two lines'") + "'reads two lines'".length,
    CRLF.indexOf('})') + 2,
  )
  const sha = createHash('sha256')
    .update(JSON.stringify([squeeze(body)]))
    .digest('hex')
  const old = [{ name: 'reads two lines', body: `v3:${sha}` }]
  for (const now of [LF, CRLF]) {
    assert.deepEqual(problems(old, now), [])
    assert.equal(problems(old, now.replace('), 2)', '), 3)')).length, 1)
  }
})

test('a register written with the body-only fingerprint (v2) is still read', async () => {
  const { squeeze } = await import('./reviewed-tests.mjs')
  const body = SRC.slice(
    SRC.indexOf("'search finds a note'") + "'search finds a note'".length,
    SRC.lastIndexOf('})\n})') + 2,
  )
  const v2 = `v2:${createHash('sha256').update(squeeze(body)).digest('hex')}`
  const dir = mkdtempSync(join(tmpdir(), 'reviewed-v2-'))
  mkdirSync(join(dir, 'src'))
  mkdirSync(join(dir, '.claude'))
  writeFileSync(join(dir, 'src/tags.test.ts'), SRC)
  writeFileSync(
    join(dir, '.claude/reviewed-tests.json'),
    JSON.stringify({
      tests: [
        { file: 'src/tags.test.ts', name: 'search finds a note', body: v2 },
      ],
    }),
  )
  const changed = run(dir, edit('toHaveLength(1)', 'toHaveLength(2)'))
  assert.equal(changed.status, 2, changed.stderr)
  const same = run(
    dir,
    edit('toHaveLength(1)', 'toHaveLength(\n      1\n    )'),
  )
  assert.equal(same.status, 0, same.stderr)
})

// Rule G02 (D-0033): an approved test may go on the owner's yes. The reviewer can only look at
// a removal that is there, so the edit that takes the test out, and nothing else, passes here.
// The replay of the pull request waits for the reviewer (replay-guards.test.mjs).
const SEARCH = `  test('search finds a note', () => {
    expect(search('x')).toHaveLength(1)
  })
`
const WENT = `  // test-guard-reason: removed test "search finds a note": the owner said yes on 23 Dec 2026
`
const approve = (dir) =>
  spawnSync('node', [cli, 'approve', 'src/tags.test.ts'], {
    cwd: dir,
    encoding: 'utf8',
  })

test('G02: an edit that only takes an approved test out, with its line, passes', () => {
  assert.equal(run(project(), edit(SEARCH, WENT)).status, 0)
  const whole = run(project(), {
    tool_name: 'Write',
    tool_input: {
      file_path: 'src/tags.test.ts',
      content: SRC.replace(SEARCH, WENT),
    },
  })
  assert.equal(whole.status, 0, whole.stderr)
  // A comment above the test may go with it, also in a file with Windows line ends.
  const noted = SRC.replace(SEARCH, `  // Lesson 7\n${SEARCH}`)
  const { dir } = tableProject(noted.replace(/\n/g, '\r\n'))
  const out = run(dir, edit(`  // Lesson 7\n${SEARCH}`, WENT))
  assert.equal(out.status, 0, out.stderr)
})

test('G02: without its line, or with any other change, an approved test stays', () => {
  const bare = run(project(), edit(SEARCH, ''))
  assert.equal(bare.status, 2)
  assert.match(bare.stderr, /removes or renames the reviewed test "search/)
  assert.doesNotMatch(bare.stderr, /does nothing else/)

  for (const [name, more] of [
    ['a changed neighbour', SRC.replace("['a']", "['b']")],
    ['a space in a quoted text', SRC.replace("'red')", "' red')")],
    ['code beside the tests', `const x = 1\n${SRC}`],
  ]) {
    const out = run(project(), {
      tool_name: 'Write',
      tool_input: {
        file_path: 'src/tags.test.ts',
        content: more.replace(SEARCH, WENT),
      },
    })
    assert.equal(out.status, 2, name)
    assert.match(out.stderr, /passes here when the edit does nothing else/)
  }
})

test('G02: a table test beside it does not stop the removal', () => {
  const plain = `test('one pays all', () => {\n  assert.equal(split(7, 1), 7)\n})\n`
  const line = `// test-guard-reason: removed test "one pays all": the owner said yes on 23 Dec 2026\n`
  const out = run(tableProject(LOOP + plain).dir, edit(plain, line))
  assert.equal(out.status, 0, out.stderr)
  // The table test itself may go too, and a cut row beside a removal is still a change.
  const table = LOOP.slice(LOOP.indexOf('  test('), LOOP.lastIndexOf('}\n'))
  const gone = `  // test-guard-reason: removed test "split \${total} by \${people}": the owner said yes to it\n`
  assert.equal(run(tableProject(LOOP).dir, edit(table, gone)).status, 0)
  const cut = run(tableProject(LOOP + plain).dir, {
    tool_name: 'Write',
    tool_input: {
      file_path: 'src/tags.test.ts',
      content: LOOP.replace('  [9, 3, 3],\n', '') + line,
    },
  })
  assert.equal(cut.status, 2)
})

test('G02: after the removal, the next change waits for the new look of the reviewer', () => {
  const dir = project()
  writeFileSync(join(dir, 'src/tags.test.ts'), SRC.replace(SEARCH, WENT))
  const more = edit(
    WENT,
    `${WENT}  test('new', () => {\n    expect(1).toBe(1)\n  })\n`,
  )
  const before = run(dir, more)
  assert.equal(before.status, 2)
  assert.match(before.stderr, /ask the reviewer for a new look/)
  assert.equal(approve(dir).status, 0)
  const after = run(dir, more)
  assert.equal(after.status, 0, after.stderr)
})

test('G11: a change over two lines is seen in a file with Windows line ends', () => {
  const { dir } = tableProject(SRC.replace(/\n/g, '\r\n'))
  const out = run(
    dir,
    edit(
      "note', () => {\n    expect(search('x')).toHaveLength(1)",
      "note', () => {\n    search('x')",
    ),
  )
  assert.equal(out.status, 2)
})

test('G11: a change made in every place at once is seen in the second place too', () => {
  const twice = SRC.replace(
    "describe('tags'",
    "const one = [1]\ndescribe('tags'",
  ).replace('toHaveLength(1)', 'toEqual([1])')
  const { dir } = tableProject(twice)
  const out = run(
    dir,
    edit('[1]', '[]', {
      tool_input: {
        file_path: 'src/tags.test.ts',
        old_string: '[1]',
        new_string: '[]',
        replace_all: true,
      },
    }),
  )
  assert.equal(out.status, 2)
  assert.match(out.stderr, /body of the reviewed test "search finds a note"/)
})
