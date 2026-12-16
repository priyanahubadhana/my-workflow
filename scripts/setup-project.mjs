#!/usr/bin/env node
// Sets up a project with the seven default files (rule P29), for the skill
// /my-workflow:setup-project. The owner's rules (answer 22, 17 Dec 2026):
//   a) only add missing files, never overwrite;
//   b) only the seven default files plus the "Project:" line;
//   c) stay inside one project folder;
//   d) copy the safety lock from the plugin starter, never link it;
//   e) project-only things (the quality list, tool picks) stay blank;
//   f) end with one list: created, and skipped because it already existed.
// Before the commit it checks that git has a user name and email (the build 5
// PC test, 17 Dec 2026: the commit failed on a computer without them).
//
// Run: node scripts/setup-project.mjs [project folder] [--name <name>]
// The folder defaults to the current one; the name to the folder's name.
// Exit code 0 when done, 1 when the folder is not a project repository.
import {
  closeSync,
  constants,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  writeFileSync,
  writeSync,
} from 'node:fs'
import {
  basename,
  dirname,
  join,
  relative,
  resolve,
  isAbsolute,
} from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { isMain, lf } from './lib.mjs'
import { CLAUDE_FILES, projectName } from './step-map.mjs'

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..')
const templates = join(plugin, 'templates')

// The seven default files (rule P29), in the order the list prints them.
export const DEFAULT_FILES = [
  'CLAUDE.md',
  'README.md',
  'CHANGELOG.md',
  'docs/DECISIONS.md',
  'docs/IDEAS.md',
  'docs/STATE.md',
  '.claude/settings.json',
]

/** The CLAUDE.md starter: the lines of templates/CLAUDE-lines.md, filled in. */
export function claudeStarter(name, linesText) {
  const text = lf(linesText)
  const start = text.indexOf('Project: <name>')
  const end = text.indexOf('\nPlain words:')
  const body = text.slice(start, end < 0 ? text.length : end).trim()
  return `# ${name}\n\n${fill(body, name)}\n`
}

function fill(text, name, date = new Date().toISOString().slice(0, 10)) {
  const step = '\u0000step\u0000' // "<number> <name>" is a step, not the project
  return text
    .replaceAll('<number> <name>', step)
    .replaceAll(' (for example docs/STATE.md)', '')
    .replaceAll(', for example docs/DECISIONS.md', '')
    .replaceAll('<name>', name)
    .replaceAll('<state path>', 'docs/STATE.md')
    .replaceAll('<path>', 'docs/DECISIONS.md')
    .replaceAll('<date>', date)
    .replaceAll(step, '<number> <name>')
}

// Is `file` inside `root`, also after following any linked folder on the way?
function inside(root, file) {
  let dir = dirname(file)
  while (!existsSync(dir)) dir = dirname(dir)
  const rel = relative(realpathSync(root), realpathSync(dir))
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

// A path counts as existing even when it is a broken link (lstat, not stat).
function exists(file) {
  try {
    lstatSync(file)
    return true
  } catch {
    return false
  }
}

/** Adds the "Project:" line under the first heading of a CLAUDE.md text. */
export function withProjectLine(text, name) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n'
  const lines = text.split(/\r?\n/)
  const h = lines.findIndex((l) => /^#\s/.test(l))
  const line = `Project: ${name}`
  if (h < 0) return [line, '', ...lines].join(eol)
  return [...lines.slice(0, h + 1), '', line, ...lines.slice(h + 1)].join(eol)
}

/** The git settings a commit needs that are not set for `dir` (rule P29). */
export function missingIdentity(dir, env = process.env) {
  return ['user.name', 'user.email'].filter((key) => {
    try {
      const out = execFileSync('git', ['config', '--get', key], {
        cwd: dir,
        env,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      return !out.trim()
    } catch {
      return true // not set, or git is missing: either way the commit fails
    }
  })
}

/**
 * Sets up `dir`. Returns { created, skipped, added, refused } (paths relative
 * to the folder), or { error } when the folder is not a project repository.
 */
export function setupProject(dir, name, env = process.env) {
  const root = resolve(dir)
  // Rule P28: one repository is one project; outside one, save nothing.
  if (!existsSync(join(root, '.git')))
    return {
      error: `${root} is not a project repository (no .git folder). Rule P28: outside a project repository a chat saves nothing. Run "git init" or clone the project first.`,
    }
  name = (name || basename(root)).trim()
  const result = { created: [], skipped: [], added: [], refused: [] }

  // CLAUDE.md may also live at .claude/CLAUDE.md (Claude Code reads both).
  const claudeAt = CLAUDE_FILES.find((f) => exists(join(root, f)))
  for (const rel of DEFAULT_FILES) {
    const file = join(root, rel)
    const have = rel === 'CLAUDE.md' ? claudeAt : exists(file) && rel
    if (have) {
      result.skipped.push(have)
      continue
    }
    if (!inside(root, file)) {
      result.refused.push(rel)
      continue
    }
    mkdirSync(dirname(file), { recursive: true })
    if (rel === '.claude/settings.json') {
      // A real copy, never a link (rule d); COPYFILE_EXCL never overwrites.
      copyFileSync(
        join(templates, 'project-settings.json'),
        file,
        constants.COPYFILE_EXCL,
      )
    } else {
      const text =
        rel === 'CLAUDE.md'
          ? claudeStarter(
              name,
              readFileSync(join(templates, 'CLAUDE-lines.md'), 'utf8'),
            )
          : fill(
              lf(readFileSync(join(templates, 'project', rel), 'utf8')),
              name,
            )
      // 'wx' fails if the file appeared meanwhile: never overwrite (rule a).
      const fd = openSync(file, 'wx')
      writeSync(fd, text)
      closeSync(fd)
    }
    result.created.push(rel)
  }

  // Rule b: an existing CLAUDE.md with no Project line gets that one line.
  if (claudeAt) {
    const file = join(root, claudeAt)
    const text = readFileSync(file, 'utf8')
    if (
      !projectName(text) &&
      inside(root, file) &&
      !lstatSync(file).isSymbolicLink()
    ) {
      writeFileSync(file, withProjectLine(text, name))
      result.added.push(`Project: ${name} (in ${claudeAt})`)
    }
  }
  result.identity = missingIdentity(root, env)
  return result
}

/** The one closing list (rule f). */
export function report(r) {
  if (r.error) return r.error
  const list = (xs) =>
    xs.length ? xs.map((x) => `- ${x}`).join('\n') : '- none'
  const out = [
    'Created:',
    list(r.created),
    '',
    'Skipped, because it already existed:',
    list(r.skipped),
  ]
  if (r.added.length) out.push('', 'Line added:', list(r.added))
  if (r.refused.length)
    out.push(
      '',
      'Not made, because the path leads outside the project folder:',
      list(r.refused),
    )
  if (r.identity?.length)
    out.push(
      '',
      'Do not commit yet: git has no ' +
        r.identity.join(' or ') +
        '. Run these once, with your own name and email, then commit:',
      ...r.identity.map((k) =>
        k === 'user.name'
          ? '- git config --global user.name "Your Name"'
          : '- git config --global user.email "you@example.com"',
      ),
    )
  return out.join('\n')
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  const at = args.indexOf('--name')
  const name = at >= 0 ? args.splice(at, 2)[1] : undefined
  const r = setupProject(args[0] || process.cwd(), name)
  process.stdout.write(report(r) + '\n')
  process.exit(r.error ? 1 : 0)
}
