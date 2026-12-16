// The register of the tests the reviewer added or approved (rule G12), and the way to read
// each test's body (rule G11). The register is `.claude/reviewed-tests.json` in the project:
//   { "tests": [ { "file": "src/a.test.ts", "name": "filter by red", "body": "<sha256>" } ] }
// A test is found by its title in `it(...)` or `test(...)` (also `.only`, `.each` style
// chains); a title used twice in one file is told apart as "title #2". The body is the
// whole call after the title, with all white space removed, so a reformat is no change.
// Only the reviewer writes the register: run, from the project's root,
//   node "<my-workflow>/scripts/reviewed-tests.mjs" approve <test file>...
// The hook guard-reviewed-tests.mjs lets only a reviewer agent run that command.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const REGISTER = '.claude/reviewed-tests.json'

// Index just past the bracket that closes the one at `open`, skipping strings and comments.
function closeOf(src, open) {
  const pairs = { '(': ')', '[': ']', '{': '}' }
  const stack = []
  for (let i = open; i < src.length; i++) {
    const c = src[i]
    if (c === '"' || c === "'" || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++
    } else if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++
    } else if (c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i + 2)
      if (i < 0) return src.length
      i++
    } else if (pairs[c]) stack.push(pairs[c])
    else if (c === stack[stack.length - 1]) {
      stack.pop()
      if (!stack.length) return i + 1
    }
  }
  return src.length
}

const hash = (s) =>
  createHash('sha256').update(s.replace(/\s+/g, '')).digest('hex')

// Map of test name -> body hash for every test in a source text.
export function testsIn(src) {
  const out = new Map()
  const re =
    /(?<![\w$.])(?:it|test)(?:\.[A-Za-z]+)*\s*\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g
  for (const m of String(src).matchAll(re)) {
    const open = src.indexOf('(', m.index)
    const end = closeOf(src, open)
    let name = m[2]
    for (let n = 2; out.has(name); n++) name = `${m[2]} #${n}`
    out.set(name, hash(src.slice(m.index + m[0].length, end)))
  }
  return out
}

export function readRegister(root) {
  const f = join(root, REGISTER)
  if (!existsSync(f)) return []
  try {
    return JSON.parse(readFileSync(f, 'utf8')).tests || []
  } catch {
    return []
  }
}

// What an edit does to the reviewed tests of one file: a list of plain problems.
export function problems(entries, afterSrc) {
  const now = testsIn(afterSrc)
  const out = []
  for (const e of entries) {
    if (!now.has(e.name))
      out.push(`removes or renames the reviewed test "${e.name}"`)
    else if (now.get(e.name) !== e.body)
      out.push(`changes the body of the reviewed test "${e.name}"`)
  }
  return out
}

// CLI: approve <file>... records every test in those files, replacing their old entries.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, ...files] = process.argv.slice(2)
  if (cmd !== 'approve' || !files.length) {
    console.error('usage: reviewed-tests.mjs approve <test file>...')
    process.exit(1)
  }
  const root = process.cwd()
  const rels = files.map((f) => relative(root, resolve(f)).replace(/\\/g, '/'))
  const keep = readRegister(root).filter((e) => !rels.includes(e.file))
  for (const file of rels) {
    const tests = testsIn(readFileSync(join(root, file), 'utf8'))
    for (const [name, body] of tests) keep.push({ file, name, body })
    console.log(`approved ${tests.size} tests in ${file}`)
  }
  keep.sort(
    (a, b) => a.file.localeCompare(b.file) || a.name.localeCompare(b.name),
  )
  mkdirSync(dirname(join(root, REGISTER)), { recursive: true })
  writeFileSync(
    join(root, REGISTER),
    JSON.stringify({ tests: keep }, null, 2) + '\n',
  )
}
