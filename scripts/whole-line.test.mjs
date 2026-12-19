// Run: node --test scripts/*.test.mjs
// The whole line in one run (final plan, 19 Dec 2026). The fixes of 18 Dec were each tested
// alone and then broke where two parts met (the set-up and the first main; a new approved
// picture and the replay on GitHub). This test walks one small project through the parts in
// the order a real project meets them, with the real scripts: an empty repository, the set-up,
// the owner's merge, the start note, a ticket with a new approved picture, a builder in a
// ticket worktree, the reviewer's register, the replay of the pull request, and the state
// file at the hand-over. A bare git folder stands in for GitHub.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const S = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))
const ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 't',
  GIT_AUTHOR_EMAIL: 't@t',
  GIT_COMMITTER_NAME: 't',
  GIT_COMMITTER_EMAIL: 't@t',
}
const git = (cwd, ...a) => {
  const r = spawnSync('git', ['-c', 'init.defaultBranch=main', ...a], {
    cwd,
    env: ENV,
    encoding: 'utf8',
  })
  assert.equal(r.status, 0, `git ${a.join(' ')}: ${r.stderr}`)
  return (r.stdout || '').trim()
}
const node = (script, args, cwd) =>
  spawnSync('node', [S(script), ...args], { cwd, env: ENV, encoding: 'utf8' })
// A hook, started the way Claude Code starts it: the chat's folder and the tool call on stdin.
const hook = (script, chatDir, payload, cwd = chatDir) =>
  spawnSync('node', [S(script)], {
    cwd,
    input: JSON.stringify({ cwd, ...payload }),
    env: { ...ENV, CLAUDE_PROJECT_DIR: chatDir },
    encoding: 'utf8',
  })
const put = (root, file, body) => {
  mkdirSync(dirname(join(root, file)), { recursive: true })
  writeFileSync(join(root, file), body)
}

const PICTURE = 'docs/design/approved/list-page.svg'
const TICKET = '.scratch/list/issues/01-list-page.md'
const TABLE_TEST = `import { test } from 'node:test'
import assert from 'node:assert/strict'
import { count } from './count.mjs'

const cases = [
  ['no item', [], 0],
  ['one item', ['a'], 1],
  ['two items', ['a', 'b'], 2],
]
for (const [name, items, want] of cases)
  test(\`count: \${name}\`, () => {
    assert.equal(count(items), want)
  })
`

test('the whole line, from an empty repository to the hand-over', async (t) => {
  const top = mkdtempSync(join(tmpdir(), 'whole-line-'))
  const hub = join(top, 'github.git')
  git(top, 'init', '-q', '--bare', '-b', 'main', hub)
  const owner = join(top, 'owner') // what the owner does on GitHub's pages
  git(top, 'clone', '-q', hub, owner)
  const work = join(top, 'demo') // the project folder on the computer
  git(top, 'clone', '-q', hub, work)
  const pressMerge = (branch) => {
    git(owner, 'fetch', '-q', 'origin')
    git(owner, 'switch', '-q', '-C', 'main', 'origin/main')
    git(
      owner,
      'merge',
      '-q',
      '--no-ff',
      '-m',
      'Merge pull request',
      `origin/${branch}`,
    )
    git(owner, 'push', '-q', 'origin', 'main')
  }

  await t.test('1. an empty repository: one line, no file', () => {
    const r = node('setup-project.mjs', [work, '--name', 'Demo'], work)
    assert.equal(r.status, 3, r.stdout + r.stderr)
    assert.match(r.stdout, /^Not set up yet: /)
    assert.equal(git(work, 'status', '--porcelain'), '')
  })

  await t.test('2. the owner adds a README; set-up makes the files', () => {
    put(owner, 'README.md', '# demo\n')
    git(owner, 'add', '-A')
    git(owner, 'commit', '-q', '-m', 'Initial commit')
    git(owner, 'push', '-q', 'origin', 'HEAD:main')
    const r = node('setup-project.mjs', [work, '--name', 'Demo'], work)
    assert.equal(r.status, 0, r.stdout + r.stderr)
    assert.equal(git(work, 'branch', '--show-current'), 'setup-project')
    assert.match(r.stdout, /Skipped, because it already existed:\n- README\.md/)
    assert.match(r.stdout, /^GitHub's lock on main: /m)
    assert.match(r.stdout, /Press "Merge pull request" on GitHub/)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', 'Set up the seven default files')
    git(work, 'push', '-q', '-u', 'origin', 'setup-project')
  })

  await t.test('3. the owner merges; main on the computer follows', () => {
    pressMerge('setup-project')
    git(work, 'switch', '-q', 'main')
    git(work, 'pull', '-q', '--ff-only')
    assert.equal(
      git(work, 'rev-parse', 'HEAD'),
      git(work, 'rev-parse', 'origin/main'),
    )
  })

  await t.test('4. a new chat is told the project and the step', () => {
    const r = spawnSync('node', [S('step-map.mjs')], {
      input: JSON.stringify({ cwd: work }),
      encoding: 'utf8',
    })
    assert.match(r.stdout, /^Working in Demo /)
    assert.match(r.stdout, /Current step: 0 Project heading/)
    assert.ok(r.stdout.length <= 9500, `${r.stdout.length} characters`)
  })

  await t.test(
    '5. planning: a spec box, a ticket, a new approved picture',
    () => {
      git(work, 'switch', '-q', '-c', 'build/list')
      put(
        work,
        'docs/features/list.md',
        '# List\n\n## Change in progress: list page\n\nSize: small (one part).\n',
      )
      put(
        work,
        'docs/design/approved-pictures.txt',
        'docs/design/approved/**\n',
      )
      put(
        work,
        TICKET,
        [
          '# 01: List page',
          '**Status:** ready-for-agent',
          '**Blocked by:** None (can start immediately)',
          `**Picture:** ${PICTURE}`,
          '**Source:** docs/features/list.md',
          '**Files:** filled in by the manager at hand-out',
          '## Proof\n\n- [ ] Unit\n- [ ] Live\n- [ ] Perf',
        ].join('\n\n') + '\n',
      )
      // The picture is new, at a listed path, on the owner's yes: the guard lets it in.
      const add = hook('guard-rules.mjs', work, {
        tool_name: 'Write',
        tool_input: { file_path: PICTURE, content: '<svg>list</svg>' },
      })
      assert.equal(add.status, 0, add.stderr)
      put(work, PICTURE, '<svg>list</svg>\n')
      const check = node('check-tickets.mjs', [], work)
      assert.equal(check.status, 0, check.stderr)
      put(work, 'docs/STATE.md', '# State\n\nCurrent step: 9 Build\n')
      git(work, 'add', '-A')
      git(work, 'commit', '-q', '-m', 'Plan the list page')
    },
  )

  const tree = join(top, 'ticket-01')
  await t.test(
    '6. a builder in a ticket worktree cannot redraw the picture',
    () => {
      git(
        work,
        'worktree',
        'add',
        '-q',
        '-b',
        'ticket/list-01',
        tree,
        'build/list',
      )
      const edit = {
        tool_name: 'Edit',
        tool_input: {
          file_path: join(tree, PICTURE),
          old_string: 'list',
          new_string: 'other',
        },
      }
      // The chat was opened in the project folder; the builder works in the worktree.
      const inTree = hook('guard-rules.mjs', work, edit, tree)
      assert.equal(inTree.status, 2, 'blocked in the worktree')
      assert.match(inTree.stderr, /guard-change-approved/)
      // A chat that was opened one folder above the project is covered too.
      const above = hook('guard-rules.mjs', top, edit, top)
      assert.equal(above.status, 2, 'blocked from one folder above')
    },
  )

  await t.test(
    '7. the reviewer approves a table test; a cut row is blocked',
    () => {
      put(
        tree,
        'src/count.mjs',
        'export const count = (items) => items.length\n',
      )
      put(tree, 'src/count.test.mjs', TABLE_TEST)
      const ok = node(
        'reviewed-tests.mjs',
        ['approve', 'src/count.test.mjs'],
        tree,
      )
      assert.equal(ok.status, 0, ok.stderr)
      const cut = hook(
        'guard-reviewed-tests.mjs',
        work,
        {
          tool_name: 'Edit',
          tool_input: {
            file_path: join(tree, 'src/count.test.mjs'),
            old_string: "  ['two items', ['a', 'b'], 2],\n",
            new_string: '',
          },
        },
        tree,
      )
      assert.equal(cut.status, 2, 'a row of an approved table is a test')
      git(tree, 'add', '-A')
      git(tree, 'commit', '-q', '-m', 'Count the items, with its tests')
      git(work, 'merge', '-q', '--no-ff', '-m', 'Ticket 01', 'ticket/list-01')
    },
  )

  await t.test('8. the replay of the pull request is green', () => {
    const r = node('replay-guards.mjs', ['origin/main', 'HEAD'], work)
    assert.equal(r.status, 0, r.stdout + r.stderr)
    assert.match(r.stdout, /0 would have been blocked/)
  })

  await t.test('9. a redrawn approved picture turns the replay red', () => {
    git(work, 'switch', '-q', '-c', 'redraw')
    put(work, PICTURE, '<svg>other</svg>\n')
    git(work, 'commit', '-q', '-am', 'Redraw the page')
    const r = node('replay-guards.mjs', ['build/list', 'HEAD'], work)
    assert.equal(r.status, 2, r.stdout + r.stderr)
    assert.match(
      r.stdout + r.stderr,
      /BLOCK\s+docs\/design\/approved\/list-page\.svg/,
    )
    git(work, 'switch', '-q', 'build/list')
  })

  await t.test('10. the hand-over: the state file must have moved on', () => {
    const ticket = readFileSync(join(work, TICKET), 'utf8')
    put(work, TICKET, ticket.replace('ready-for-agent', 'resolved'))
    const stale = node('check-tickets.mjs', [], work)
    assert.equal(stale.status, 1, 'every ticket resolved, state still at Build')
    assert.match(stale.stderr, /still says "Current step: 9 Build"/)
    put(work, 'docs/STATE.md', '# State\n\nCurrent step: 12 Release\n')
    const moved = node('check-tickets.mjs', [], work)
    assert.equal(moved.status, 0, moved.stderr)
  })

  await t.test("11. a helper gets limits, not the manager's duties", () => {
    const r = spawnSync('node', [S('helper-start.mjs')], {
      input: JSON.stringify({
        hook_event_name: 'SubagentStart',
        agent_type: 'my-workflow:builder',
        cwd: tree,
      }),
      encoding: 'utf8',
    })
    const note = JSON.parse(r.stdout).hookSpecificOutput.additionalContext
    assert.match(note, /- \[A01\] /)
    assert.doesNotMatch(note, /Push a small commit after each step/)
  })
})
