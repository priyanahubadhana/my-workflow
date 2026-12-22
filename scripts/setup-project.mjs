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
// It looks at GitHub first (beginner test, 18 Dec 2026): the project's GitHub copy must have
// a main branch that the owner made (D-0027, 4). Then it makes a work branch from GitHub's
// main and makes the files there, so main on the computer never gets a commit of its own.
// When the owner must do something first, it makes no file and prints one line for them.
//
// Run: node scripts/setup-project.mjs [project folder] [--name <name>] [--branch <work branch>]
// The folder defaults to the current one; the name to the folder's name; the work branch to
// "setup-project". Exit code 0 when done, 1 when the folder is not a project repository, 3 when
// the owner must do one thing first (the one line says what).
//   --lock   only print what is true about GitHub's lock on main; make nothing.
//   --local  for the plugin's own tests: a folder with no GitHub copy. Every real project has
//            its own GitHub repository (D-0010), so the set-up skill never uses it.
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

const NOTHING = 'I changed nothing.'
const SAY_NO_GITHUB =
  'Not set up yet: this folder has no GitHub copy (no remote named "origin"). Create the repository on GitHub with the box "Add a README file" ticked, clone it, and start the set-up in that folder. I never push to main myself.'
const SAY_EMPTY =
  'Not set up yet: the repository on GitHub is still empty, so it has no main branch. Open its page on GitHub and add a README file there (the page of an empty repository offers a link for it). If the project already has files on this computer, push them yourself instead, with: git push -u origin main. Then tell me here, and I run the set-up again. I never push to main myself.'

/**
 * Looks at GitHub before any file is made (D-0027, 4; beginner test, 18 Dec 2026).
 * Returns { ok: true, branch, notes } after it has put the folder on a work branch that
 * starts at GitHub's main, or { ok: false, say } with one line for the owner. It never moves
 * the owner off a branch of their own, never touches main, and gives the work branch no
 * upstream, so a plain `git push` there cannot go to main. With `local` (the plugin's own
 * tests: a folder with no GitHub copy) it changes nothing.
 */
export function preflight(
  root,
  { local = false, branch = 'setup-project', env = process.env } = {},
) {
  const run = (...a) => {
    try {
      return {
        out: execFileSync('git', a, {
          cwd: root,
          env,
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        }).trim(),
      }
    } catch (e) {
      return {
        failed: String(e.stderr || e.message || e)
          .trim()
          .split('\n')[0],
      }
    }
  }
  const stop = (say) => ({ ok: false, say: `Not set up yet: ${say}` })
  const hasOrigin = !run('remote', 'get-url', 'origin').failed
  if (local) {
    if (hasOrigin)
      return stop(
        `this folder has a GitHub copy, so "--local" does not fit. Run the set-up without it. ${NOTHING}`,
      )
    return {
      ok: true,
      notes: [
        "No GitHub copy (--local, for the plugin's own tests): nothing is pushed.",
      ],
    }
  }
  if (/^(main|master)$/i.test(branch))
    return stop(
      `the work branch cannot be main. Run the set-up with no branch name, or with another name. ${NOTHING}`,
    )
  if (!hasOrigin) return { ok: false, say: SAY_NO_GITHUB }
  const heads = run('ls-remote', '--heads', 'origin')
  if (heads.failed)
    return stop(
      `I could not reach the GitHub copy (${heads.failed}). Check the connection or the sign-in, then tell me here.`,
    )
  const onGithub = heads.out
    .split('\n')
    .map((l) => l.split('\t')[1]?.replace(/^refs\/heads\//, ''))
    .filter(Boolean)
  if (!onGithub.length) return { ok: false, say: SAY_EMPTY }
  if (!onGithub.includes('main'))
    return stop(
      `the repository on GitHub has no branch named "main" (it has: ${onGithub.slice(0, 5).join(', ')}). This workflow works on "main": rename that branch to main on GitHub (Settings, then Branches), then tell me here. ${NOTHING}`,
    )
  const fetched = run('fetch', '-q', 'origin', 'main:refs/remotes/origin/main')
  if (fetched.failed)
    return stop(
      `I could not fetch GitHub's main (${fetched.failed}). Then tell me here.`,
    )
  const born = !run('rev-parse', '--verify', '-q', 'HEAD').failed
  const current = run('symbolic-ref', '--short', '-q', 'HEAD').out || ''
  const here = !run('rev-parse', '--verify', '-q', `refs/heads/${branch}`)
    .failed
  const holdsMain = () =>
    !run('merge-base', '--is-ancestor', 'origin/main', `refs/heads/${branch}`)
      .failed
  const oldBranch = stop(
    `a branch named "${branch}" is already on this computer from an earlier try, and it does not start at GitHub's main. Tell me here whether I may use another name for the work branch. ${NOTHING}`,
  )
  if (current === branch) {
    if (!holdsMain()) return oldBranch
  } else {
    if (born && current !== 'main')
      return stop(
        (current
          ? `this folder is on the branch "${current}", not on main.`
          : 'this folder is on no branch (a detached HEAD).') +
          ` Switch to main (git switch main), then tell me here. ${NOTHING}`,
      )
    if (run('status', '--porcelain', '--untracked-files=no').out)
      return stop(
        `this folder has changes that are not saved in git. Commit them (or tell me what they are), then I run the set-up again. ${NOTHING}`,
      )
    const ahead = born ? run('rev-list', '--count', 'origin/main..HEAD') : {}
    if (Number(ahead.out) > 0)
      return stop(
        `main on this computer has ${ahead.out} commit${ahead.out === '1' ? '' : 's'} that GitHub's main does not have. Push them yourself (git push origin main), or tell me here what they are. ${NOTHING}`,
      )
    if (here && !holdsMain()) return oldBranch
    if (!here && onGithub.includes(branch))
      return stop(
        `GitHub already has a branch named "${branch}" (an earlier set-up?). Merge or close its pull request on GitHub, then tell me here. ${NOTHING}`,
      )
    const moved = here
      ? run('switch', '-q', branch)
      : run('switch', '-q', '--no-track', '-c', branch, 'origin/main')
    if (moved.failed)
      return stop(
        `I could not start the work branch "${branch}" from GitHub's main (${moved.failed}). ${NOTHING}`,
      )
  }
  return {
    ok: true,
    branch,
    notes: [
      `Work branch: ${branch} (${here ? "already here; it holds GitHub's main" : "made from GitHub's main"}; main on this computer is not changed).`,
    ],
  }
}

/** "owner/name" from a GitHub address, or null when the address is not GitHub's. */
export function githubSlug(url) {
  const m = String(url ?? '')
    .trim()
    .match(/github\.com[:/]+([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/i)
  return m ? `${m[1]}/${m[2]}` : null
}

/** Asks GitHub which rules hold for main, with the `gh` tool. */
function askGithub(slug) {
  try {
    return {
      out: execFileSync('gh', ['api', `repos/${slug}/rules/branches/main`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }),
    }
  } catch (e) {
    return { failed: `${e.stderr || ''} ${e.stdout || ''} ${e.message || e}` }
  }
}

// The lines are said to the owner as they are, so they speak to the owner in plain words.
const SETTINGS =
  'three settings: require a pull request before merging, restrict deletions, block force pushes'
const LOOK = `You can look on the repository's GitHub page: Settings, Rules, Rulesets. A lock for main there (GitHub calls it a ruleset) has ${SETTINGS}.`
const ADD = `You can add the lock on the repository's GitHub page: Settings, Rules, Rulesets, then a new ruleset named "Lock main" for the branch main, with ${SETTINGS}.`

/**
 * One true line on whether GitHub locks main (rule F13; beginner test, problem 5: the lock
 * was stated for every project, and a private repository on a free plan cannot have it).
 * `originUrl` is the address of the remote "origin"; `ask` asks GitHub.
 */
export function lockLine(originUrl, ask = askGithub) {
  const unknown = (why) =>
    `I could not ask GitHub whether main is locked (${why}). ${LOOK}`
  const slug = githubSlug(originUrl)
  if (!slug) return unknown('the remote "origin" is not a GitHub address')
  const got = ask(slug)
  if (got.failed) {
    if (/Upgrade to GitHub Pro|make this repository public/i.test(got.failed))
      return "GitHub cannot lock main here: for a private repository on a free plan it offers no such lock (GitHub calls it a ruleset). Only Claude's own guards protect main. A public repository, or a paid GitHub plan, can have the lock."
    return unknown('the GitHub tool `gh` gave no answer')
  }
  let rules
  try {
    rules = JSON.parse(got.out)
  } catch {
    rules = null
  }
  if (!Array.isArray(rules)) return unknown('the answer could not be read')
  const types = [...new Set(rules.map((r) => r?.type).filter(Boolean))]
  if (types.includes('pull_request'))
    return 'GitHub locks main: a change reaches main only through a pull request.'
  if (types.length)
    return `GitHub has rules on main (${types.join(', ')}), but none asks for a pull request, so main is not locked. ${ADD}`
  return `Main is not locked on GitHub yet; until then only Claude's own guards protect main. ${ADD}`
}

/** What Claude does next, and the fixed words for the owner (beginner test, problem 3). */
export function nextLines(pre) {
  if (!pre?.branch) return []
  return [
    `Next: commit the created files on the branch "${pre.branch}" (never on main), push it with \`git push origin ${pre.branch}\`, and open a pull request. Write its text yourself, short and plain: what was made, what was skipped, what is still blank, and the line "GitHub's lock on main: ...".`,
    'Say to the owner when the pull request is open: its link and the line "GitHub\'s lock on main: ..." above. Then end the reply with the heading "Your next step:" and these three lines as they are; nothing comes after them:',
    '- Press "Merge pull request" on GitHub: open the link above, press that green button, then "Confirm merge".',
    '- Then open a new chat in this folder and tell me in one sentence what you want to build, for example: "An app that finds blurry and duplicate photos on my PC and lets me delete them safely."',
    '- From there I take you through the 15 steps of the work (0 to 14), one at a time, and the top of each of my messages says the step and what you do next. Your questions come on a page, the big one at step 5.',
  ]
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

const originOf = (root) => {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  } catch {
    return ''
  }
}

if (isMain(import.meta.url)) {
  const args = process.argv.slice(2)
  const take = (flag) => {
    const at = args.indexOf(flag)
    return at >= 0 ? args.splice(at, 2)[1] : undefined
  }
  const has = (flag) => {
    const at = args.indexOf(flag)
    if (at >= 0) args.splice(at, 1)
    return at >= 0
  }
  const name = take('--name')
  const branch = take('--branch')
  const local = has('--local')
  const lockOnly = has('--lock')
  const root = resolve(args[0] || process.cwd())
  // --lock: only say what is true about GitHub's lock on main; make nothing.
  if (lockOnly) {
    process.stdout.write(`GitHub's lock on main: ${lockLine(originOf(root))}\n`)
    process.exit(0)
  }
  if (!existsSync(join(root, '.git'))) {
    process.stdout.write(report(setupProject(root, name)) + '\n')
    process.exit(1)
  }
  // GitHub first, then the files (problem 1 of the beginner test).
  const pre = preflight(root, { local, branch })
  if (!pre.ok) {
    process.stdout.write(pre.say + '\n')
    process.exit(3)
  }
  const r = setupProject(root, name)
  const lock = pre.branch
    ? [`GitHub's lock on main: ${lockLine(originOf(root))}`]
    : []
  // The list for the owner first; then, apart, what is for Claude.
  process.stdout.write(
    [
      report(r),
      '',
      "For Claude (the lines below are not part of the owner's list):",
      ...pre.notes,
      ...lock,
      ...nextLines(pre),
    ].join('\n') + '\n',
  )
  process.exit(r.error ? 1 : 0)
}
