// How a test goes when the owner approved its removal (rules G01 and G02; owner, 23 Dec 2026,
// D-0033). In one edit the test goes and its own new comment line comes into the same file:
//   // test-guard-reason: removed test "<its title>": <who said yes, and why it may go>
// The reason has at least 5 words. The file itself stays, and every test that stays keeps its
// checks. These lines are the "removed tests" list of rule G02.
// Used by the test guard (guard-tests.mjs) and by the guard of the reviewer's tests
// (guard-reviewed-tests.mjs), live and in the replay of a pull request.
//
// A test is read by its brackets, and each of its lines must also lie where the usual indentation
// puts it. Where the two do not agree, or where more code stands behind the end of the test in
// the same line, its removal stays blocked.
import { lf } from './lib.mjs'

const CALL =
  /(?:it|test)(?:\.(?:only|skip|todo|each|for|fails?|failing|fixme|concurrent|sequential|runIf|skipIf))*\s*[(`<]/
    .source
const START = new RegExp(`^\\s*${CALL}`)
const LINE = /^\s*\/\/\s*test-guard-reason:\s*removed test "/

// A tab counts as four spaces, for a file that holds both.
const depth = (line) => line.match(/^\s*/)[0].replace(/\t/g, '    ').length

// What hides a bracket in a line: a text in quotes, a comment, a regular expression (a slash
// after a value divides).
const HIDDEN =
  /(["'])(?:\\.|(?!\1)[^\\])*\1|\/\/.*|\/\*.*?\*\/|(?<![\w)\]}"'<]\s*)\/(?:\\.|\[(?:\\.|[^\]\\])*\]|[^\\/[])+\//y
// What may stand behind the end of a call in the same line: the call of a table's test (also
// after its types, `it.each<Row>([`), or no more code.
const END =
  /^\s*(?:[(>]|\.(?:each|for)\b|;*\s*(?:\/\/.*|\/\*(?:(?!\*\/).)*\*\/\s*)?$)/

// Reads one line of a test: is a text in backticks open at its end, how many brackets are open
// (`net` of them before the line), and does more code stand behind the end of the call?
function scan(line, open, net) {
  let more = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    HIDDEN.lastIndex = i
    if (c === '\\') i++
    else if (c === '`') open = !open
    else if (open) continue
    else if (`"'/`.includes(c) && HIDDEN.test(line)) i = HIDDEN.lastIndex - 1
    else if ('([{'.includes(c)) net++
    else if (')]}'.includes(c) && --net === 0)
      more ||= !END.test(line.slice(i + 1))
  }
  return { open, net, more }
}

// The line after the last line of the test that starts at `from`, or 0 when that is not sure. Its
// lines are deeper than its first one, except for a closing line, as in `])('title', () => {`, and
// for a text in backticks, which may stand at any depth. It is not sure where another test starts,
// and where the test may already end inside such a text, because a backtick can also be one sign
// of a regular expression.
function endOf(lines, from) {
  const own = depth(lines[from])
  let at = { open: false, net: 0 }
  for (let i = from; i < lines.length; i++) {
    const line = lines[i]
    const deeper = !line.trim() || depth(line) > own
    const closes = depth(line) === own && /^\s*[)\]}]/.test(line)
    const fits = START.test(line)
      ? i === from || (deeper && at.open)
      : deeper || closes !== at.open
    at = scan(line, at.open, at.net)
    const behind = line.slice(line.lastIndexOf('`') + 1)
    const mayEnd = at.open && at.net && !scan(behind, false, at.net).net
    if (!fits || at.more || mayEnd) return 0
    if (!at.open && !at.net) return i + 1
  }
  return 0
}

// The title in quotes, or the first line of a test that has none (`test(name, () => {`).
const TITLE = /^[^(]*\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*[,)]/
const AFTER_TABLE = /[)`]\s*\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*[,)]/
const plain = (s) => s.replace(/\\(['"`])/g, '$1')
function titleOf(text) {
  const first = text.split('\n')[0].trim()
  const table = /^\w+[\w.]*\.(?:each|for|runIf|skipIf)\b/.test(first)
  return plain((text.match(table ? AFTER_TABLE : TITLE) || [])[2] ?? first)
}

// Every test of a file ({ title, text }), and the text outside all tests.
export function readTests(source) {
  const lines = lf(source).split('\n')
  const tests = []
  const outside = []
  for (let i = 0; i < lines.length; ) {
    const to = START.test(lines[i]) && endOf(lines, i)
    if (to) {
      const text = lines.slice(i, to).join('\n')
      tests.push({ title: titleOf(text), text })
      i = to
    } else outside.push(lines[i++])
  }
  return { lines, tests, outside: outside.join('\n') }
}

export const withoutRemovalLines = (source) =>
  lf(source)
    .split('\n')
    .filter((l) => !LINE.test(l))
    .join('\n')

// The reason in a removal line for this title, or '' when the line is not for it or says less
// than 5 words.
function reasonFor(line, title) {
  const said = plain(line.replace(LINE, ''))
  if (!said.startsWith(`${title}":`)) return ''
  const reason = said.slice(title.length + 2).trim()
  const words = reason.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w))
  return words.length < 5 ? '' : reason
}

// What a change of a test file does to its tests. `checks` counts the checks in a text.
//   gone:     the tests that went with their own new line ({ title, text, reason })
//   missing:  the titles of the other tests that are not there any more
//   problems: what a change with such a line takes from the tests that stay, or from the code
//             around them
export function removal(before, after, checks = () => 0) {
  const was = readTests(before)
  const is = readTests(after)

  // A test stays when its title is still there. With a title used twice, the one with the same
  // text is the one that stayed, or else the one with the most checks.
  const left = [...is.tests]
  const stayed = new Map()
  const most = [...was.tests].sort((a, b) => checks(b.text) - checks(a.text))
  for (const same of [true, false])
    for (const t of most) {
      if (stayed.has(t)) continue
      const i = left.findIndex(
        (x) => x.title === t.title && (!same || x.text === t.text),
      )
      if (i >= 0) stayed.set(t, left.splice(i, 1)[0])
    }

  // Only a new line counts: a line that was there before excused an earlier removal.
  const old = was.lines.filter((l) => LINE.test(l)).map((l) => l.trim())
  const fresh = is.lines.filter((l) => {
    if (!LINE.test(l)) return false
    const i = old.indexOf(l.trim())
    if (i >= 0) old.splice(i, 1)
    return i < 0
  })

  const gone = []
  const missing = []
  for (const t of was.tests) {
    if (stayed.has(t)) continue
    const i = fresh.findIndex((l) => reasonFor(l, t.title))
    if (i < 0) missing.push(t.title)
    else gone.push({ ...t, reason: reasonFor(fresh.splice(i, 1)[0], t.title) })
  }

  const problems = []
  if (gone.length) {
    const less = (what, b, a) => {
      if (checks(a) < checks(b))
        problems.push(
          `takes checks out of ${what} (${checks(b)} -> ${checks(a)})`,
        )
    }
    for (const [b, a] of stayed) less(`the test "${b.title}"`, b.text, a.text)
    less('the code outside the tests', was.outside, is.outside)
  }
  return { gone, missing, problems }
}

// The old text without the tests that went. An edit may name a test without the spaces before it.
export const cut = (text, gone) =>
  gone.reduce((s, g) => s.replace(g.text.trim(), () => ''), text)
