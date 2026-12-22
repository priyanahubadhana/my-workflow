// Run: node --test scripts/*.test.mjs
// Rules G01 and G02 (D-0033): a test goes only with its own new line, and that line excuses
// nothing else. The first part tries the test guard on real files, the second one the reading
// of a test file.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readTests } from './removed-tests.mjs'

const hook = fileURLToPath(new URL('./guard-tests.mjs', import.meta.url))
const FILE = 'tests/words.test.mjs'

const WORD = `test('the page says "one clear title"', () => {
  const t = page()
  assert.match(t, /one clear title/i)
  assert.match(t, /the owner's words/)
})`
const PACE = `test('a late parcel gets a new date', { timeout: 1000 }, () => {
  const plan = next({ days: 3 })
  assert.equal(plan.send, 'later')
  assert.equal(plan.days, 3)
})`
const LAST = `test('nothing is sent twice', () => assert.deepEqual(sent(), []))`
const HELPER = `function near(a, b) {
  assert.ok(Math.abs(a - b) < 1)
}`
const HEAD = `import { test } from 'node:test'
import assert from 'node:assert/strict'
`
const file = (...parts) => [HEAD, ...parts].join('\n') + '\n'
const SRC = file(WORD, '', PACE, '', HELPER, '', LAST)
const line = (title, reason = 'the owner said yes on 23 Dec 2026') =>
  `// test-guard-reason: removed test "${title}": ${reason}`
const GONE = line('the page says "one clear title"')

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'removed-'))
  for (const [f, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, f)), { recursive: true })
    writeFileSync(join(dir, f), body)
  }
  return dir
}
const run = (dir, tool_name, tool_input) =>
  spawnSync('node', [hook], {
    cwd: dir,
    input: JSON.stringify({ cwd: dir, tool_name, tool_input }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })
// One edit of the test file, for each tool that can make it.
const change = (edits, src = SRC) => {
  const dir = project({ [FILE]: src })
  const file_path = join(dir, FILE)
  return edits.length === 1
    ? run(dir, 'Edit', { file_path, ...edits[0] })
    : run(dir, 'MultiEdit', { file_path, edits })
}
const write = (content, src = SRC) => {
  const dir = project({ [FILE]: src })
  return run(dir, 'Write', { file_path: join(dir, FILE), content })
}
const swap = (old_string, new_string) => ({ old_string, new_string })
const passes = (out) => assert.equal(out.status, 0, out.stderr)
const blocks = (out, why) => {
  assert.equal(out.status, 2, 'must be blocked')
  assert.match(out.stderr, why)
}

test('a test goes when its own line comes in its place', () => {
  const out = change([swap(WORD, GONE)])
  passes(out)
  assert.equal(
    out.stdout.trim(),
    'removed test "the page says "one clear title"": the owner said yes on 23 Dec 2026',
  )
})

test('the whole file written without the test, with its line, passes too', () => {
  passes(write(file(GONE, '', PACE, '', HELPER, '', LAST)))
})

test('without its line the test stays, and the message holds the line to write', () => {
  const out = change([swap(WORD + '\n\n', '')])
  blocks(out, /Gone without its own line: "the page says "one clear title""\./)
  assert.match(
    out.stderr,
    /`\/\/ test-guard-reason: removed test "the page says "one clear title"": <who agreed, and why>`/,
  )
  assert.match(out.stderr, /only when the owner approved its removal/)
  assert.doesNotMatch(out.stderr, /on that line \(or the line above\)/)
})

test('a comment line with a star in it does not hide the tests below it', () => {
  // The first line of the test files here. All up to the next star and slash counted as a comment.
  const src = `// Run: node --test scripts/*.test.mjs\n${SRC}const end = /x.*/\n`
  blocks(write(src.replace(WORD, ''), src), /removes assertions/)
  passes(write(src.replace(WORD, GONE), src))
})

for (const [name, text] of [
  [
    'the bare form of the message',
    line('the page says "one clear title"', '<who agreed, and why>'),
  ],
  [
    'a reason of four words',
    line('the page says "one clear title"', 'the owner said yes'),
  ],
  [
    'signs that are no words',
    line('the page says "one clear title"', 'yes - / * - +'),
  ],
  ['another title', line('the page says one clear title')],
  ['only a part of the title', line('the page says')],
  [
    'a reason that names no test',
    '// test-guard-reason: the owner said yes on 23 Dec 2026',
  ],
  [
    'a text that is no comment',
    `const why = '${line('the page says').slice(3)}'`,
  ],
])
  test(`no way out: ${name}`, () => {
    blocks(change([swap(WORD, text)]), /removes assertions/)
  })

test('a line that was there before excuses no new removal', () => {
  const old = file(GONE, '', WORD, '', LAST)
  blocks(change([swap(WORD + '\n', '')], old), /removes assertions/)
  passes(
    change(
      [
        swap(
          WORD,
          line(
            'the page says "one clear title"',
            'it came back, and the owner said no again',
          ),
        ),
      ],
      old,
    ),
  )
})

test('two tests need two lines', () => {
  const both = [swap(WORD, GONE), swap(LAST, '')]
  blocks(change(both), /Gone without its own line: "nothing is sent twice"\./)
  passes(change([both[0], swap(LAST, line('nothing is sent twice'))]))
})

test('two tests with one title need two lines, and the one that stays is known by its text', () => {
  const again = `test('twice', () => assert.equal(1, 1))`
  const other = `test('twice', () => {\n  assert.equal(2, 2)\n  assert.equal(3, 3)\n})`
  const src = file(again, other)
  passes(change([swap(again, line('twice'))], src))
  passes(change([swap(other, line('twice'))], src))
  blocks(change([swap(`${again}\n${other}`, line('twice'))], src), /"twice"/)
  passes(
    change(
      [
        swap(
          `${again}\n${other}`,
          `${line('twice')}\n${line('twice', 'and this one the owner took out too')}`,
        ),
      ],
      src,
    ),
  )
})

test('two tests with one title in two groups: one goes, the other keeps its checks', () => {
  const group = (name, ...checks) => `describe('${name}', () => {
  test('works', () => {
${checks.map((n) => `    assert.equal(${n}, ${n})`).join('\n')}
  })
})`
  const src = file(group('small', 1), group('large', 2, 3))
  const gone = `describe('small', () => {\n  ${line('works')}\n})`
  passes(write(file(gone, group('large', 2, 3)), src))
  blocks(write(file(gone, group('large', 2)), src), /"works" \(2 -> 1\)/)
})

test('two tests in one line stay, because the line of one would take both', () => {
  const src = file(
    `test('a', () => { assert.equal(1, 1) }); test('b', () => { assert.equal(2, 2) })`,
  )
  blocks(write(file(line('a')), src), /removes assertions/)
})

test('code behind the end of a test in the same line does not go with it', () => {
  const own = `test('a', () => {\n  assert.equal(1, 1)\n})`
  const b = `test('b', () => assert.equal(2, 2))`
  const go = (more) =>
    change([swap(own + more, line('a'))], file(own + more, LAST))
  for (const more of [
    `; await ${b}`,
    ` && ${b}`,
    `; /* and */ ${b}`,
    '; assert.equal(total(), 3)',
  ])
    blocks(go(more), /removes assertions/)
  for (const more of [';', '; // why :(', ' /* why :( */']) passes(go(more))
})

// What the line must not excuse.
test('a neighbour that loses a check is seen beside an approved removal', () => {
  const weak = PACE.replace(`  assert.equal(plan.days, 3)\n`, '')
  const out = change([swap(WORD, GONE), swap(PACE, weak)])
  blocks(out, /the test "a late parcel gets a new date" \(2 -> 1\)/)
  assert.match(out.stderr, /No comment lets a single check go/)
  blocks(write(file(GONE, '', weak, '', HELPER, '', LAST)), /\(2 -> 1\)/)
})

test('a new test with more checks does not pay for the neighbour', () => {
  const weak = PACE.replace(`  assert.equal(plan.days, 3)\n`, '')
  const more = `test('new', () => {\n  assert.equal(1, 1)\n  assert.equal(2, 2)\n})`
  blocks(
    change([swap(WORD, GONE), swap(PACE, `${weak}\n\n${more}`)]),
    /the test "a late parcel gets a new date" \(2 -> 1\)/,
  )
})

test('shared code around the tests keeps its checks', () => {
  const hollow = HELPER.replace(
    'assert.ok(Math.abs(a - b) < 1)',
    'return a - b',
  )
  blocks(
    change([swap(WORD, GONE), swap(HELPER, hollow)]),
    /the code outside the tests \(1 -> 0\)/,
  )
})

test('the line is no reason for the code under it', () => {
  const slow = PACE.replace('timeout: 1000', 'timeout: 9000')
  blocks(
    change([swap(`${WORD}\n\n${PACE}`, `${GONE}\n${slow}`)]),
    /raises timeout \(1000 -> 9000\)/,
  )
  blocks(
    change([
      swap(
        `${WORD}\n\n${PACE}`,
        `${GONE}\n${PACE.replace('test(', 'test.skip(')}`,
      ),
    ]),
    /adds \.skip/,
  )
  // Also without a removal: the line says why a test went, not why a limit goes up.
  blocks(
    change([swap(PACE, `${line('a test of old')}\n${slow}`)]),
    /raises timeout/,
  )
})

test('a raised limit is seen beside a removal, also when another test has a higher one', () => {
  const high = `test('long', { timeout: 60000 }, () => assert.equal(1, 1))`
  const slow = PACE.replace('timeout: 1000', 'timeout: 9000')
  const src = file(WORD, '', PACE, '', high)
  blocks(
    change([swap(`${WORD}\n\n${PACE}`, `${GONE}\n\n${slow}`)], src),
    /raises timeout \(1000 -> 9000\)/,
  )
  // Two edits in one call, with the test of the higher limit between them.
  blocks(
    change([swap(WORD, GONE), swap(PACE, slow)], file(WORD, high, PACE)),
    /raises timeout \(1000 -> 9000\)/,
  )
})

test('a removed test with a high limit does not pay for a raised one', () => {
  const slow = PACE.replace('timeout: 1000', 'timeout: 9000')
  const high = `test('long', { timeout: 60000 }, () => assert.equal(1, 1))`
  const src = file(high, PACE)
  blocks(
    change([swap(`${high}\n${PACE}`, `${line('long')}\n\n${slow}`)], src),
    /raises timeout \(1000 -> 9000\)/,
  )
  blocks(write(file(line('long'), '', slow), src), /\(1000 -> 9000\)/)
})

test('a test whose checks turn into its line did not go', () => {
  const hollow = WORD.replace(/\n {2}assert.*/g, '').replace(
    '\n})',
    `\n  ${GONE}\n})`,
  )
  const out = change([swap(WORD, hollow)])
  blocks(out, /removes assertions/)
  assert.match(out.stderr, /No comment lets a single check go/)
})

test('a group that goes needs one line for each test in it', () => {
  const group = `describe('words', () => {
  test('one', () => {
    assert.equal(1, 1)
  })
  test('two', () => {
    assert.equal(2, 2)
  })
})`
  const src = file(group, LAST)
  blocks(change([swap(group, line('words'))], src), /"one", "two"/)
  blocks(change([swap(group, line('one'))], src), /own line: "two"\./)
  passes(change([swap(group, `${line('one')}\n${line('two')}`)], src))
})

test('a test that stays with an empty body did not go', () => {
  blocks(
    change([
      swap(WORD, `${GONE}\ntest('the page says "one clear title"', () => {})`),
    ]),
    /removes assertions/,
  )
})

test('an emptied test file stays blocked; a file whose tests all went with their lines passes', () => {
  blocks(write(''), /empties a test file/)
  blocks(write('\n'), /empties a test file/)
  const one = file(WORD)
  passes(write(GONE + '\n', one))
  passes(change([swap(WORD, GONE)], one))
  // vitest and jest call a file with no test an error.
  passes(write(`${GONE}\ntest.todo('nothing is left to check here')\n`, one))
})

// Honest changes beside a removal.
test('a new test beside a removal passes, also when its check is a plain one', () => {
  passes(
    change([
      swap(WORD, `${GONE}\n\ntest('new', () => assert.ok(page().length < 9))`),
    ]),
  )
})

test('a test with a new title beside a removal passes', () => {
  passes(
    change([
      swap(WORD, GONE),
      swap(
        "'a late parcel gets a new date'",
        "'the new date is three days later'",
      ),
    ]),
  )
})

test('a removal passes in a file with Windows line ends', () => {
  passes(change([swap(WORD, GONE)], SRC.replace(/\n/g, '\r\n')))
  passes(
    write(
      file(GONE, '', PACE, '', HELPER, '', LAST),
      SRC.replace(/\n/g, '\r\n'),
    ),
  )
})

test('an edit may name an indented test from its first word on', () => {
  const own = `test('one', () => {
    assert.equal(1, 1)
  })`
  const two = own.replaceAll('1', '2').replace('one', 'two')
  const src = file(`describe('words', () => {\n  ${own}\n\n  ${two}\n})`, LAST)
  passes(change([swap(own, line('one'))], src))
  passes(change([swap(own, line('one')), swap(two, line('two'))], src))
  blocks(change([swap(own, '')], src), /Gone without its own line: "one"\./)
})

test('an edit in two halves is told to name the test whole', () => {
  const [top, rest] = PACE.split(/(?<=days: 3 \}\)\n)/)
  const own = line('a late parcel gets a new date')
  const out = change([swap(top, `${own}\n`), swap(rest, '')])
  blocks(out, /removes assertions/)
  assert.match(out.stderr, /names it from its first line to its last/)
})

test('titles with quotes, a table and a group are named as they read', () => {
  const group = `describe('words', () => {
  it('the owner\\'s "yes"', () => {
    expect(page()).toContain('yes')
  })
  it.each([
    ['a', 1],
    ['b', 2],
  ])('counts %s', (name, n) => {
    expect(count(name)).toBe(n)
  })
})`
  const own = `  it('the owner\\'s "yes"', () => {
    expect(page()).toContain('yes')
  })`
  const table = group.slice(
    group.indexOf('  it.each'),
    group.lastIndexOf('\n})'),
  )
  passes(change([swap(own, `  ${line('the owner\'s "yes"')}`)], file(group)))
  passes(change([swap(table, `  ${line('counts %s')}`)], file(group)))
  blocks(change([swap(table, '')], file(group)), /"counts %s"/)
})

// A whole test file, in a real git repository: "main" has one test file, the branch adds one.
const git = (cwd, ...a) => {
  const r = spawnSync(
    'git',
    ['-c', 'user.name=t', '-c', 'user.email=t@t', ...a],
    { cwd, encoding: 'utf8' },
  )
  assert.equal(r.status, 0, r.stderr)
}
function repo() {
  const dir = project({ [FILE]: SRC, 'e2e/cat.json': '{}\n' })
  git(dir, 'init', '-q', '-b', 'main')
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'base')
  git(dir, 'checkout', '-q', '-b', 'work')
  writeFileSync(join(dir, 'tests/own.test.mjs'), file(LAST))
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'a test file of this branch')
  return dir
}
const WHY = '# test-guard-reason: the owner said yes on 23 Dec'

test('a whole test file of main never goes in one command, also with a reason', () => {
  const dir = repo()
  for (const command of [
    `git rm ${FILE} ${WHY}`,
    `rm ${FILE} ${WHY}`,
    `rm ./${FILE} ${WHY}`,
    `rm "${join(dir, FILE).replace(/\\/g, '/')}" ${WHY}`,
    `rm tests/w*.test.mjs ${WHY}`,
    `git rm -r tests ${WHY}`,
    `truncate -s 0 ${FILE} ${WHY}`,
    `rm tests/own.test.mjs ${FILE} ${WHY}`,
    `rm ${FILE}`,
  ]) {
    const out = run(dir, 'Bash', { command })
    blocks(out, /deletes a whole test file that main already has/)
    assert.match(out.stderr, /removed test "<its title>"/, command)
    assert.match(out.stderr, /takes a `test\.todo\('<what went>'\)`/)
  }
})

test('a test file that only this branch has still goes with a reason', () => {
  const dir = repo()
  passes(run(dir, 'Bash', { command: `git rm tests/own.test.mjs ${WHY}` }))
  passes(run(dir, 'Bash', { command: `rm tests/new.test.mjs ${WHY}` }))
  blocks(
    run(dir, 'Bash', { command: 'rm tests/own.test.mjs' }),
    /deletes, moves/,
  )
})

test('a file of main that helps the tests still goes with a reason', () => {
  const dir = repo()
  passes(run(dir, 'Bash', { command: `rm e2e/cat.json ${WHY}` }))
  passes(run(dir, 'Bash', { command: `git mv ${FILE} tests/b.mjs ${WHY}` }))
})

// The reading of a file. A bracket reader that did not know regular expressions ran past the end
// of a test and hid the next one; this reading knows them, and it looks at the indentation too.
const titles = (src) => readTests(src).tests.map((t) => t.title)

test('a quote or a backtick in a regular expression does not hide the next test', () => {
  const src = `test('a', () => {
  assert.match(t, /owner's/)
  assert.match(t, /\`/)
  assert.match(t, /[(]/)
})

test('b', () => {
  assert.match(t, /"/)
})
`
  const { tests, outside } = readTests(src)
  assert.deepEqual(
    tests.map((t) => t.title),
    ['a', 'b'],
  )
  assert.equal(tests[0].text.split('\n').length, 5)
  assert.equal(outside.trim(), '')
  // The same in a test of one line: the group under it is no part of it.
  const one = "test('a', () => assert.match(t, /`/))"
  const group = `describe('g', () => {
  test('b', () => {
    assert.match(t, /\`/)
  })
})`
  const out = change([swap(`${one}\n${group}`, line('a'))], file(one, group))
  blocks(out, /Gone without its own line: "b"\./)
})

test('a bracket in a text, a comment or a regular expression closes nothing', () => {
  for (const code of [
    `x(")")`,
    `x('\\')')`,
    'x(`)`)',
    'x(`\\`)`)',
    'x(/* ) */)',
    'x() // )',
    'x(/\\d[(]/)',
    'x(/[/)]/)',
    // A slash after a value divides, and in a page it closes an element.
    'x((n / 2) / 3)',
    'x((f() / 2) / 3)',
    'x((a[0] / 2) / 3)',
    'x(<b></b>, (<i></i>))',
    'x(<b {...p} />, (<i {...p} />))',
    'x(<b c="d" />, (<i c="d" />))',
    `x(<b c='d' />, (<i c='d' />))`,
  ]) {
    const text = `test('a', () => {\n  ${code}\n})`
    assert.deepEqual(readTests(`${text}\n`).tests, [{ title: 'a', text }], code)
  }
})

test('a text in backticks may stand at the left edge', () => {
  const src = `test('a', () => {
  const page = \`
Keep the face.
test('no test, only words')
\`
  assert.equal(read(page), 1)
})
helper()
`
  assert.deepEqual(titles(src.replace("test('no test, only words')\n", '')), [
    'a',
  ])
  assert.equal(
    readTests(src.replace("test('no test, only words')\n", '')).outside,
    'helper()\n',
  )
})

test('where the reading is not sure, a test counts as code outside the tests', () => {
  // So its removal stays blocked instead of hiding something: a line at the left edge that looks
  // like a test, a test in a test, a line that is not indented, an end that never comes.
  for (const src of [
    `test('a', () => {
  const page = \`
test('no test, only words')
\`
  assert.equal(read(page), 1)
})`,
    `test('a', () => {
  test('inside', () => {
    assert.equal(2, 2)
  })
  assert.equal(1, 1)
})`,
    `test('a', () => {\nassert.equal(1, 1)\n})`,
    `test('a', () => {\n  assert.match(t, x) /[(]/\n})`,
  ]) {
    assert.ok(!titles(src).includes('a'), src)
    blocks(change([swap(src, line('a'))], file(src, LAST)), /removes assert/)
  }
})

test('a lone backtick in a test does not take the group under it along', () => {
  // In such a place the reading takes the backtick for the start of a text, and the next backtick,
  // in the group, for its end. The test may have ended before that, so its removal stays blocked.
  for (const code of ['if (ok) /`/.test(t)', 'x(<b>`</b>)']) {
    const group = `describe('g', () => {
  test('b', () => {
    ${code}
    assert.equal(2, 2)
  })
})`
    for (const own of [
      `test('a', () => { ${code} })`,
      `test('a', () =>\n  ${code})`,
      `test('a', () => {\n  ${code}\n})`,
    ]) {
      const src = file(own, group)
      assert.ok(!titles(src).includes('a'), own)
      blocks(
        change([swap(`${own}\n${group}`, line('a'))], src),
        /removes assert/,
      )
    }
  }
})

test('a test that holds the text of a test, further in, is read whole', () => {
  const src = `test('a', () => {
  const page = \`
    test('no test, only words')
  \`
  assert.equal(read(page), 1)
})`
  assert.deepEqual(titles(src), ['a'])
  passes(change([swap(src, line('a'))], file(src, LAST)))
})

test('an empty line, or tabs in a file with spaces, does not end a test', () => {
  const src = `test.describe('group', () => {
  test('a', () => {
\t\tselection.empty()

    assert.equal(1, 1)
  })
})
`
  assert.equal(readTests(src).tests[0].text.split('\n').length, 5)
})

test('a test without braces ends before the empty lines under it', () => {
  const own = `test('a', () =>\n  assert.equal(1, 1))`
  assert.equal(readTests(`${own}\n\n${LAST}\n`).tests[0].text, own)
  passes(change([swap(own, line('a'))], file(own, '', LAST)))
})

test('one-line tests, tests in a loop and tests with settings are read whole', () => {
  const src = `test('one', () => assert.equal(1, 1))
test('two', { timeout: 5 }, () => assert.equal(2, 2))
for (const [name, fn] of cases)
  test(name, () => {
    fn('a word')
  })
it(
  'a long title',
  async () => {
    await run()
  },
  5000,
)
test.describe('group', () => {
  test.beforeEach(() => reset())
  test('inside', async ({ page }) => {
    await page.click('b')
  }, 9)
})
`
  assert.deepEqual(titles(src), [
    'one',
    'two',
    'test(name, () => {',
    'a long title',
    'inside',
  ])
  assert.deepEqual(
    readTests(src)
      .outside.split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    [
      'for (const [name, fn] of cases)',
      "test.describe('group', () => {",
      'test.beforeEach(() => reset())',
      '})',
    ],
  )
})

test('a table with types, behind a condition or in backticks is read whole', () => {
  const src = `it.each<{ n: number }>([{ n: 1 }])('typed', ({ n }) => {
  run(n)
})
it.runIf(linux).each([1, 2])('on linux', (n) => run(n))
it.runIf(linux).for([1, 2])('also on linux', (n) => run(n))
it.each\`
  n
  \${1}
\`('in backticks', ({ n }) => {
  run(n)
})
`
  assert.deepEqual(titles(src), [
    'typed',
    'on linux',
    'also on linux',
    'in backticks',
  ])
  assert.equal(readTests(src).outside, '')
})
