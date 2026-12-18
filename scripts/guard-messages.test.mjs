// Run: node --test scripts/*.test.mjs
// Every block message names the safe way (CHANGELOG, look back of 17 Dec). Plan of 18 Dec,
// changes 4.1, 5.1 and 5.3: the words of the test guard and the rule guard messages.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const hook = (name) => fileURLToPath(new URL(`./${name}`, import.meta.url))

function project() {
  const dir = mkdtempSync(join(tmpdir(), 'guard-msg-'))
  mkdirSync(join(dir, '.git'))
  mkdirSync(join(dir, 'src'))
  return dir
}

const run = (name, command) => {
  const dir = project()
  return spawnSync('node', [hook(name)], {
    cwd: dir,
    input: JSON.stringify({
      cwd: dir,
      tool_name: 'Bash',
      tool_input: { command },
    }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    encoding: 'utf8',
  })
}

for (const command of [
  'echo "test(\'a\', () => {})" > src/notes.test.mjs',
  'echo "test(\'b\', () => {})" >> src/notes.test.mjs',
])
  test(`4.1: the test guard names the Edit or Write tool (${command.slice(-25)})`, () => {
    const out = run('guard-tests.mjs', command)
    assert.equal(out.status, 2, 'still blocked')
    assert.match(out.stderr, /Edit or Write tool/)
  })
