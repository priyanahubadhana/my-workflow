// SessionStart hook (rule P23): the start-of-work check. It looks at two things that a chat
// cannot see by itself, and prints one line for each problem:
// - this folder is older than its copy on GitHub (or that copy cannot be reached);
// - the tests on GitHub are red for the newest commit of this branch.
// It prints nothing when all is well. It only looks: it fetches nothing, changes no file and no
// branch, and never blocks a chat. It is a hook of its own, next to step-map.mjs, so that a slow
// GitHub cannot take the step map away.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { input, isMain } from './lib.mjs'
import { githubSlug } from './setup-project.mjs'
import { childRepos, findGitRoot, projectOf } from './step-map.mjs'

// The hook itself may take 30 seconds (hooks/hooks.json); each question to GitHub gets less.
const ASK_MS = 6000
const TOTAL_MS = 15000

const RED = new Set([
  'failure',
  'timed_out',
  'startup_failure',
  'action_required',
])

function call(tool, args, cwd) {
  try {
    return {
      out: execFileSync(tool, args, {
        cwd,
        encoding: 'utf8',
        timeout: ASK_MS,
        // Never wait for a password: a chat that starts has nobody to type it.
        env: {
          ...process.env,
          GIT_TERMINAL_PROMPT: '0',
          GCM_INTERACTIVE: 'never',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim(),
    }
  } catch (e) {
    return { failed: true, status: e.status }
  }
}

/** Asks GitHub for the test results of one commit, with the `gh` tool. */
const askGithub = (slug, sha) =>
  call('gh', ['api', `repos/${slug}/commits/${sha}/check-runs?per_page=100`])

function hasWorkflows(root) {
  try {
    return readdirSync(join(root, '.github', 'workflows')).some((f) =>
      /\.ya?ml$/i.test(f),
    )
  } catch {
    return false
  }
}

/** The line about red tests for one commit on GitHub, or null. */
function testLine(slug, sha, branch, ask) {
  const got = ask(slug, sha)
  let runs = null
  try {
    if (!got.failed) runs = JSON.parse(got.out).check_runs
  } catch {
    // An answer that is not JSON is no answer.
  }
  if (!Array.isArray(runs))
    return `I could not read the test results of "${branch}" on GitHub (the tool \`gh\` gave no answer). Look at them another way before you say that the tests are green.`
  const bad = [
    ...new Set(runs.filter((r) => RED.has(r.conclusion)).map((r) => r.name)),
  ]
  return bad.length
    ? `The tests are red on GitHub for the newest commit of "${branch}": ${bad.join(', ')}. Find the cause and fix it before new work.`
    : null
}

/** One line for each problem of the folder `root`; an empty list when all is well. */
export function problems(root, { originUrl, ask = askGithub } = {}) {
  const git = (...a) => call('git', a, root)
  const url = git('remote', 'get-url', 'origin')
  if (url.failed) return []
  const heads = git('ls-remote', '--heads', 'origin')
  if (heads.failed)
    return [
      'I could not reach the GitHub copy of this folder, so I do not know whether this copy is old. Check the connection or the sign-in before work.',
    ]
  const onGithub = new Map(
    heads.out
      .split('\n')
      .map((l) => l.trim().split('\t'))
      .filter((p) => p[1])
      .map(([sha, ref]) => [ref.replace(/^refs\/heads\//, ''), sha]),
  )
  // Does the commit that is checked out here hold this commit of GitHub? A commit that this
  // folder does not even have is newer work.
  const holds = (sha) => !git('merge-base', '--is-ancestor', sha, 'HEAD').failed
  const branch = git('symbolic-ref', '--short', '-q', 'HEAD').out || ''
  const out = []
  const sha = onGithub.get(branch)
  if (sha && !holds(sha))
    out.push(
      `This copy is old: GitHub has newer work on "${branch}" that this folder does not have. Pull it before work.`,
    )
  // A shallow copy has only a piece of the history, so it cannot answer for main.
  const main = onGithub.get('main')
  const shallow = git('rev-parse', '--is-shallow-repository').out === 'true'
  if (branch !== 'main' && main && !shallow && !holds(main))
    out.push(
      `${branch ? `The branch "${branch}"` : 'This folder (on no branch)'} does not hold the newest main of GitHub. If its pull request is merged, switch to main and pull; if not, bring main in when the work needs it.`,
    )
  const slug = githubSlug(originUrl ?? url.out)
  const [tested, name] = sha ? [sha, branch] : [main, 'main']
  if (slug && tested && hasWorkflows(root)) {
    const line = testLine(slug, tested, name, ask)
    if (line) out.push(line)
  }
  return out
}

/** The text the new chat sees, or '' when there is nothing to say. */
export function build(cwd, now = Date.now) {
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
    for (const line of problems(root)) out.push(`- ${name}: ${line}`)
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
