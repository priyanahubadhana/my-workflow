// PreToolUse (Bash, Edit, Write, MultiEdit): data-loss git commands, pushes to main and force
// pushes, approved pictures, and switching the guards off. Exit 2 blocks with the reason on stderr.
// An extra layer behind the GitHub "Lock main" ruleset and the deny rules in each project's
// .claude/settings.json, which cannot be talked around.
// From the video editor (branch workflow-setup), owner's yes 14 Dec 2026, without its inbox/
// raw-footage rule (a video editor piece) and with the plugin's own hooks/ and scripts/ locked.
import { readFileSync, existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { posix, resolve } from 'node:path'
import {
  input,
  lf,
  commands,
  git,
  norm,
  projectRoot,
  isPluginGuard,
  dropRedirects,
  globRe,
} from './lib.mjs'

const d = input()
const t = d.tool_input || {}
const root = projectRoot(d)
const N = (p) => norm(p, root, d.cwd)
const fail = (msg) => {
  console.error(
    `Blocked by the rule guard: ${msg} This is a never-ever rule (my-workflow rule book). If this message names a safe way that does what you need, use it; otherwise stop and ask the owner.`,
  )
  process.exit(2)
}
// Project files are read from the project root; on a path that does not exist here (a Windows
// root in a test) fall back to the hook's cwd.
const readProject = (rel) => {
  for (const base of [root, d.cwd, process.cwd()]) {
    const f = `${String(base).replace(/\\/g, '/')}/${rel}`
    if (base && existsSync(f)) return readFileSync(f, 'utf8')
  }
  return ''
}

// Destination of cp/mv/install/rsync: the -t / --target-directory value, else the last non-option word.
const destOf = (rest) => {
  const i = rest.findIndex(
    (x) => x === '-t' || /^--target-directory(=|$)/.test(x),
  )
  if (i >= 0)
    return rest[i].includes('=')
      ? rest[i].split('=').slice(1).join('=')
      : rest[i + 1] || ''
  const plain = rest.filter((x) => !x.startsWith('-'))
  return plain[plain.length - 1] || ''
}
const GIT_UNDO =
  'this throws away unsaved changes. Commit or stash the work first, or ask the owner.'
const CHECKOUT_FILES =
  'git checkout of files overwrites them in the working folder. To switch a branch, use git switch <branch>; to read an old version, use git show <ref>:<path>.'

// Is this word a branch, tag or commit in the folder where the git command runs? Git
// switches to the branch even when a file of the same name exists, so a branch name is safe.
const isRef = (word, g) => {
  let dir = d.cwd || root
  const i = g.all.findIndex((x) => x === '-C')
  if (i > 0 && g.all[i + 1]) dir = resolve(dir, g.all[i + 1])
  try {
    const r = spawnSync(
      'git',
      ['rev-parse', '--verify', '--quiet', `${word}^{commit}`],
      { cwd: dir, encoding: 'utf8', timeout: 5000 },
    )
    return r.status === 0
  } catch {
    return false
  }
}

function checkBash(w) {
  const c0 = posix
    .basename(w[0].replace(/\\/g, '/'))
    .toLowerCase()
    .replace(/\.exe$/, '')
  const rest = w.slice(1)
  const has = (re) => rest.some((x) => re.test(x))

  // Rule 3: never lose work or data.
  if (
    c0 === 'rm' &&
    has(/^(-[a-z]*r[a-z]*|--recursive)$/i) &&
    has(/^(-[a-z]*f[a-z]*|--force)$/i)
  )
    fail(
      'rm with -r and -f deletes folders without asking. To clear your own temp folder, use rm -r <folder> without -f.',
    )
  const g = git(w)
  if (g) {
    const a = dropRedirects(g.args)
    const ga = (re) => a.some((x) => re.test(x))
    const stagedOnly =
      g.sub === 'restore' &&
      ga(/^(--staged|-[a-z]*S[a-z]*)$/) &&
      !ga(/^(--worktree|-[a-z]*W[a-z]*)$/)
    if (
      (g.sub === 'checkout' || g.sub === 'restore') &&
      !stagedOnly &&
      a.includes('.')
    )
      fail(GIT_UNDO)
    // checkout of files: `-- path`, `<ref> path`, or one word that is an existing path.
    if (
      g.sub === 'checkout' &&
      !ga(/^(-[a-z]*[bBct][a-z]*|--orphan|--track|--detach|--no-track)$/)
    ) {
      const plain = a.filter((x) => !x.startsWith('-'))
      if (
        a.includes('--') ||
        plain.length >= 2 ||
        (plain.length === 1 &&
          readProject(plain[0]) !== '' &&
          !isRef(plain[0], g))
      )
        fail(CHECKOUT_FILES)
    }
    if (g.sub === 'checkout' && ga(/^(-[a-z]*f[a-z]*|--force)$/))
      fail(
        'git checkout -f throws away unsaved changes. Commit or stash first, then use git switch <branch>.',
      )
    if (
      g.sub === 'switch' &&
      ga(/^(-[a-z]*f[a-z]*|--force|--discard-changes)$/)
    )
      fail(
        'git switch -f throws away unsaved changes. Commit or stash first, then git switch <branch>.',
      )
    if (
      g.sub === 'restore' &&
      (!ga(/^(--staged|-[a-z]*S[a-z]*)$/) ||
        ga(/^(--worktree|-[a-z]*W[a-z]*)$/))
    )
      fail(
        'git restore overwrites files in the working folder. To unstage, use git restore --staged <file>; to read an old version, use git show <ref>:<path>.',
      )
    if (g.sub === 'reset' && ga(/^--hard$/))
      fail(
        'git reset --hard throws away unsaved changes. Use git reset --soft, or commit or stash first.',
      )
    if (g.sub === 'stash' && /^(drop|clear)$/.test(a[0] || ''))
      fail(
        'this deletes saved work in the stash. Leave the stash, or ask the owner.',
      )
    if (g.sub === 'branch') {
      const del = ga(/^(-[a-z]*d[a-z]*|--delete)$/)
      const force = ga(/^(-f|--force)$/)
      if (ga(/^-[a-z]*D[a-z]*$/) || (del && force))
        fail(
          'this force-deletes a branch. Use git branch -d, which deletes only a merged branch.',
        )
    }
    if (g.sub === 'clean')
      fail(
        'git clean deletes untracked files. To only look, use git status --short or git ls-files --others --exclude-standard. Move files, or delete one named file with rm.',
      )
    // Rule 5: never push to main.
    if (g.sub === 'push') {
      if (ga(/^--(all|mirror)$/))
        fail(
          'this pushes every branch, main included. Push your own branch and open a pull request.',
        )
      if (
        ga(
          /^(--force|--force-with-lease(=.*)?|--force-if-includes|-[a-z]*f[a-z]*)$/,
        ) ||
        a.some((y) => y.startsWith('+'))
      )
        fail(
          'a force push can overwrite the remote history. Fetch and merge, then push again.',
        )
      for (const x of a.filter((y) => !y.startsWith('-'))) {
        const dest = x
          .replace(/^\+/, '')
          .split(':')
          .pop()
          .replace(/^refs\/heads\//i, '')
        if (dest.toLowerCase() === 'main')
          fail(
            'this pushes to main. Push your own branch and open a pull request.',
          )
      }
    }
    return
  }

  // Rule 7: the test script in package.json. A Bash write to package.json is blocked, except a
  // version bump with sed/perl (s/0.1.0/0.2.0/).
  const isPkg = (x) =>
    /(^|\/)package\.json$/.test(
      N(
        String(x)
          .replace(/^\d*>>?/, '')
          .replace(/^of=/, ''),
      ),
    )
  const VERSION_EXPR = /^s([/|#,])\d+(\.\d+)*\1\d+(\.\d+)*\1g?$/
  if (/^(sed|perl)$/.test(c0) && has(/^-[a-z]*i/) && rest.some(isPkg)) {
    const exprs = rest.filter((x) => !x.startsWith('-') && !isPkg(x))
    if (!exprs.length || !exprs.every((x) => VERSION_EXPR.test(x)))
      fail('this rewrites package.json (only a version bump is allowed here).')
  } else if (
    /^(tee|dd|truncate|mv|move|rm|unlink|del|ren|rename)$/.test(c0) &&
    rest.some(isPkg)
  )
    fail('this rewrites package.json.')
  else if (/^(cp|copy|install|ln|rsync)$/.test(c0) && isPkg(destOf(rest)))
    fail('this overwrites package.json.')
  if (
    w.some(
      (x, i) =>
        /^\d*>>?/.test(x) && isPkg(x.replace(/^\d*>>?/, '') || w[i + 1] || ''),
    )
  )
    fail('this redirects into package.json.')
  if (
    c0 === 'npm' &&
    rest[0] === 'pkg' &&
    /scripts\.(pre|post)?test\b/.test(rest.join(' ')) &&
    /^(set|delete)$/.test(rest[1] || '')
  )
    fail('this changes the "test" script in package.json.')
}

// Rule 8: the archive (docs/ARCHIVE.md, rule F05) is closed. Reading it needs the owner's yes:
// the owner's latest message says "open the archive". Nobody edits it: entries are only added
// at the end (a ">>" append or "tee -a"), and a new archive may be written once from the starter.
const ARCHIVE = /(^|[^\w.-])archive\.md(?![\w.-])/i
const isArchive = (p) => ARCHIVE.test(String(p ?? '').replace(/\\/g, '/'))
function ownerOpened() {
  let lines = []
  try {
    lines = lf(readFileSync(d.transcript_path, 'utf8')).split('\n')
  } catch {
    return false
  }
  for (let i = lines.length - 1; i >= 0; i--) {
    let e
    try {
      e = JSON.parse(lines[i])
    } catch {
      continue
    }
    if (e?.type !== 'user') continue
    const c = e.message?.content
    const parts = typeof c === 'string' ? [{ type: 'text', text: c }] : c || []
    if (parts.some((x) => x?.type === 'tool_result')) continue
    const text = parts
      .filter((x) => x?.type === 'text')
      .map((x) => x.text)
      .join(' ')
    if (!text.trim()) continue
    return /\bopen the archive\b/i.test(text)
  }
  return false
}
const closed = () =>
  fail(
    'docs/ARCHIVE.md is the closed archive of old decisions (rule F05). Read it only when the owner\'s latest message says "open the archive".',
  )
const archiveArgs = (w, prose = []) => {
  // Words that name the archive, minus append targets (">> file", ">>file", "tee -a file"),
  // quoted prose ("see the archive file") and the text of echo/printf, which read nothing.
  const c0 = posix.basename(String(w[0]).replace(/\\/g, '/'))
  const say = /^(echo|printf)$/.test(c0)
  const tee = c0 === 'tee'
  const append = tee && w.some((x) => /^(-a|--append)$/.test(x))
  return w.filter((x, i) => {
    if (!isArchive(x) || prose[i]) return false
    // An exclude flag keeps the archive out of a search; it reads nothing (plan 18 Dec, 5.2).
    if (
      /^--exclude(-dir)?=/.test(x) ||
      /^--exclude(-dir)?$/.test(w[i - 1] || '')
    )
      return false
    // echo and printf only print; their words count only as an overwrite target ("> file").
    if (say && !(/^\d*>(?!>)/.test(x) || /^\d*>$/.test(w[i - 1] || '')))
      return false
    if (/^>>/.test(x) || w[i - 1] === '>>') return false
    if (append && i > 0 && !/^>/.test(x) && w[i - 1] !== '>') return false
    return true
  })
}
if (['Read', 'Grep', 'Glob'].includes(d.tool_name)) {
  const named = [t.file_path, t.path, t.glob, t.pattern].filter(
    (x) => x && (d.tool_name !== 'Grep' || x !== t.pattern),
  )
  if (named.some(isArchive) && !ownerOpened()) closed()
  process.exit(0)
}
if (d.tool_name === 'Bash') {
  for (const { w, prose } of commands(t.command || '')) {
    const g = git(w)
    if (g && ['add', 'commit', 'status'].includes(g.sub)) continue
    if (archiveArgs(w, prose).length && !ownerOpened()) closed()
  }
}
if (['Edit', 'MultiEdit'].includes(d.tool_name) && isArchive(t.file_path))
  fail(
    'docs/ARCHIVE.md is never edited (rule F05). Add an old entry at the end with a ">>" append.',
  )
if (
  d.tool_name === 'Write' &&
  isArchive(t.file_path) &&
  [t.file_path, `${root}/${t.file_path}`, `${d.cwd}/${t.file_path}`].some((f) =>
    existsSync(String(f)),
  )
)
  fail(
    'docs/ARCHIVE.md already exists and is never rewritten (rule F05). Add an old entry at the end with a ">>" append.',
  )

if (d.tool_name === 'Bash') {
  for (const { w } of commands(t.command || '')) if (w.length) checkBash(w)
  process.exit(0)
}

const rel = N(t.file_path || '')
// Rule 6: never change an approved picture without the owner.
const list = readProject('docs/design/approved-pictures.txt')
const globs = list
  .split('\n')
  .map((l) => l.trim().toLowerCase())
  .filter((l) => l && !l.startsWith('#'))
if (globs.some((g) => globRe(g).test(rel)))
  fail(`${rel} is an approved picture.`)

// Rule 7: never switch the guards off. Each edit as an {old, new} pair.
const before = readProject(rel)
const pairs =
  d.tool_name === 'Write'
    ? [{ old: before, new: String(t.content ?? '') }]
    : d.tool_name === 'MultiEdit'
      ? (t.edits || []).map((e) => ({
          old: String(e.old_string ?? ''),
          new: String(e.new_string ?? ''),
          all: e.replace_all,
        }))
      : [
          {
            old: String(t.old_string ?? ''),
            new: String(t.new_string ?? ''),
            all: t.replace_all,
          },
        ]
const allOld = pairs.map((p) => p.old).join('\n')
const allNew = pairs.map((p) => p.new).join('\n')
const denyOf = (txt) => {
  try {
    return JSON.parse(txt).permissions?.deny || []
  } catch {
    return null
  }
}
const count = (s, re) => (s.match(re) || []).length

if (isPluginGuard(t.file_path || '', root, d.cwd))
  fail(`${t.file_path} is one of the my-workflow guards themselves.`)
if (/^(\.githooks|\.claude\/hooks)\//.test(rel))
  fail(`${rel} is one of the guards themselves.`)
if (/^\.claude\/settings(\.local)?\.json$/.test(rel)) {
  if (/disableAllHooks"?\s*:\s*(?!false)/.test(allNew))
    fail('this switches every hook off.')
  if (rel === '.claude/settings.local.json' && /"hooks"\s*:/.test(allNew))
    fail('hooks do not belong in settings.local.json.')
  if (rel === '.claude/settings.json') {
    // No entry of permissions.deny may disappear.
    const oldDeny = denyOf(before)
    if (oldDeny) {
      let after = before
      if (d.tool_name === 'Write') after = pairs[0].new
      else
        for (const p of pairs)
          after = p.all
            ? after.split(p.old).join(p.new)
            : after.replace(p.old, () => p.new)
      const newDeny = denyOf(after)
      if (!newDeny || oldDeny.some((x) => !newDeny.includes(x)))
        fail('this removes an entry from permissions.deny in settings.json.')
    }
    for (const re of [/"PreToolUse"/g, /\.claude\/hooks\//g])
      if (count(allNew, re) < count(allOld, re))
        fail('this removes or renames a hook in settings.json.')
  }
}
if (rel === 'package.json') {
  let after = before
  if (d.tool_name === 'Write') after = pairs[0].new
  else
    for (const p of pairs)
      after = p.all
        ? after.split(p.old).join(p.new)
        : after.replace(p.old, () => p.new)
  const scripts = (txt) => {
    try {
      const s = JSON.parse(txt).scripts || {}
      return JSON.stringify([s.test, s.pretest, s.posttest])
    } catch {
      return 'unreadable'
    }
  }
  if (before && scripts(before) !== scripts(after))
    fail('this changes the "test" script in package.json.')
}
process.exit(0)
