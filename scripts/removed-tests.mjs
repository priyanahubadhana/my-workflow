// How a test goes when the owner approved its removal (rules G01 and G02; owner, 23 Dec 2026,
// D-0033). In one edit the test goes and its own new comment line comes into the same file:
//   // test-guard-reason: removed test "<its title>": <who said yes, and why it may go>
// The reason has at least 5 words. The file itself stays, and every test that stays keeps its
// checks. These lines are the "removed tests" list of rule G02.
// Used by the test guard (guard-tests.mjs) and by the guard of the reviewer's tests
// (guard-reviewed-tests.mjs), live and in the replay of a pull request.
//
// A test is read by its lines and their indentation, not by its brackets: a quote inside a
// regular expression, as in /owner's/, hides from a bracket reader where the test ends. Code
// that is not indented in the usual way is read too short, so its removal stays blocked.
import { lf } from './lib.mjs'

const CALL =
  /(?:it|test)(?:\.(?:only|skip|todo|each|for|fails?|failing|fixme|concurrent|sequential|runIf|skipIf))*\s*[(`<]/
    .source
const START = new RegExp(`^\\s*${CALL}`)
// A second test further on in the same line: the two can't be told apart by lines.
const SECOND = new RegExp(`[)}\\];,][ \\t]*${CALL}`)
const LINE = /^\s*\/\/\s*test-guard-reason:\s*removed test "/

// A tab counts as four spaces, for a file that holds both.
const depth = (line) => line.match(/^\s*/)[0].replace(/\t/g, '    ').length

// Reads one line of code: is a text in backticks open at its end, and how many brackets does
// it open and not close?
function scan(line, open) {
  let net = 0
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '\\') i++
    else if (c === '`') open = !open
    else if (open) continue
    else if (c === '"' || c === "'") {
      let end = i + 1
      while (end < line.length && line[end] !== c)
        end += line[end] === '\\' ? 2 : 1
      if (end < line.length) i = end
    } else if (c === '/' && line[i + 1] === '/') break
    else if ('([{'.includes(c)) net++
    else if (')]}'.includes(c)) net--
  }
  return { open, net }
}

// The line after the last line of the test that starts at `from`. A test holds its deeper lines
// and ends at the closing line of its own depth. `])('title', () => {` closes a table and opens
// the test itself, so the reading goes on there. Lines of a text in backticks may stand at any
// depth. Where another test starts, the reading stops.
function endOf(lines, from, ticks = true) {
  const own = depth(lines[from])
  let { open, net } = scan(lines[from], false)
  if (!open && !net) return from + 1
  let i = from + 1
  for (; i < lines.length; i++) {
    const line = lines[i]
    const deeper = !line.trim() || depth(line) > own
    const inText = ticks && open
    const now = scan(line, inText)
    net += now.net
    if (!deeper && depth(line) === own && /^\s*[)\]}]/.test(line)) {
      if (!/(?:[{([,]|=>)$/.test(line.trimEnd())) return i + 1
    } else if (!deeper && inText && /^\s*`/.test(line)) {
      if (!net && !now.open) return i + 1
    } else if (START.test(line) ? !(deeper && inText) : !(deeper || inText))
      break
    open = now.open
  }
  // A backtick that is never closed was no text (a regular expression): read without it.
  return ticks && open ? endOf(lines, from, false) : i
}

// The title in quotes, or the first line of a test that has none (`test(name, () => {`).
const TITLE = /\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1\s*[,)]/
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
    if (!START.test(lines[i])) {
      outside.push(lines[i++])
      continue
    }
    const to = endOf(lines, i)
    // Empty lines after a test are not a part of it: an edit does not name them.
    const text = lines.slice(i, to).join('\n').trimEnd()
    if (SECOND.test(text)) outside.push(text)
    else tests.push({ title: titleOf(text), text })
    i = to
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

// The old text without the tests that went.
export const cut = (text, gone) =>
  gone.reduce((s, g) => s.replace(g.text, () => ''), text)
