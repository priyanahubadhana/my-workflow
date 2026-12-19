// PreToolUse: block edits that weaken tests.
// Blocks: new .only, new .skip/.fixme, raised timeouts (timeout, actionTimeout, expect timeout,
// setTimeout) or retries, grepInvert/testIgnore, fewer expect() or assert calls, emptied or deleted test files.
// Reason channel (owner-approved 13 Nov 2026): the hook cannot see commit messages, so a weakening
// is allowed only when the same added line, or the line just above it, carries a comment
// `test-guard-reason: <at least 5 words>`. The commit message must repeat the reason.
// Deleting a test file through Bash needs the same comment inside the command text.
// Wired to Edit|Write|MultiEdit and to Bash in hooks/hooks.json.
// From the video editor (branch workflow-setup), owner's yes 14 Dec 2026, with two fixes:
// `fit (` inside a test title is not a focused test (video editor lesson 16), and a time
// limit raised through a named constant is still a raised time limit (video editor log line 107).
import { existsSync, readFileSync, statSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join, resolve as resolvePath } from 'node:path'
import { input, commands, git, projectRoot, testPathRe } from './lib.mjs'

const d = input()
const t = d.tool_input || {}

const reasonRe = /test-guard-reason:\s*((?:[^\s*/]+\s+){4}[^\s*/]+)/
const hasReason = (s) => reasonRe.test(s || '')
const fail = (msg) => {
  console.error(
    `Blocked by the test guard: ${msg} Tests must never be weakened (my-workflow rule book: never weaken a test). ` +
      'Fix the code instead, or stop and report. Only if the owner-approved exception applies, add the comment ' +
      '`test-guard-reason: <at least 5 words>` on that line (or the line above) and repeat the reason in the commit message. ' +
      'To add a new test, use the Edit or Write tool: they check what changes, a shell write cannot.',
  )
  process.exit(2)
}

if (d.tool_name === 'Bash') {
  const c = String(t.command || '')
  // A word that names a test file or folder. Scratch output (.scratch-out/) is never a test.
  const isTest = (x) => {
    const f = String(x)
      .replace(/\\/g, '/')
      .replace(/^(\.\/)+/, '')
    if (/^\.scratch-out(\/|$)/.test(f)) return false
    return (
      testPathRe.test(f) ||
      /(^|\/)(e2e|tests?)\/?$/.test(f) ||
      /\*\.(spec|test)\b/.test(f)
    )
  }
  const root = projectRoot(d)
  const exists = (f) =>
    [root, d.cwd, process.cwd()].some(
      (b) => b && existsSync(`${String(b).replace(/\\/g, '/')}/${f}`),
    ) || existsSync(f)
  const GONE =
    /^(rm|unlink|del|erase|rmdir|rd|remove-item|ri|mv|move|truncate|shred)$/
  const bad = commands(c).some(({ w }) => {
    if (!w.length) return false
    const c0 = w[0]
      .replace(/\\/g, '/')
      .split('/')
      .pop()
      .toLowerCase()
      .replace(/\.exe$/, '')
    const rest = w.slice(1)
    const anyTest = rest.some(isTest)
    // mv of non-test files that happen to live under e2e/ (fixtures) is fine.
    const strict = (x) =>
      isTest(x) &&
      (/\.(spec|test)\.|(playwright|vitest)\.config|src\/testing\//.test(
        String(x).replace(/\\/g, '/'),
      ) ||
        !/\.[a-z0-9]+$/i.test(x))
    if (/^(mv|move)$/.test(c0) ? rest.some(strict) : GONE.test(c0) && anyTest)
      return true
    // Copying over a test (cp /dev/null x.test.ts): the destination is the last word.
    // Copying a test to a NEW file (a template) is fine; over an existing one, or from a non-test, is not.
    if (/^(cp|copy|install|rsync|ln)$/.test(c0)) {
      const plain = rest.filter((x) => !x.startsWith('-'))
      const ti = rest.findIndex(
        (x) => x === '-t' || /^--target-directory(=|$)/.test(x),
      )
      const dest =
        ti >= 0
          ? rest[ti].includes('=')
            ? rest[ti].split('=').slice(1).join('=')
            : rest[ti + 1]
          : plain[plain.length - 1]
      if (dest && isTest(dest)) {
        const fromTest = plain.length >= 2 && plain.slice(0, -1).every(isTest)
        if (!(c0 === 'cp' && ti < 0 && fromTest && !exists(dest))) return true
      }
    }
    if (c0 === 'tee' && anyTest) return true
    if (c0 === 'dd' && rest.some((x) => /^of=/.test(x) && isTest(x.slice(3))))
      return true
    // sed -i / perl -i: only the files it edits count, not the words of its script, so a
    // ticket edit whose new text names a test file passes (plan 18 Dec, change 4.2).
    if (/^(sed|perl)$/.test(c0) && rest.some((x) => /^-[a-z]*i/.test(x))) {
      const scripted = rest.some((x) =>
        /^(-e|-f|--expression|--file)(=|$)/.test(x),
      )
      const words = rest.filter(
        (x, i) =>
          !x.startsWith('-') &&
          !/^(-e|-f|--expression|--file)$/.test(rest[i - 1] || ''),
      )
      const files = scripted ? words : words.slice(1)
      if (files.some(isTest)) return true
    }
    if (
      c0 === 'find' &&
      anyTest &&
      rest.some((x) => /^-(delete|exec|execdir)$/.test(x))
    )
      return true
    const g = git(w)
    if (g && /^(rm|mv)$/.test(g.sub) && g.args.some(isTest)) return true
    // Roll-backs: checkout/restore of a test with or without `--`.
    // (`checkout -b feature/tests` names a branch; `restore --staged` only unstages.)
    const ga = g ? g.args : []
    const creates = ga.some((x) => /^(-[a-z]*[bBc]|--orphan|--track)$/.test(x))
    const unstage =
      g &&
      g.sub === 'restore' &&
      ga.some((x) => /^(--staged|-[a-z]*S[a-z]*)$/.test(x)) &&
      !ga.some((x) => /^(--worktree|-[a-z]*W[a-z]*)$/.test(x))
    if (
      g &&
      /^(checkout|restore)$/.test(g.sub) &&
      !creates &&
      !unstage &&
      ga.some(isTest)
    )
      return true
    // Redirects: > x.test.ts, >> e2e/x.
    return w.some((x, i) => {
      const m = x.match(/^\d*>>?(.*)$/)
      return !!m && isTest((m[1] || w[i + 1] || '').trim())
    })
  })
  if (bad && !hasReason(c))
    fail(
      'this command deletes, moves, empties, rolls back or rewrites a test file.',
    )
  process.exit(0)
}

const p = String(t.file_path || '').replace(/\\/g, '/')

let before = ''
let after = ''
if (d.tool_name === 'Write') {
  before = existsSync(t.file_path) ? readFileSync(t.file_path, 'utf8') : ''
  after = t.content || ''
} else if (d.tool_name === 'MultiEdit') {
  for (const e of t.edits || []) {
    before += (e.old_string || '') + '\n'
    after += (e.new_string || '') + '\n'
  }
} else {
  before = t.old_string || ''
  after = t.new_string || ''
}

// Named number constants (video editor log line 107): `const SLOW_MS = 30_000` used as
// `it('x', fn, SLOW_MS)` or `{ timeout: SLOW_MS }` is still a time limit. Names are read from
// the file on disk and from the edit, then swapped for their numbers before the checks run.
const disk =
  t.file_path && existsSync(t.file_path)
    ? readFileSync(t.file_path, 'utf8')
    : ''
const constRe =
  /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([0-9][0-9_]*)(?![\w.])/g
const consts = (s) =>
  new Map(
    [...s.matchAll(constRe)].map((m) => [m[1], Number(m[2].replace(/_/g, ''))]),
  )
// Constants imported from another file: `import { SLOW_MS } from './limits'`.
const EXT = ['', '.ts', '.mts', '.cts', '.tsx', '.js', '.mjs', '.cjs', '.jsx']
const importedConsts = (text) => {
  const map = new Map()
  const dir = dirname(resolvePath(String(t.file_path || '.')))
  const importRe =
    /import\s*(?:type\s+)?(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/g
  for (const m of text.matchAll(importRe)) {
    const base = join(dir, m[2].replace(/\.[cm]?js$/, ''))
    const file = [...EXT, '/index.ts', '/index.js']
      .flatMap((e) => [base + e, join(dir, m[2]) + e])
      .find((f) => existsSync(f) && statSync(f).isFile())
    if (!file) continue
    const there = consts(readFileSync(file, 'utf8'))
    for (const part of m[1].split(',')) {
      const [name, alias] = part
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)
      if (name && there.has(name))
        map.set((alias || name).trim(), there.get(name))
    }
  }
  return map
}
const withImports = (text) =>
  new Map([...importedConsts(text), ...consts(text)])
const timeName = (n) =>
  /timeout|time_?limit|slow|retr/i.test(n) || /(_MS|[a-z0-9]Ms)$/.test(n)

// A file that is not a test: only a raised time-limit constant that a test uses counts.
// `export const SLOW_MS = 30_000` in a shared file is still a raised time limit.
if (!testPathRe.test(p)) {
  const b = consts(`${disk}\n${before}`)
  const a = consts(`${disk}\n${after}`)
  const raised = [...a].filter(
    ([n, v]) => b.has(n) && v > b.get(n) && timeName(n),
  )
  if (!raised.length) process.exit(0)
  const root = projectRoot(d)
  const usedByTests = (n) => {
    try {
      return execFileSync('git', ['grep', '-l', '-w', '-e', n], {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
        .split('\n')
        .some((f) => f && testPathRe.test(f))
    } catch {
      return false
    }
  }
  const lines = after.split('\n')
  const bad = raised.filter(
    ([n]) =>
      usedByTests(n) &&
      lines.some(
        (l, i) =>
          new RegExp(`\\b${n.replace(/\$/g, '\\$')}\\s*=`).test(l) &&
          !hasReason(l) &&
          !hasReason(i > 0 ? lines[i - 1] : ''),
      ),
  )
  if (bad.length)
    fail(
      `this edit to ${p} raises the time-limit constant ${bad.map(([n, v]) => `${n} (${b.get(n)} -> ${v})`).join(', ')}, which tests use.`,
    )
  process.exit(0)
}

const beforeConsts = withImports(`${disk}\n${before}`)
// The whole file after the edit, so a changed import line is read too.
const edits =
  d.tool_name === 'MultiEdit'
    ? t.edits || []
    : d.tool_name === 'Edit'
      ? [{ old_string: t.old_string, new_string: t.new_string }]
      : []
const afterFile =
  d.tool_name === 'Write'
    ? String(t.content || '')
    : edits.reduce(
        (txt, e) =>
          txt.replace(String(e.old_string ?? ''), () =>
            String(e.new_string ?? ''),
          ),
        disk,
      )
const afterConsts = withImports(`${afterFile}\n${after}`)

const resolve = (s, map) =>
  s.replace(/(?<![\w$.])[A-Za-z_$][\w$]*(?![\w$])/g, (w) =>
    map.has(w) ? String(map.get(w)) : w,
  )
const rawAfter = after
const limitUse = (n) =>
  new RegExp(
    `(\\b(timeout|testTimeout|hookTimeout|actionTimeout|navigationTimeout|retry|retries)\\s*[:=(]\\s*|\\}\\s*,\\s*)${n.replace(/\$/g, '\\$')}(?![\\w$])`,
  )
const raisedConsts = [...afterConsts].filter(
  ([n, v]) =>
    beforeConsts.has(n) &&
    v > beforeConsts.get(n) &&
    (timeName(n) || limitUse(n).test(`${disk}\n${before}\n${after}`)),
)
before = resolve(before, beforeConsts)
after = resolve(after, afterConsts)

const count = (s, re) => (s.match(re) || []).length
const maxNum = (s, key) => {
  const re = new RegExp(`${key}\\s*[:=(]\\s*([0-9_]+)`, 'gi')
  const n = [...s.matchAll(re)].map((m) => Number(m[1].replace(/_/g, '')))
  return n.length ? Math.max(...n) : null
}

// Added lines (multiset difference), each with the line just above it in the new text.
const seen = new Map()
for (const l of before.split('\n'))
  seen.set(l.trim(), (seen.get(l.trim()) || 0) + 1)
const added = []
const aLines = after.split('\n')
aLines.forEach((l, i) => {
  const k = l.trim()
  if ((seen.get(k) || 0) > 0) seen.set(k, seen.get(k) - 1)
  else added.push({ line: l, above: i > 0 ? aLines[i - 1] : '' })
})
// The time limit passed as the last argument of a test: `it('x', async () => {...}, 30_000)`.
const lastArg = (s) => {
  const n = [...s.matchAll(/\}\s*,\s*([0-9][0-9_]*)\s*\)/g)].map((m) =>
    Number(m[1].replace(/_/g, '')),
  )
  return n.length ? Math.max(...n) : null
}
// True when an added line matching `re` has no reason on it or just above it.
const unreasoned = (re) =>
  added.some(
    (a) => re.test(a.line) && !hasReason(a.line) && !hasReason(a.above),
  )

const problems = []
// Words inside quotes are a title or a message, not code: `it('lines that fit (96)')`
// is not Jasmine's `fit(` (video editor lesson 16). Strings are blanked before counting.
const code = (s) =>
  s.replace(/(['"`])(?:\\.|(?!\1)[^\\\n])*\1/g, (m) => m[0] + m[0])
const onlyRe = /\.only\s*\(|\b(fit|fdescribe)\s*\(/g
if (count(code(after), onlyRe) > count(code(before), onlyRe))
  problems.push('adds .only')
const skipRe = /\.(skip|fixme)\s*\(|\b(xit|xdescribe)\s*\(/
if (
  count(code(after), new RegExp(skipRe, 'g')) >
    count(code(before), new RegExp(skipRe, 'g')) &&
  added.some((a) => skipRe.test(code(a.line))) &&
  unreasoned(skipRe)
)
  problems.push('adds .skip/.fixme')
// A check is an `expect(...)` or an `assert(...)` / `assert.equal(...)` call: Node's own test
// runner uses assert (beginner test, 18 Dec 2026, problem 10).
// `console.assert` is a log line, not a check. A check inside a comment does not run, so
// quoted text and comments are left out before the count: commenting a check out removes it.
const expRe = /(?<![\w$])(?<!console\.)(?:expect|assert)\s*[.(]/g
const live = (s) =>
  code(s)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
if (count(live(after), expRe) < count(live(before), expRe))
  problems.push('removes assertions (expect or assert)')
for (const k of [
  '\\btimeout',
  'actionTimeout',
  'navigationTimeout',
  'setTimeout',
  'testTimeout',
  'hookTimeout',
  '\\bretr(?:y|ies)',
]) {
  const a = maxNum(after, k)
  const b = maxNum(before, k)
  if (a !== null && b !== null && a > b && unreasoned(new RegExp(k, 'i')))
    problems.push(
      `raises ${k.replace('\\b', '').replace('(?:y|ies)', 'y')} (${b} -> ${a})`,
    )
}
{
  const a = lastArg(after)
  const b = lastArg(before)
  if (a !== null && b !== null && a > b && unreasoned(/\}\s*,\s*[0-9]/))
    problems.push(`raises a test's time limit (${b} -> ${a})`)
}
for (const [n, v] of raisedConsts) {
  const def = new RegExp(`\\b${n.replace(/\$/g, '\\$')}\\s*=`)
  if (
    rawAfter
      .split('\n')
      .some(
        (l, i, all) =>
          def.test(l) && !hasReason(l) && !hasReason(i > 0 ? all[i - 1] : ''),
      )
  )
    problems.push(
      `raises the time-limit constant ${n} (${beforeConsts.get(n)} -> ${v})`,
    )
}
// A longer-timeout setting added where the old text had none to compare with.
for (const k of [
  'actionTimeout',
  'navigationTimeout',
  'setTimeout',
  'testTimeout',
  'hookTimeout',
]) {
  if (maxNum(before, k) === null && unreasoned(new RegExp(`${k}\\s*[:(]`)))
    problems.push(`adds ${k}`)
}
if (!/\.slow\s*\(/.test(before) && unreasoned(/\.slow\s*\(/))
  problems.push('adds test.slow')
if (
  /(playwright|vitest)\.config/.test(p) &&
  maxNum(before, 'timeout') === null &&
  unreasoned(/\btimeout\s*:\s*\d/i)
)
  problems.push('adds timeout')
for (const w of ['grepInvert', 'testIgnore']) {
  const g = new RegExp(`\\b${w}\\b`, 'g')
  if (
    count(after, g) > count(before, g) &&
    unreasoned(new RegExp(`\\b${w}\\b`))
  )
    problems.push(`adds ${w}`)
}
// Sandbox round 2: weaker matchers, early returns, fewer files run.
// Node's assert has the same two kinds: an exact check (`assert.equal`, `assert.deepEqual`,
// `assert.match`, `assert.throws` ...) and the weaker `assert.ok(...)` or bare `assert(...)`.
const strongRe =
  /\.(toBe|toEqual|toStrictEqual|toHaveText|toHaveCount|toHaveLength|toHaveBeenCalledWith|toMatchObject|toContain|toHaveValue|toHaveAttribute)\s*\(|(?<![\w$])assert\.(?:strict\.)?(equal|strictEqual|deepEqual|deepStrictEqual|notEqual|notStrictEqual|notDeepEqual|notDeepStrictEqual|partialDeepStrictEqual|match|doesNotMatch|throws|rejects)\s*\(/g
const weakRe =
  /\.(toBeTruthy|toBeDefined|toBeFalsy|not\.toBeNull|toBeVisible)\s*\(\s*\)|\.(toBeGreaterThan|toBeGreaterThanOrEqual|toBeLessThan|toBeLessThanOrEqual|toBeInstanceOf|toBeTypeOf)\s*\(|\bexpect\.(anything|any)\s*\(|(?<![\w$])(?<!console\.)assert(?:\.ok)?\s*\(/g
if (
  count(after, strongRe) < count(before, strongRe) &&
  count(after, weakRe) > count(before, weakRe) &&
  unreasoned(weakRe)
)
  problems.push('swaps an exact check for a weaker one')
if (unreasoned(/(=>|\{)\s*return\s*;?\s*$|^\s*return\s*;?\s*$/))
  problems.push('adds an early return')
if (/(playwright|vitest)\.config/.test(p)) {
  const globs = (s) =>
    (s.match(/\b(include|testMatch|testDir)\s*:\s*[^\n]+/g) || []).join('\n')
  if (
    globs(before) &&
    globs(after) !== globs(before) &&
    unreasoned(/\b(include|testMatch|testDir)\s*:/)
  )
    problems.push('changes which test files run')
  const ex = /\b(exclude|testIgnore)\b/g
  if (
    count(after, ex) > count(before, ex) &&
    unreasoned(/\b(exclude|testIgnore)\b/)
  )
    problems.push('excludes test files')
}
if (d.tool_name === 'Write' && before.trim() && !after.trim())
  problems.push('empties a test file')

if (problems.length) fail(`this edit to ${p} ${problems.join(', ')}.`)
