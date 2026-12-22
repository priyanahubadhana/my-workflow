// SessionStart hook (rule P23): the start-of-work check. It looks at three things that a chat
// cannot see by itself, and prints one line for each problem:
// - git cannot read this folder, or a branch link in it is broken (a fetch then fails);
// - this folder is older than its copy on GitHub (or that copy cannot be reached);
// - the tests on GitHub are red for the newest commit of a branch.
// It prints nothing when it finds no problem. That is not the same as "green": a commit with no
// test run gives no line, and of branches other than main and this one only the red runs among
// the newest 100 are seen. It only looks: it fetches nothing, changes no file and no branch, and
// never blocks a chat. It is a hook of its own, next to step-map.mjs, so that a slow GitHub
// cannot take the step map away.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { input, isMain } from './lib.mjs'
import { githubSlug } from './setup-project.mjs'
import { childRepos, findGitRoot, projectOf } from './step-map.mjs'

// The hook itself may take 30 seconds (hooks/hooks.json). One question to GitHub gets 5, a
// project asks at most four of them, and no project starts after 6.
export const ASK_MS = 5000
export const QUESTIONS = 4
export const TOTAL_MS = 6000
// The most runs that GitHub gives in one answer.
const PAGE = 100
// Red work on a branch that nobody touched for a week is not today's work.
const RECENT_MS = 7 * 24 * 60 * 60 * 1000

const RED = new Set(['failure', 'timed_out', 'startup_failure'])

/** Runs one program and never throws: { out, err, status }, status null when it never ended. */
export function call(tool, args, cwd, ms = ASK_MS) {
  const r = spawnSync(tool, args, {
    cwd,
    encoding: 'utf8',
    timeout: ms,
    maxBuffer: 32 * 1024 * 1024,
    // Never wait for a password: a chat that starts has nobody to type it. English messages,
    // because the check reads them.
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GCM_INTERACTIVE: 'never',
      LC_ALL: 'C',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  return {
    out: String(r.stdout ?? '').trim(),
    err: String(r.stderr ?? '').trim(),
    status: r.error ? null : r.status,
  }
}

/** Asks GitHub with the `gh` tool for the newest test runs, of one commit when `sha` is given. */
export const askGithub = (slug, sha, run = call) =>
  run('gh', [
    'api',
    `repos/${slug}/actions/runs?per_page=${PAGE}${sha ? `&head_sha=${sha}` : ''}`,
    '--jq',
    '[.workflow_runs[] | {name, event, head_branch, head_sha, conclusion, created_at}]',
  ])

function hasWorkflows(root) {
  try {
    return readdirSync(join(root, '.github', 'workflows')).some((f) =>
      /\.ya?ml$/i.test(f),
    )
  } catch {
    return false
  }
}

/** The lines about red tests. `heads` maps each branch on GitHub to its newest commit. */
function testLines(slug, heads, here, ask, now) {
  const read = (sha) => {
    const got = ask(slug, sha)
    try {
      const runs = got.status === 0 ? JSON.parse(got.out) : null
      return Array.isArray(runs) ? runs : null
    } catch {
      return null // An answer that is not JSON is no answer.
    }
  }
  let runs = read()
  // A full page may leave out main or this branch: ask for their newest commit by itself.
  if (runs?.length >= PAGE)
    for (const sha of new Set([heads.get('main'), heads.get(here)])) {
      if (!sha || runs?.some((r) => r.head_sha === sha)) continue
      const more = read(sha)
      runs = more && runs && [...runs, ...more]
    }
  if (!runs)
    return [
      'I could not read the test results on GitHub (the tool `gh` gave no answer). Look at them another way before you say that the tests are green.',
    ]
  // GitHub gives the newest run first: only the newest run of each workflow counts.
  const seen = new Set()
  const red = new Map()
  for (const r of runs) {
    if (heads.get(r.head_branch) !== r.head_sha) continue
    const key = [r.head_branch, r.name, r.event].join('\n')
    if (seen.has(key)) continue
    seen.add(key)
    if (!RED.has(r.conclusion)) continue
    const near = r.head_branch === here || r.head_branch === 'main'
    if (!near && now - Date.parse(r.created_at) > RECENT_MS) continue
    const names = red.get(r.head_branch) ?? new Set()
    red.set(r.head_branch, names.add(r.name))
  }
  return [...red].map(
    ([branch, names]) =>
      `The tests are red on GitHub for the newest commit of "${branch}": ${[...names].join(', ')}. Find the cause and fix it before new work on that branch.`,
  )
}

/** One line for each problem of the folder `root`; an empty list when none is found. */
export function problems(
  root,
  { originUrl, ask = askGithub, now = Date.now() } = {},
) {
  const git = (...a) => call('git', a, root)
  const remotes = git('remote')
  if (remotes.status !== 0)
    return [
      `Git cannot read this folder (${remotes.err.split('\n')[0] || 'no answer'}). Repair that before work.`,
    ]
  // for-each-ref opens what every link points at (branches, tags, the stash): it warns or stops
  // at a broken one, also at a copy with a broken name that a folder sync can leave behind.
  const links = git('for-each-ref')
  if (links.status === null)
    return ['Git did not answer in time, so this folder was not checked.']
  if (
    links.status !== 0 ||
    /broken ref|broken name|bad ref|missing object/i.test(links.err)
  )
    return [
      `A link in this folder is broken, so a fetch or a pull can fail (${links.err.split('\n')[0] || 'no answer'}). Repair that before work.`,
    ]
  if (!remotes.out.split(/\s+/).includes('origin')) return []
  const listed = git('ls-remote', '--heads', 'origin')
  if (listed.status !== 0)
    return [
      'I could not reach the GitHub copy of this folder, so I do not know whether this copy is old. Check the connection or the sign-in before work.',
    ]
  const heads = new Map(
    listed.out
      .split('\n')
      .map((l) => l.trim().split('\t'))
      .filter((p) => p[1])
      .map(([sha, ref]) => [ref.replace(/^refs\/heads\//, ''), sha]),
  )
  // Is this commit of GitHub missing from what is checked out here? Git says 1 for "not in it"
  // and 128 for a commit that this folder does not even have; no status is "not known".
  const missing = (sha) =>
    [1, 128].includes(git('merge-base', '--is-ancestor', sha, 'HEAD').status)
  const here = git('symbolic-ref', '--short', '-q', 'HEAD').out
  const out = []
  const sha = heads.get(here)
  if (sha && missing(sha))
    out.push(
      `This copy is old: GitHub has newer work on "${here}" that this folder does not have. Pull it before work.`,
    )
  // A shallow copy has only a piece of the history, so it cannot answer for main.
  const main = heads.get('main')
  const shallow = git('rev-parse', '--is-shallow-repository').out === 'true'
  if (here !== 'main' && main && !shallow && missing(main))
    out.push(
      `${here ? `The branch "${here}"` : 'This folder (on no branch)'} does not hold the newest main of GitHub. If its pull request is merged, switch to main and pull; if not, bring main in when the work needs it.`,
    )
  const slug = githubSlug(originUrl ?? git('remote', 'get-url', 'origin').out)
  if (slug && hasWorkflows(root))
    out.push(...testLines(slug, heads, here, ask, now))
  return out
}

/** The text the new chat sees, or '' when there is nothing to say. */
export function build(cwd, { now = Date.now, look = problems } = {}) {
  const top = findGitRoot(cwd)
  const started = now()
  const out = []
  for (const root of top ? [top] : childRepos(cwd)) {
    const name = projectOf(root)
    if (!name) continue
    if (now() - started > TOTAL_MS) {
      out.push(`- ${name}: not checked, GitHub was too slow.`)
      continue
    }
    for (const line of look(root)) out.push(`- ${name}: ${line}`)
  }
  return out.length
    ? `Start-of-work check (rule P23). Tell the owner each line in your first reply, in plain words, and see to it before other work:\n${out.join('\n')}\n`
    : ''
}

if (isMain(import.meta.url)) {
  try {
    const d = input()
    const cwd = d.cwd || process.cwd()
    // After a compact the chat is not new; it was told at its start.
    if (d.source !== 'compact' && existsSync(cwd))
      process.stdout.write(build(cwd))
  } catch (e) {
    const why = String(e?.message || e).split('\n')[0]
    process.stdout.write(
      `The start-of-work check (rule P23) could not run: ${why}. Say so in your first reply.\n`,
    )
  }
  process.exitCode = 0
}
