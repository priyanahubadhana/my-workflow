// Shared helpers for the guards: read the hook JSON, split shell commands into words,
// and turn any path (Windows or POSIX, absolute or relative) into one comparable form.
// From the video editor (branch workflow-setup, .claude/hooks/lib.mjs), owner's yes 14 Dec 2026.
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { posix, win32 } from 'node:path'
import { fileURLToPath } from 'node:url'

// Is this module the script that node was started with? Use this, never a
// string compare of import.meta.url with "file://" plus process.argv[1]: on
// Windows argv[1] is C:\\...\\x.mjs and import.meta.url is file:///C:/.../x.mjs,
// so that compare never matches and the hook silently does nothing (owner's
// PC test, 17 Dec 2026).
// Windows files often end lines with CRLF (a git checkout with autocrlf, or an
// editor). Parse every text as LF so a line test never sees a stray \r.
export const lf = (text) => String(text ?? '').replace(/\r\n?/g, '\n')

// The text of a file after an Edit, MultiEdit or Write call. `disk` is the file as it is now,
// read through `lf`: an edit names its text with plain line ends, also for a Windows file.
export function afterEdit({ tool_name, tool_input: t = {} }, disk) {
  if (tool_name === 'Write') return lf(t.content)
  const edits = tool_name === 'MultiEdit' ? t.edits || [] : [t]
  return edits.reduce((text, e) => {
    const [from, to] = [lf(e.old_string), lf(e.new_string)]
    return e.replace_all && from
      ? text.replaceAll(from, () => to)
      : text.replace(from, () => to)
  }, disk)
}

export function isMain(
  metaUrl,
  argv1 = process.argv[1],
  windows = process.platform === 'win32',
) {
  if (!argv1) return false
  const path = windows ? win32 : posix
  const norm = (p) => {
    const r = path.resolve(p)
    return windows ? r.toLowerCase() : r
  }
  const self = norm(fileURLToPath(metaUrl, { windows }))
  if (self === norm(argv1)) return true
  try {
    return self === norm(realpathSync(argv1))
  } catch {
    return false
  }
}

// The hook input. A command of Claude's PowerShell tool comes out as a Bash call whose text the
// word split can read, so each guard checks both shells in one place (27 Dec 2026, D-0037).
export function input() {
  let d
  try {
    d = JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
  if (d?.tool_name !== 'PowerShell') return d
  const command = fromPowerShell(d.tool_input?.command)
  return {
    ...d,
    tool_name: 'Bash',
    tool_input: { ...d.tool_input, command },
  }
}

// PowerShell text for the word split: a line that goes on after a backtick is one line, a
// here-string is a text and no command, and a { block } outside quotes holds commands.
export function fromPowerShell(cmd) {
  const text = lf(cmd)
    .replace(/@(['"])\n[\s\S]*?\n\1@/g, '""')
    .replace(/`\n/g, ' ')
  let out = ''
  let q = ''
  for (const ch of text) {
    if (q) {
      if (ch === q) q = ''
    } else if (ch === '"' || ch === "'") q = ch
    out += !q && /[{}]/.test(ch) ? ';' : ch
  }
  return out
}

// Quote-aware word split. Backslashes stay (Windows paths); quotes are dropped.
// Each word also says whether it is prose: quoted text with a space in it ("see the
// archive file"), which is a message, not a file name.
export function wordInfo(s) {
  const out = []
  let cur = ''
  let q = ''
  let has = false
  for (const ch of String(s)) {
    if (q) {
      if (ch === q) q = ''
      else cur += ch
    } else if (ch === '"' || ch === "'") {
      q = ch
      has = true
    } else if (/\s/.test(ch)) {
      if (cur || has) out.push({ v: cur, prose: has && /\s/.test(cur) })
      cur = ''
      has = false
    } else cur += ch
  }
  if (cur || has) out.push({ v: cur, prose: has && /\s/.test(cur) })
  return out
}
export const words = (s) => wordInfo(s).map((x) => x.v)

// Shell redirections are not arguments: `2>/dev/null`, `>out.txt`, `2>&1`, and a bare
// `>` / `>>` / `<` / `2>` with the word after it. Returns the arguments without them.
export function dropRedirects(args) {
  const out = []
  for (let i = 0; i < args.length; i++) {
    const x = String(args[i])
    if (/^\d*(>>?|<)(&\d+|&-)?$/.test(x)) {
      i++
      continue
    }
    if (/^\d*(>>?|<)/.test(x) || /^&>>?/.test(x)) continue
    out.push(x)
  }
  return out
}

// Here-document bodies (`cat > f <<'EOF' ... EOF`) are text, not commands, unless a shell
// reads them (`bash <<EOF`), so they are taken out before the split into commands. `docs`
// collects what was taken out: the line that opens it and its text.
const SHELL_WORD = /^(bash|sh|zsh|dash|ksh|sudo|env|eval|xargs|source|\.)$/i
export function stripHeredocs(cmd, docs = []) {
  const lines = String(cmd).split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    out.push(line)
    const m = line.match(/<<-?\s*(['"]?)([A-Za-z_][\w-]*)\1/)
    if (!m || line[m.index - 1] === '<' || line[m.index + 2] === '<') continue
    const first = posix.basename(
      String(words(line.slice(0, m.index))[0] || '').replace(/\\/g, '/'),
    )
    let j = i + 1
    while (j < lines.length && lines[j].replace(/^\t+/, '') !== m[2]) j++
    if (SHELL_WORD.test(first)) continue
    docs.push({ head: line, body: lines.slice(i + 1, j).join('\n') })
    i = j
    if (j < lines.length) out.push(lines[j])
  }
  return out.join('\n')
}

// The repository folder a file belongs to: the nearest folder up from it that holds a
// `.git` folder or file (a worktree has a `.git` file). Falls back to `fallback`.
/**
 * Every folder above a file that holds a `.git` (a repository, a worktree, a submodule, or
 * a made-up `.git`), nearest first. A guard checks its rules for each of them, so that a
 * `.git` put into a subfolder cannot take that subfolder out of the project.
 */
export function rootsOf(file) {
  const out = []
  let dir = posix.dirname(String(file).replace(/\\/g, '/'))
  for (let k = 0; k < 64; k++) {
    if (dir === '.' || dir === '') break
    if (existsSync(`${dir}/.git`)) out.push(dir)
    const up = posix.dirname(dir)
    if (up === dir) break
    dir = up
  }
  return out
}

export function rootOf(file, fallback) {
  let dir = posix.dirname(String(file).replace(/\\/g, '/'))
  for (let k = 0; k < 64; k++) {
    // "." is the folder this script runs in, not a folder of the file: stop there.
    if (dir === '.' || dir === '') break
    if (existsSync(`${dir}/.git`)) return dir
    const up = posix.dirname(dir)
    if (up === dir) break
    dir = up
  }
  return fallback
}

// A glob line of an approved-pictures list as a RegExp: ** any folders, * one name part,
// case ignored by the caller (it lower-cases both sides). Shared by the rule guard and the
// picture check of the ticket links.
export const globRe = (g) =>
  new RegExp(
    '^' +
      g
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*\*/g, '§')
        .replace(/\*/g, '[^/]*')
        .replace(/§/g, '.*') +
      '$',
  )

// Split a command line on ; & | newline ( ) outside quotes.
function pieces(cmd) {
  const out = []
  let cur = ''
  let q = ''
  for (const ch of String(cmd)) {
    if (q) {
      if (ch === q) q = ''
      cur += ch
    } else if (ch === '"' || ch === "'") {
      q = ch
      cur += ch
    } else if (/[;&|\n()]/.test(ch)) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out.map((p) => p.trim()).filter(Boolean)
}

// A test file, a test helper or a test config (the test guard's and the replay's one list).
export const testPathRe =
  /(^|[\\/])e2e[\\/]|(^|[\\/])src[\\/]testing[\\/]|\.(spec|test)\.[cm]?[jt]sx?(\b|$)|(playwright|vitest)\.config\.[cm]?[jt]s/

const SHELLS = /^(bash|sh|zsh|dash|ksh|cmd|powershell|pwsh)(\.exe)?$/i
const PREFIX = /^(sudo|command|exec|nohup|time|env|nice|xargs)$/i

// The command text that a shell gets as an argument: `bash -c "..."`, `cmd /c ...` (Git Bash
// writes it `//c`) and `powershell -Command ...`, where the word -Command may be left out.
function innerCommand(base, w) {
  const name = base.toLowerCase().replace(/\.exe$/, '')
  if (name === 'cmd') {
    const i = w.findIndex((x) => /^\/\/?[ck]$/i.test(x))
    return i < 0 ? '' : w.slice(i + 1).join(' ')
  }
  if (/^(powershell|pwsh)$/.test(name)) {
    let i = 1
    while (i < w.length && /^-/.test(w[i])) {
      if (/^-c(o(m(m(a(nd?)?)?)?)?)?$/i.test(w[i]))
        return fromPowerShell(w.slice(i + 1).join(' '))
      if (/^-(f|fi|fil|file|e|ec|enc\w*)$/i.test(w[i])) return ''
      // These options take the next word as their value.
      i += /^-(ex\w*|ep|v\w*|w\w*|in\w*|o\w*|config\w*)$/i.test(w[i]) ? 2 : 1
    }
    return fromPowerShell(w.slice(i).join(' '))
  }
  const i = w.findIndex((x) => /^-[a-z]*c$/i.test(x))
  return i < 0 ? '' : w.slice(i + 1).join(' ')
}

// PowerShell's own names for a move, a copy and a write, as the names that the guards know.
// `Set-Content <file> <text>` becomes `tee <file>`: the text is no file name.
function plainNames(info) {
  const c0 = String(info[0]?.v).toLowerCase()
  const word = (v) => ({ v, prose: false })
  const rest = info.slice(1)
  const valueOf = (re) => {
    const i = rest.findIndex((x) => re.test(x.v))
    return i < 0 ? null : rest[i + 1] || null
  }
  if (/^(move|copy)-item$/.test(c0)) {
    const dest = valueOf(/^-dest\w*$/i)
    return [
      word(c0 === 'move-item' ? 'mv' : 'cp'),
      ...rest.filter((x) => x !== dest),
      ...(dest ? [dest] : []),
    ]
  }
  if (/^((set|add|clear)-content|out-file|tee-object)$/.test(c0)) {
    const file =
      valueOf(/^-(path|literalpath|filepath)$/i) ||
      rest.find(
        (x, i) =>
          !x.v.startsWith('-') &&
          !/^-(value|encoding|inputobject|width)$/i.test(rest[i - 1]?.v || ''),
      )
    const append =
      c0 === 'add-content' || rest.some((x) => /^-append$/i.test(x.v))
    return [
      word('tee'),
      ...(append ? [word('-a')] : []),
      ...(file ? [file] : []),
      ...rest.filter((x) => /^\d*>/.test(x.v)),
    ]
  }
  return info
}

// Every simple command in a command line as an array of words, with leading VAR=value
// assignments and sudo/env-style prefixes removed (kept in `env`). `bash -c "..."` and
// `eval "..."` are opened up and their inner commands are included too. Here-document bodies
// that no shell reads are left out, and `prose` marks each quoted word with a space in it.
export function commands(cmd, depth = 0) {
  const out = []
  for (const piece of pieces(depth ? cmd : stripHeredocs(cmd))) {
    let info = wordInfo(piece)
    const env = []
    while (
      info.length &&
      (/^[A-Za-z_][A-Za-z0-9_]*=/.test(info[0].v) || PREFIX.test(info[0].v))
    ) {
      if (/=/.test(info[0].v)) env.push(info[0].v)
      info = info.slice(1)
    }
    info = plainNames(info)
    const w = info.map((x) => x.v)
    if (!w.length) {
      if (env.length) out.push({ w: [], env, prose: [] })
      continue
    }
    out.push({ w, env, prose: info.map((x) => x.prose) })
    if (depth < 4) {
      const base = posix.basename(w[0].replace(/\\/g, '/'))
      if (SHELLS.test(base)) {
        const inner = innerCommand(base, w)
        if (inner) out.push(...commands(inner, depth + 1))
      } else if (/^(eval|iex|invoke-expression)$/i.test(base))
        out.push(...commands(w.slice(1).join(' '), depth + 1))
    }
  }
  return out
}

// The git subcommand and its arguments, or null when the command is not git.
// Skips git's own options (-C dir, -c k=v, --git-dir=..). `pre` lists the -c/--config-env values.
export function git(w) {
  if (
    !w.length ||
    !/^git(\.exe)?$/i.test(posix.basename(w[0].replace(/\\/g, '/')))
  )
    return null
  const pre = []
  let i = 1
  while (i < w.length && w[i].startsWith('-')) {
    if (
      /^-[Cc]$/.test(w[i]) ||
      /^--(git-dir|work-tree|namespace|exec-path|config-env)$/.test(w[i])
    ) {
      pre.push(w[i + 1] || '')
      i += 2
    } else {
      if (/^-c./.test(w[i]) || /^--config-env=/.test(w[i]))
        pre.push(w[i].replace(/^(-c|--config-env=)/, ''))
      i++
    }
  }
  return { sub: (w[i] || '').toLowerCase(), args: w.slice(i + 1), pre, all: w }
}

// A path as one comparable string: forward slashes, lower case, no ./ or .., relative to
// the project root (and to cwd for relative paths). Paths outside the project keep their absolute form.
export function norm(p, root, cwd) {
  const f = (x) => String(x).replace(/\\/g, '/').toLowerCase()
  const r = f(root).replace(/\/+$/, '')
  let s = f(p).replace(/^["']|["']$/g, '')
  const isAbs = /^([a-z]:)?\//.test(s)
  if (!isAbs) {
    const c = cwd ? f(cwd).replace(/\/+$/, '') : r
    s = c.startsWith(r) ? `${c}/${s}` : `${r}/${s}`
  }
  s = posix.normalize(s)
  return s === r ? '' : s.startsWith(r + '/') ? s.slice(r.length + 1) : s
}

// The project root: CLAUDE_PROJECT_DIR when Claude Code sets it, else the hook's cwd.
export function projectRoot(d) {
  return process.env.CLAUDE_PROJECT_DIR || d.cwd || process.cwd()
}

// True when a path (already through norm) lies inside the installed plugin's own
// hooks/ or scripts/ folder, that is, it is one of the guards themselves.
export function isPluginGuard(p, root, cwd) {
  const plugin = process.env.CLAUDE_PLUGIN_ROOT
  if (!plugin) return false
  const base = norm(plugin, root, cwd)
  const rel = norm(p, root, cwd)
  const pre = base ? `${base}/` : ''
  return [`${pre}hooks`, `${pre}scripts`].some(
    (g) => rel === g || rel.startsWith(g + '/'),
  )
}
