// Run: node --test scripts/*.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { isMain } from './lib.mjs'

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
