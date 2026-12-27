// PreToolUse (Bash, PowerShell, Edit, Write, MultiEdit): data-loss commands, pushes to main and force
// pushes, approved pictures, and switching the guards off. Exit 2 blocks with the reason on stderr.
// An extra layer behind the GitHub "Lock main" ruleset and the deny rules in each project's
// .claude/settings.json, which cannot be talked around.
// From the video editor (branch workflow-setup), owner's yes 14 Dec 2026, without its inbox/
// raw-footage rule (a video editor piece) and with the plugin's own hooks/ and scripts/ locked.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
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
  stripHeredocs,
  fromPowerShell,
  testPathRe,
  dropRedirects,
  globRe,
  rootOf,
  rootsOf,
} from './lib.mjs'

const d = input()
const t = d.tool_input || {}
// The project folder. For a file tool it is the repository that holds the file (a ticket's
// worktree is its own copy, and a chat can start one folder above its repository), the same
// way guard-reviewed-tests.mjs and stop-check.mjs find it; for a Bash command, and for a
// file outside any repository, it is the folder the chat started in.
const slash = (p) => String(p ?? '').replace(/\\/g, '/')
const started = projectRoot(d)
const fileAbs = t.file_path
  ? posix.normalize(
      /^([A-Za-z]:)?\//.test(slash(t.file_path))
        ? slash(t.file_path)
        : `${slash(d.cwd || started)}/${slash(t.file_path)}`,
    )
  : ''
const root =
  fileAbs && ['Edit', 'Write', 'MultiEdit'].includes(d.tool_name)
    ? rootOf(fileAbs, started)
    : started
const N = (p) => norm(p, root, d.cwd)
const fail = (msg) => {
  console.error(
    `Blocked by the rule guard: ${msg} This is a never-ever rule (my-workflow rule book). If this message names a safe way that does what you need, use it; otherwise stop and ask the owner.`,
  )
  process.exit(2)
}
// Where a project's own files are read from: the project root when that folder is on this
// computer; on a root that does not exist here (a Windows root in a test) the hook's cwd.
// A file in another repository is never judged by this chat's project.
const basesOf = (r) =>
  existsSync(String(r)) ? [r] : [r, d.cwd, process.cwd()].filter(Boolean)
const readProjectAt = (r, rel) => {
  for (const base of basesOf(r)) {
    const f = `${String(base).replace(/\\/g, '/')}/${rel}`
    if (existsSync(f)) return readFileSync(f, 'utf8')
  }
  return ''
}
const readProject = (rel) => readProjectAt(root, rel)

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
  'git checkout of files overwrites them in the working folder. To switch a branch, use git switch <branch>; to read an old version, use git show <ref>:<path>. In a merge conflict, take one side of a file with git show :2:<path> > <path> (:2: is this branch, :3: is the branch that comes in), then git add <path>.'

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

// The folder where a command of the line runs: the chat's folder, moved by each `cd` before it.
let shellDir = d.cwd || root
// One line of git's own answer in a folder, or '' when git has none.
const gitSays = (dir, args) => {
  try {
    const r = spawnSync('git', args, {
      cwd: dir,
      encoding: 'utf8',
      timeout: 5000,
    })
    return r.status === 0 ? r.stdout.trim() : ''
  } catch {
    return ''
  }
}
const TEST_SCRIPT =
  'this changes the "test" script in package.json. The Stop hook and the tests workflow read the test command from .claude/stop-check.json: put the right command there, and tell the owner.'
const PUSH_FROM_MAIN =
  'Make a work branch first (git switch --no-track -c <branch>), push it with git push origin <branch>, and open a pull request.'

function checkBash(w) {
  const c0 = posix
    .basename(w[0].replace(/\\/g, '/'))
    .toLowerCase()
    .replace(/\.exe$/, '')
  const rest = w.slice(1)
  const has = (re) => rest.some((x) => re.test(x))
  if (/^(cd|pushd|set-location|sl)$/.test(c0)) {
    const to = rest.find((x) => !x.startsWith('-'))
    if (to) shellDir = resolve(shellDir, to)
  }

  // Rule 3: never lose work or data.
  if (
    c0 === 'rm' &&
    // -Force and -Filter are PowerShell words, not the letters f and r of rm.
    has(/^(-(?!for|fil)[a-z]*r[a-z]*|--recursive)$/i) &&
    has(/^(-(?!fil)[a-z]*f[a-z]*|--force)$/i)
  )
    fail(
      'rm with -r and -f deletes folders without asking. To clear your own temp folder, use rm -r <folder> without -f.',
    )
  // The Windows spellings: `rd /s /q` and `del /s /q` of cmd (Git Bash writes `//s`), and
  // `Remove-Item -Recurse -Force` with its other names and its shortened options.
  const cmdSwitch = (letter) =>
    rest.some(
      (x) =>
        /^(\/{1,2}[a-z](:[^/]*)?)+$/i.test(x) &&
        new RegExp(`/${letter}(?![a-z])`, 'i').test(x),
    )
  if (/^(rd|rmdir|del|erase)$/.test(c0) && cmdSwitch('s') && cmdSwitch('q'))
    fail(
      `${c0} with /s and /q deletes everything below a folder without asking. To clear your own temp folder, use rm -r <folder>, or in PowerShell Remove-Item -Recurse <folder> without -Force.`,
    )
  if (
    /^(remove-item|ri|rm|rd|rmdir|del|erase)$/.test(c0) &&
    has(/^-r(e(c(u(r(se?)?)?)?)?)?(:\$?true)?$/i) &&
    has(/^-f(o(r(ce?)?)?)?(:\$?true)?$/i)
  )
    fail(
      'Remove-Item with -Recurse and -Force deletes folders without asking. To clear your own temp folder, use Remove-Item -Recurse <folder> without -Force.',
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
      // The words of the push that are not options: the remote, then what to push. An option
      // that takes its value as the next word (-o x, --repo x) keeps that word out of the list.
      const named = []
      for (let i = 0; i < a.length; i++) {
        if (/^(-o|--push-option|--repo|--receive-pack|--exec)$/.test(a[i])) i++
        else if (!a[i].startsWith('-')) named.push(a[i])
      }
      // Where the push runs, and the branch that it stands on there.
      let dir = shellDir
      const ci = g.all.findIndex((x) => x === '-C')
      if (ci > 0 && g.all[ci + 1]) dir = resolve(dir, g.all[ci + 1])
      const here = gitSays(dir, ['symbolic-ref', '--short', '-q', 'HEAD'])
      const toMain = (x) =>
        String(x)
          .replace(/^refs\/heads\//i, '')
          .toLowerCase() === 'main'
      const pushDest = (x) => {
        const spec = x.replace(/^\+/, '')
        const dest = spec.split(':').pop()
        // "HEAD" or "@" with no destination means the branch that the folder stands on.
        return !spec.includes(':') && /^(HEAD|@)$/.test(dest) ? here : dest
      }
      for (const x of named.slice(1))
        if (toMain(pushDest(x)))
          fail(
            toMain(x.replace(/^\+/, '').split(':').pop())
              ? 'this pushes to main. Push your own branch and open a pull request.'
              : `this folder stands on main, so this pushes to main. ${PUSH_FROM_MAIN}`,
          )
      // A remote that is itself named "main" is no branch; a lone word "main" is still read
      // as the branch, as before.
      if (named.length === 1 && toMain(named[0]))
        fail(
          'this pushes to main. Push your own branch and open a pull request.',
        )
      // No branch named: git picks it from the folder's own state, so read that state.
      // (--tags alone sends only tags; --follow-tags sends the branch too.)
      if (named.length < 2 && !ga(/^--tags$/)) {
        if (toMain(here))
          fail(
            `this folder stands on main, so a push with no branch name pushes to main. ${PUSH_FROM_MAIN}`,
          )
        const follows = here
          ? gitSays(dir, ['config', '--get', `branch.${here}.merge`])
          : ''
        if (toMain(follows))
          fail(
            `the branch ${here} follows main (it was made from origin/main with tracking), so a push with no branch name aims at main. Push it by name: git push origin ${here}.`,
          )
        if (gitSays(dir, ['config', '--get', 'push.default']) === 'matching')
          fail(
            'push.default is "matching" here, so a push with no branch name pushes every branch that GitHub also has, main included. Push your branch by name: git push origin <branch>.',
          )
        const remote = named[0] || 'origin'
        for (const spec of gitSays(dir, [
          'config',
          '--get-all',
          `remote.${remote}.push`,
        ])
          .split('\n')
          .filter(Boolean))
          if (toMain(pushDest(spec)))
            fail(
              `the git settings of this folder send a push with no branch name to main (remote.${remote}.push). Push your branch by name: git push origin <branch>.`,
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
    fail(TEST_SCRIPT)
}

// Rule 8: the archive (docs/ARCHIVE.md, rule F05) is closed. Reading it needs the owner's yes:
// the owner's latest message says "open the archive". Nobody edits it: entries are only added
// at the end (a ">>" append or "tee -a"), and a new archive may be written once from the starter.
const ARCHIVE = /(^|[^\w.-])archive\.md(?![\w.-])/i
// The plugin's starter for a new archive (templates/project/docs/ARCHIVE.md) is not an archive:
// rule F05 says to make a project's first archive from it, so it must be readable.
const STARTER = /(^|\/)templates\/project\/docs\/archive\.md$/i
const isArchive = (p) => {
  const s = String(p ?? '').replace(/\\/g, '/')
  return ARCHIVE.test(s) && !STARTER.test(s)
}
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
    'docs/ARCHIVE.md is the closed archive of old decisions (rule F05). Read it only when the owner\'s latest message says "open the archive". To search the other files, leave it out by name: grep -rn --exclude=ARCHIVE.md <words> .',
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
// A script can open the archive too, and then the command does not name it (27 Dec 2026,
// D-0037). So the guard reads the code that a command runs: the script file, code after -c or
// -e, and a here-document. It looks for the archive as a file name in that code. It cannot
// see a name that the script puts together or finds by itself, or one in a file it imports.
const RUNNER =
  /^(python[\d.]*|py|node|nodejs|deno|bun|tsx|ts-node|ruby|perl|php|bash|sh|zsh|dash|ksh|source|\.|pwsh|powershell)$/
const SHELL_CODE = /^(bash|sh|zsh|dash|ksh|source|\.|pwsh|powershell)$/
const CODE_FILE = /\.([cm]?[jt]sx?|py|rb|pl|php|sh|bash|zsh|ps1)$/i
const codeNamesArchive = (code, shell) => {
  if (shell)
    return commands(code).some(({ w, prose }) => {
      const g = git(w)
      if (g && ['add', 'commit', 'status'].includes(g.sub)) return false
      return archiveArgs(w, prose).length > 0
    })
  return lf(code)
    .split('\n')
    .some((line) => {
      // A note, a line that leaves the archive out, and an append at its end read nothing.
      if (/^\s*(#|\/\/|\*)/.test(line)) return false
      if (/exclude|skip|ignore|!=|\bnot in\b/i.test(line)) return false
      if (/>>|append|,\s*(mode\s*=\s*)?(['"])ab?\2/i.test(line)) return false
      // The name as a whole text ('docs/ARCHIVE.md'), or behind a command that reads. A
      // sentence that only mentions the archive is no file name.
      const names = [
        ...line.matchAll(/(['"])([^'"`\s]*archive\.md)\1/gi),
        // Backticks hold a file name in JavaScript, and only mark a word in a sentence.
        ...line.matchAll(/(?:^|[([,=:+?])\s*(`)([^'"`\s]*archive\.md)`/gi),
        ...line.matchAll(
          /()\b(?:cat|head|tail|less|grep|sed|awk|show)\s(?:[^'"`]*[\s:])?([^'"`\s]*archive\.md)/gi,
        ),
      ]
      return names.some((m) => isArchive(m[2]))
    })
}
function scriptReadsArchive(w, dir, docs) {
  const nameOf = (x) =>
    posix
      .basename(String(x).replace(/\\/g, '/'))
      .toLowerCase()
      .replace(/\.exe$/, '')
  const at = /^(npx|bunx|pnpm|uv|uvx|poetry)$/.test(nameOf(w[0]))
    ? w.findIndex((x, i) => i > 0 && i < 4 && RUNNER.test(nameOf(x)))
    : 0
  const runner = at < 0 ? '' : nameOf(w[at])
  const direct = /[\\/]/.test(w[0]) && !RUNNER.test(runner)
  if (!direct && !RUNNER.test(runner)) return false
  const rest = direct ? [w[0]] : w.slice(at + 1)
  const fileOf = (x) => {
    try {
      const f = resolve(dir, x)
      return statSync(f).isFile() ? f : ''
    } catch {
      return ''
    }
  }
  const evalAt = SHELL_CODE.test(runner)
    ? -1
    : rest.findIndex((x) => /^(-[a-z]*[cep]|--eval|--print)$/i.test(x))
  if (evalAt >= 0 && codeNamesArchive(rest[evalAt + 1] || '', false))
    return true
  const script =
    evalAt >= 0
      ? ''
      : rest.find((x) => !x.startsWith('-') && (fileOf(x) || CODE_FILE.test(x)))
  const shell =
    SHELL_CODE.test(runner) || /\.(sh|bash|zsh|ps1)$/i.test(script || '')
  // Code that this same command writes or hands over in a here-document.
  const names = script ? [nameOf(script)] : direct ? [] : [runner]
  if (
    docs.some(
      ({ head, body }) =>
        names.some((n) => head.toLowerCase().includes(n)) &&
        codeNamesArchive(body, shell),
    )
  )
    return true
  const file = script ? fileOf(script) : ''
  if (!file || testPathRe.test(slash(file)) || isPluginGuard(file, root, d.cwd))
    return false
  if (statSync(file).size > 2e6) return false
  let code = readFileSync(file, 'utf8')
  // Of a script that the project already holds, only the lines that are new since the last
  // commit count: the rest came in through a pull request, for example a check that keeps
  // the archive in order.
  const folder = posix.dirname(slash(file))
  if (gitSays(folder, ['ls-files', '--', file]))
    code = gitSays(folder, ['diff', 'HEAD', '-U0', '--', file])
      .split('\n')
      .filter((l) => /^\+(?!\+\+ )/.test(l))
      .map((l) => l.slice(1))
      .join('\n')
  if (/\.ps1$/i.test(file)) code = fromPowerShell(code)
  return codeNamesArchive(code, shell)
}
if (['Read', 'Grep', 'Glob'].includes(d.tool_name)) {
  const named = [t.file_path, t.path, t.glob, t.pattern].filter(
    (x) => x && (d.tool_name !== 'Grep' || x !== t.pattern),
  )
  if (named.some(isArchive) && !ownerOpened()) closed()
  process.exit(0)
}
if (d.tool_name === 'Bash') {
  const docs = []
  stripHeredocs(t.command || '', docs)
  let dir = d.cwd || root
  for (const { w, prose } of commands(t.command || '')) {
    const g = git(w)
    if (g && ['add', 'commit', 'status'].includes(g.sub)) continue
    if (archiveArgs(w, prose).length && !ownerOpened()) closed()
    if (!w.length) continue
    if (/^(cd|pushd|set-location|sl)$/i.test(w[0])) {
      const to = w.slice(1).find((x) => !x.startsWith('-'))
      if (to) dir = resolve(dir, to)
    }
    if (scriptReadsArchive(w, dir, docs) && !ownerOpened())
      fail(
        'the code that this command runs names docs/ARCHIVE.md, the closed archive of old decisions (rule F05). Take the archive out of its list of files, or leave it out in one line that says so (for example if (file !== "docs/ARCHIVE.md")). Read it only when the owner\'s latest message says "open the archive".',
      )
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

// The file rules (6 and 7), for one project root. They run for every folder above the file
// that holds a .git, and for the folder the chat started in when the file is inside it.
function fileRules(root) {
  const rel = norm(t.file_path || '', root, d.cwd)
  // Windows reads `side.svg.`, `side.svg ` and `side.svg::$DATA` as the file `side.svg`.
  const pic = rel
    .replace(/::\$data$/, '')
    .split('/')
    .map((part) => part.replace(/[. ]+$/, '') || part)
    .join('/')
  // Rule 6: never change an approved picture without the owner. A picture that is not there yet
  // is new, not changed: the first copy of an approved picture may be saved at a listed path.
  // Case is ignored on the way (Windows and macOS ignore it), so `Approved/T.png` is `t.png`.
  const existsNoCase = (base, relPath) => {
    let dir = slash(base).replace(/\/+$/, '')
    for (const part of relPath.split('/')) {
      let names
      try {
        names = readdirSync(dir)
      } catch {
        return false
      }
      const hit = names.find((n) => n.toLowerCase() === part)
      if (!hit) return false
      dir = `${dir}/${hit}`
    }
    return true
  }
  const list = readProjectAt(root, 'docs/design/approved-pictures.txt')
  const globs = list
    .split('\n')
    .map((l) => l.trim().toLowerCase())
    .filter((l) => l && !l.startsWith('#'))
  if (
    globs.some((g) => globRe(g).test(pic)) &&
    (basesOf(root).some((b) => existsNoCase(b, pic)) ||
      (fileAbs && existsSync(fileAbs)))
  )
    fail(
      `${rel} is an approved picture. Without the owner's yes for this picture: leave it. With the owner's yes: the change goes in with a commit whose message has the line "guard-change-approved: <the owner's yes, at least 5 words>" in the commit that changes the picture, and the pull request says so at its top (rules G13 and G14). A new picture file at a listed path is not blocked.`,
    )

  // Rule 7: never switch the guards off. Each edit as an {old, new} pair.
  const before = readProjectAt(root, rel)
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
    if (before && scripts(before) !== scripts(after)) fail(TEST_SCRIPT)
  }
}
const inside = (dir) => {
  const f = fileAbs.toLowerCase()
  const r = slash(dir).replace(/\/+$/, '').toLowerCase()
  return f.startsWith(r + '/')
}
const roots = fileAbs ? rootsOf(fileAbs) : []
if (!roots.length || (inside(started) && !roots.includes(slash(started))))
  roots.push(started)
for (const r of roots) fileRules(r)
process.exit(0)
