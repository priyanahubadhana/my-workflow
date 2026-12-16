// Shared helpers for the guards: read the hook JSON, split shell commands into words,
// and turn any path (Windows or POSIX, absolute or relative) into one comparable form.
// From the video editor (branch workflow-setup, .claude/hooks/lib.mjs), owner's yes 14 Dec 2026.
import { readFileSync, realpathSync } from 'node:fs'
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

export function input() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

// Quote-aware word split. Backslashes stay (Windows paths); quotes are dropped.
export function words(s) {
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
      if (cur || has) out.push(cur)
      cur = ''
      has = false
    } else cur += ch
  }
  if (cur || has) out.push(cur)
  return out
}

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

// Every simple command in a command line as an array of words, with leading VAR=value
// assignments and sudo/env-style prefixes removed (kept in `env`). `bash -c "..."` and
// `eval "..."` are opened up and their inner commands are included too.
export function commands(cmd, depth = 0) {
  const out = []
  for (const piece of pieces(cmd)) {
    let w = words(piece)
    const env = []
    while (
      w.length &&
      (/^[A-Za-z_][A-Za-z0-9_]*=/.test(w[0]) || PREFIX.test(w[0]))
    ) {
      if (/=/.test(w[0])) env.push(w[0])
      w = w.slice(1)
    }
    if (!w.length) {
      if (env.length) out.push({ w: [], env })
      continue
    }
    out.push({ w, env })
    if (depth < 4) {
      const base = posix.basename(w[0].replace(/\\/g, '/'))
      if (SHELLS.test(base)) {
        const i = w.findIndex((x) => /^(-[a-z]*c|\/c|-command)$/i.test(x))
        if (i >= 0 && w[i + 1])
          out.push(...commands(w.slice(i + 1).join(' '), depth + 1))
      } else if (base === 'eval')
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
