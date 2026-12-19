// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import {
  commands,
  dropRedirects,
  globRe,
  isMain,
  rootOf,
  stripHeredocs,
  wordInfo,
} from './lib.mjs'

test('redirections are not arguments', () => {
  assert.deepEqual(dropRedirects(['-q', 'main', '2>/dev/null']), ['-q', 'main'])
  assert.deepEqual(dropRedirects(['main', '2>&1']), ['main'])
  assert.deepEqual(dropRedirects(['main', '>', 'out.txt']), ['main'])
  assert.deepEqual(dropRedirects(['--', 'a.txt']), ['--', 'a.txt'])
})

test('quoted text with a space is prose; a quoted path is not', () => {
  const info = wordInfo('echo "see the file a.md" "b.md" c.md')
  assert.deepEqual(
    info.map((x) => x.prose),
    [false, true, false, false],
  )
})

test('a here-document body is text unless a shell reads it', () => {
  const doc = "cat > n.md <<'EOF'\ngit checkout -- x\nEOF\nls"
  assert.equal(stripHeredocs(doc), "cat > n.md <<'EOF'\nEOF\nls")
  const run = 'bash <<EOF\nrm -rf x\nEOF'
  assert.equal(stripHeredocs(run), run)
  assert.ok(commands(run).some(({ w }) => w[0] === 'rm'))
  assert.ok(!commands(doc).some(({ w }) => w[0] === 'git'))
})

test('a file belongs to the nearest folder with .git (a worktree too)', () => {
  const top = mkdtempSync(join(tmpdir(), 'rootof-'))
  mkdirSync(join(top, 'main', '.git'), { recursive: true })
  mkdirSync(join(top, 'main', 'build', 't1', 'e2e'), { recursive: true })
  // A worktree has a .git file, not a folder; any .git entry counts.
  mkdirSync(join(top, 'main', 'build', 't1', '.git'))
  const file = join(top, 'main', 'build', 't1', 'e2e', 'a.test.ts')
  assert.equal(
    rootOf(file, 'x').replace(/\\/g, '/'),
    join(top, 'main', 'build', 't1').replace(/\\/g, '/'),
  )
  assert.equal(rootOf('/no/such/place/a.ts', 'fallback'), 'fallback')
})

test('a path that leads nowhere never falls back to the folder the script runs in', () => {
  // These tests run in the plugin's own git folder. A Windows drive path on Linux, or a
  // path with no folder part, must give the fallback, never "." (the current folder).
  assert.equal(
    rootOf('C:\\Users\\o\\project\\docs\\a.png', 'fallback'),
    'fallback',
  )
  assert.equal(rootOf('a.png', 'fallback'), 'fallback')
})

test('one glob matcher for the guard and the picture check', () => {
  assert.ok(
    globRe('docs/design/approved/**').test('docs/design/approved/a/b.png'),
  )
  assert.ok(globRe('docs/*.png').test('docs/a.png'))
  assert.ok(!globRe('docs/*.png').test('docs/x/a.png'))
})

// The owner's PC test of 17 Dec: on Windows, process.argv[1] is a backslash
// path and import.meta.url is file:///C:/..., so the old check never matched
// and the step-map hook printed nothing.
test('a Windows path counts as the main script', () => {
  const argv1 = 'C:\\Users\\pc\\Downloads\\mw-test\\scripts\\step-map.mjs'
  const url = pathToFileURL(argv1, { windows: true }).href
  assert.equal(
    url,
    'file:///C:/Users/pc/Downloads/mw-test/scripts/step-map.mjs',
  )
  assert.equal(isMain(url, argv1, true), true)
  // Drive-letter case and a "." segment do not matter.
  const other = 'c:\\Users\\pc\\Downloads\\mw-test\\scripts\\.\\step-map.mjs'
  assert.equal(isMain(url, other, true), true)
})

test('a Windows path with spaces counts as the main script', () => {
  const argv1 =
    'C:\\Users\\Jo Doe\\.claude\\plugins\\cache\\my-workflow\\scripts\\step-map.mjs'
  const url = pathToFileURL(argv1, { windows: true }).href
  assert.equal(isMain(url, argv1, true), true)
})

test('a POSIX path counts as the main script', () => {
  const argv1 = '/home/o/my-workflow/scripts/step-map.mjs'
  const url = pathToFileURL(argv1, { windows: false }).href
  assert.equal(isMain(url, argv1, false), true)
})

test('another script is not the main script', () => {
  const url = pathToFileURL('C:\\a\\scripts\\step-map.mjs', {
    windows: true,
  }).href
  assert.equal(isMain(url, 'C:\\a\\scripts\\decision-check.mjs', true), false)
  assert.equal(isMain(url, undefined, true), false)
})

test('no script uses a Linux-only main check', () => {
  const dir = fileURLToPath(new URL('.', import.meta.url))
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.mjs'))) {
    if (name === 'lib.test.mjs') continue
    const text = readFileSync(dir + name, 'utf8')
    assert.doesNotMatch(text, /file:\/\/\$\{process\.argv\[1\]\}/, name)
    assert.doesNotMatch(
      text,
      /fileURLToPath\(import\.meta\.url\) === process\.argv\[1\]/,
      name,
    )
  }
})
