// The register of the tests the reviewer added or approved (rule G12), and the way to read
// each test's body (rule G11). The register is `.claude/reviewed-tests.json` in the project:
//   { "tests": [ { "file": "src/a.test.ts", "name": "filter by red", "body": "v2:<sha256>" } ] }
// A test is found by its title in `it(...)` or `test(...)` (also `.only`, `.each` style
// chains); a title used twice in one file is told apart as "title #2". The body is the
// whole call after the title. Its fingerprint ("v2:<sha256>") drops white space only outside
// quoted text and comments, so a reformat is no change, but '  buy   milk ' against
// 'buy milk' is. A test can take its cases from outside its body: a table that a loop
// walks, the list given to `test.each(...)`, a condition around it. For such a test the
// "v3:" fingerprint holds the body and the rest of the file (everything but the plain
// tests), so a cut row, a shorter loop or a skipped case is a change (beginner test of
// 18 Dec 2026, problem 10; review of 19 Dec). A list that comes from another file is not
// seen; `approve` says so. An entry with a "v2:" prefix holds the body only, and one with
// no prefix the oldest form (all white space removed); each is compared its own way until
// the reviewer approves the file again.
// Only the reviewer writes the register: run, from the project's root,
//   node "<my-workflow>/scripts/reviewed-tests.mjs" approve <test file>...
// The hook guard-reviewed-tests.mjs lets only a reviewer agent run that command.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lf } from './lib.mjs'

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

const sha = (s) => createHash('sha256').update(s).digest('hex')

// The body without the white space outside quoted text. A comment is kept (without its
// white space) and never starts a string, so "// don't" does not pair with a later quote.
export function squeeze(s) {
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '"' || c === "'" || c === '`') {
      let j = i + 1
      for (; j < s.length && s[j] !== c; j++) if (s[j] === '\\') j++
      out += s.slice(i, j + 1)
      i = j
    } else if (c === '/' && (s[i + 1] === '/' || s[i + 1] === '*')) {
      const stop = s[i + 1] === '/' ? '\n' : '*/'
      let j = s.indexOf(stop, i + 2)
      if (j < 0) j = s.length
      else j += stop.length
      out += s.slice(i, j).replace(/\s+/g, '')
      i = j - 1
    } else if (!/\s/.test(c)) out += c
  }
  return out
}

// The three fingerprints. The newest takes the test's body and, for a test that takes its
// cases from outside its own body, the rest of its file (`around`).
const hash = (body, around = []) =>
  `v3:${sha(JSON.stringify([squeeze(body), ...around]))}`
const v2Hash = (body) => `v2:${sha(squeeze(body))}`
const oldHash = (body) => sha(body.replace(/\s+/g, ''))
const printOf = (entryBody) =>
  String(entryBody).startsWith('v3:')
    ? hash
    : String(entryBody).startsWith('v2:')
      ? v2Hash
      : oldHash

const skipSpace = (src, i) => {
  while (i < src.length && /\s/.test(src[i])) i++
  return i
}
// A quoted title that starts at `i` (after white space): { name, end } or null.
const TITLE = /\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/y
function titleAt(src, i) {
  TITLE.lastIndex = i
  const m = TITLE.exec(src)
  return m ? { name: m[2], end: TITLE.lastIndex } : null
}
// Index just past the quoted text that opens at `i`.
function quoteEnd(src, i) {
  const q = src[i]
  for (i++; i < src.length && src[i] !== q; i++) if (src[i] === '\\') i++
  return i + 1
}
// Index of the comma that ends the first argument of the call whose bracket opens at `open`.
function firstArgEnd(src, open) {
  for (let i = open + 1; i < src.length; i++) {
    const c = src[i]
    if (c === '"' || c === "'" || c === '`') i = quoteEnd(src, i) - 1
    else if ('([{'.includes(c)) i = closeOf(src, i) - 1
    else if (c === ',' || c === ')') return i
  }
  return src.length
}

// Every `it(` and `test(` call that stands in code (not in quoted text or a comment), with
// the brackets that are open around it, outermost first.
const CALL = /(?:it|test)((?:\.[A-Za-z]+)*)\s*(?=[(`])/y
function callsIn(src) {
  const calls = []
  const stack = []
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (c === '"' || c === "'" || c === '`') i = quoteEnd(src, i) - 1
    else if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++
    } else if (c === '/' && src[i + 1] === '*') {
      i = src.indexOf('*/', i + 2)
      if (i < 0) break
      i++
    } else if ('([{'.includes(c)) stack.push(i)
    else if (')]}'.includes(c)) stack.pop()
    else if ((c === 'i' || c === 't') && !/[\w$.]/.test(src[i - 1] ?? '')) {
      CALL.lastIndex = i
      const m = CALL.exec(src)
      if (m)
        calls.push({
          at: i,
          open: CALL.lastIndex,
          chain: m[1],
          stack: stack.slice(),
        })
    }
  }
  return calls
}

const GROUP =
  /^(?:describe|suite|context)(?:\.(?:only|skip|todo|concurrent|sequential|shuffle))*$/
const plainTitle = (t) => Boolean(t) && !t.name.includes('${')
// Is the bracket at `o` a plain `describe('title', ...)` call?
function isGroupCall(src, o) {
  if (src[o] !== '(') return false
  const callee = src.slice(0, o).match(/([A-Za-z_$][\w$.]*)\s*$/)?.[1] ?? ''
  return GROUP.test(callee) && plainTitle(titleAt(src, o + 1))
}
// A test stands plain when it starts a statement of the file, or of the function given to a
// plain `describe`. In a loop, a condition, another call or any other block it takes its
// cases, or whether it runs at all, from outside its own body.
function standsPlain(src, call) {
  const st = call.stack
  for (let k = 0; k < st.length; k++) {
    const o = st[k]
    if (src[o] === '(') {
      if (!isGroupCall(src, o)) return false
    } else if (src[o] === '{') {
      const before = src.slice(Math.max(0, o - 80), o).trimEnd()
      const isBody = before.endsWith('=>') || before.endsWith(')')
      if (!isBody || k === 0 || !isGroupCall(src, st[k - 1])) return false
    } else return false
  }
  // What stands just before the call, on the same statement level.
  let p = call.at - 1
  while (p >= 0 && /\s/.test(src[p])) p--
  if (p < 0) return true
  const c = src[p]
  if ('&|?:,=(+-*/!<>['.includes(c)) return false
  if (c === ')') {
    // `for (...) test(...)`, `if (...) test(...)`, `while (...) test(...)` without braces.
    let depth = 0
    let o = p
    for (; o >= 0; o--) {
      if (src[o] === ')') depth++
      else if (src[o] === '(' && --depth === 0) break
    }
    const word = src
      .slice(0, Math.max(o, 0))
      .match(/([A-Za-z_$][\w$]*)\s*$/)?.[1]
    if (/^(?:for|while|if|with|await|catch|switch)$/.test(word ?? ''))
      return false
  }
  if (/(?<![\w$.])(?:else|do|return|case|default)$/.test(src.slice(0, p + 1)))
    return false
  return true
}

// Every test in a source text: its name, its body and, for a test that takes its cases from
// outside its own body (`fed`), the rest of the file. The rest of the file is the whole text
// without the plain tests, so a new plain test beside it changes nothing.
// Lines end the same way on Windows and on GitHub here (`lf`): JavaScript itself reads a line
// end in a template literal as \n, so a line end never changes a test.
export const testsOf = (src) => readTests(lf(src))

function readTests(src) {
  const found = []
  for (const call of callsIn(src)) {
    let open = call.open
    let fed = /\.each\b/.test(call.chain)
    if (src[open] === '`') {
      // test.each`a | b ...`('title', fn): the table is a template.
      open = skipSpace(src, quoteEnd(src, open))
      if (src[open] !== '(') continue
      fed = true
    }
    let title = titleAt(src, open + 1)
    let bodyFrom
    let name
    if (!title) {
      const close = closeOf(src, open)
      const next = skipSpace(src, close)
      if (src[next] === '(') {
        // test.each(table)('title', fn): the first brackets hold the table.
        open = next
        title = titleAt(src, open + 1)
        fed = true
      }
    }
    if (title) {
      name = title.name
      bodyFrom = title.end
      if (!plainTitle(title)) fed = true
    } else {
      // test(name, fn): the title is a name or another expression, not quoted text.
      const end = firstArgEnd(src, open)
      if (src[end] !== ',') continue
      name = `(title: ${squeeze(src.slice(open + 1, end))})`
      bodyFrom = end
      fed = true
    }
    if (!fed && !standsPlain(src, call)) fed = true
    let to = closeOf(src, open)
    found.push({ name, body: src.slice(bodyFrom, to), fed, at: call.at, to })
  }
  // The rest of the file: everything but the plain tests (and the `;` after each).
  let rest = ''
  let from = 0
  for (const t of found) {
    if (t.fed || t.at < from) continue
    rest += src.slice(from, t.at)
    from = src[t.to] === ';' ? t.to + 1 : t.to
  }
  const around = squeeze(rest + src.slice(from))
  const seen = new Map()
  return found.map((t) => {
    const n = (seen.get(t.name) || 0) + 1
    seen.set(t.name, n)
    return {
      name: n > 1 ? `${t.name} #${n}` : t.name,
      body: t.body,
      fed: t.fed,
      around: t.fed ? [around] : [],
    }
  })
}

// Map of test name -> fingerprint for every test in a source text. `print` picks the
// fingerprint: the current one, or an older one for an entry written before a fix.
export function testsIn(src, print = hash) {
  return new Map(testsOf(src).map((t) => [t.name, print(t.body, t.around)]))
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
  const tests = testsOf(afterSrc)
  const byName = new Map(tests.map((t) => [t.name, t]))
  // An entry approved on Windows before 21 Dec 2026 holds the fingerprint of the CRLF text.
  const onWindows = new Map(
    readTests(lf(afterSrc).replace(/\n/g, '\r\n')).map((t) => [t.name, t]),
  )
  const out = []
  for (const e of entries) {
    const t = byName.get(e.name)
    if (!t) {
      out.push(`removes or renames the reviewed test "${e.name}"`)
      continue
    }
    const same = (x) => x && printOf(e.body)(x.body, x.around) === e.body
    if (same(t) || same(onWindows.get(e.name))) continue
    // Say which part changed: the body, or what the test takes from outside its body.
    const bodySame =
      String(e.body).startsWith('v3:') &&
      e.bodyOnly !== undefined &&
      e.bodyOnly === v2Hash(t.body)
    out.push(
      bodySame
        ? `changes the cases (the table) of the reviewed test "${e.name}": its list, its loop or other code of the file outside the plain tests`
        : `changes the body of the reviewed test "${e.name}"`,
    )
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
    const text = readFileSync(join(root, file), 'utf8')
    const tests = testsOf(text)
    for (const t of tests) {
      const entry = { file, name: t.name, body: hash(t.body, t.around) }
      // For a test that takes its cases from outside its body, the body's own fingerprint is
      // kept too, so a later message can say whether the body or the rest changed.
      if (t.fed) entry.bodyOnly = v2Hash(t.body)
      keep.push(entry)
    }
    console.log(`approved ${tests.length} tests in ${file}`)
    const fed = tests.filter((t) => t.fed).length
    if (fed) {
      const from = [
        ...text.matchAll(
          /(?:from|require\(|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g,
        ),
      ].map((m) => m[1])
      console.log(
        `NOTE   ${file}: ${fed} test${fed > 1 ? 's' : ''} here take${fed > 1 ? '' : 's'} ${fed > 1 ? 'their' : 'its'} cases from outside ${fed > 1 ? 'their' : 'its'} own body (a loop, a table, a condition). The fingerprint holds the rest of this file too` +
          (from.length
            ? `, but not a list that comes from another file (${[...new Set(from)].join(', ')}): review that file as well.`
            : '.'),
      )
    }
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
