#!/usr/bin/env node
// Collects the dashboard's facts from the repositories. It only reads.
// Run: node dashboard/collect.mjs <folder that holds the project clones> [<folder with upstream skill repos>]
// Writes one JSON file per dataset to dashboard/data/, each as {rows, meta}.
import { execFileSync } from 'node:child_process'
import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
  mkdirSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const projectsDir = process.argv[2]
const upstreamDir = process.argv[3]
if (!projectsDir) {
  console.error(
    'Give the folder that holds the project clones (learning-notes, video-editor, aria).',
  )
  process.exit(2)
}
const out = join(here, 'data')
mkdirSync(out, { recursive: true })

const PROJECTS = [
  { id: 'aria', name: 'ARIA' },
  { id: 'learning-notes', name: 'Learning Notes' },
  { id: 'video-editor', name: 'Video editor' },
]

const git = (dir, ...args) =>
  execFileSync('git', ['-C', dir, ...args], {
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  }).trim()
const read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '')
const ls = (p) =>
  existsSync(p) && statSync(p).isDirectory() ? readdirSync(p) : []
const head = (dir) =>
  `${git(dir, 'rev-parse', '--short', 'HEAD')} (${git(dir, 'log', '-1', '--format=%ad', '--date=short')})`
const save = (name, rows, meta) => {
  writeFileSync(
    join(out, `${name}.json`),
    JSON.stringify({ rows, meta }, null, 1) + '\n',
  )
  console.log(`${name}: ${rows.length} rows`)
}
const madeBy = {
  label: 'Made by',
  value: 'dashboard/collect.mjs in my-workflow',
}

// ---------- 1. The rule book ----------
const book = read(join(root, 'RULEBOOK.md')).split('\n')
const toBuild = new Map() // id -> done when
{
  let inWip = false
  for (const line of book) {
    if (line.startsWith('## ')) inWip = line.startsWith('## Work in progress')
    const m = inWip && line.match(/^- \[([A-Z]\d+)\] (.*?)\. Done when: (.*)$/)
    if (m) toBuild.set(m[1], m[3].replace(/\.$/, ''))
  }
}
const rules = []
{
  let section = '',
    sectionName = '',
    cur = null
  for (const line of book) {
    const s = line.match(/^## (.*)$/)
    if (s) {
      const m = s[1].match(/^(S\d+) (.*)$/)
      section = m ? m[1] : s[1].startsWith('Opening') ? 'Opening' : ''
      sectionName = m ? m[2].replace(/ \(.*$/, '') : s[1].replace(/:.*$/, '')
      continue
    }
    const r = line.match(/^### \[([A-Z]\d+)\] (.*)$/)
    if (r) {
      cur = {
        id: r[1],
        section,
        section_name: sectionName,
        title: r[2],
        state: '',
        in_force: '',
        done_when: '',
      }
      rules.push(cur)
      continue
    }
    const f = cur && !cur.in_force && line.match(/^_In force: (.*)_$/)
    if (f) {
      cur.in_force = f[1].split(' Source:')[0].replace(/\.$/, '')
      cur.done_when = toBuild.get(cur.id) ?? ''
      cur.state = toBuild.has(cur.id) ? 'Tool not built' : 'Working'
    }
  }
}
const bookMeta = [
  madeBy,
  { label: 'Input', value: `RULEBOOK.md at my-workflow ${head(root)}` },
]
save('rules', rules, [
  ...bookMeta,
  {
    label: 'How state is set',
    value:
      'A rule is "Tool not built" when the book lists it under "Work in progress"; every other rule is "Working".',
  },
])

// ---------- 2. The skills ----------
const upstream = (repo) => {
  const names = new Set()
  const walk = (d, depth) => {
    for (const e of ls(d)) {
      if (e === '.git' || e === 'node_modules') continue
      const p = join(d, e)
      if (!statSync(p).isDirectory()) continue
      if (existsSync(join(p, 'SKILL.md'))) names.add(e)
      if (depth < 5) walk(p, depth + 1)
    }
  }
  if (upstreamDir) walk(join(upstreamDir, repo), 0)
  return names
}
const matt = upstream('skills'),
  pstack = upstream('pstack-claude')
// Copied from Matt's repository (docs/RULEBOOK-INVENTORY.md counts 40 of his), but no longer there under this name.
const MATT_EARLIER = new Set(['chief-of-staff', 'setup-pre-commit'])
const stageOf = JSON.parse(
  read(join(here, 'curated', 'skill-stages.json')) || '{}',
)
const skills = []
for (const name of ls(join(root, 'skills')).sort()) {
  const text = read(join(root, 'skills', name, 'SKILL.md'))
  if (!text) continue
  const fm = text.split(/^---$/m)[1] ?? ''
  const flag = (k) => (fm.match(new RegExp(`^${k}:\\s*(\\S+)`, 'm')) ?? [])[1]
  const locked = flag('disable-model-invocation') === 'true'
  const hidden = flag('user-invocable') === 'false'
  const inMatt =
    matt.has(name) ||
    MATT_EARLIER.has(name) ||
    (name === 'mp-code-review' && matt.has('code-review'))
  const inPstack = pstack.has(name)
  skills.push({
    skill: name,
    source: name.startsWith('speckit-')
      ? 'Spec Kit'
      : inMatt && inPstack
        ? 'Matt Pocock and pstack'
        : inMatt
          ? 'Matt Pocock'
          : inPstack
            ? 'pstack'
            : 'Ours or other',
    started_by:
      locked && hidden
        ? 'Nobody (switched off)'
        : locked
          ? 'Only the owner, by name'
          : hidden
            ? 'Claude, by itself'
            : 'Claude or the owner',
    stage: stageOf[name] ?? 'Any stage',
  })
}
save('skills', skills, [
  madeBy,
  { label: 'Input', value: `skills/*/SKILL.md at my-workflow ${head(root)}` },
  {
    label: 'How source is set',
    value: upstreamDir
      ? "By name, against the skill folders of mattpocock/skills and michael-denyer/pstack-claude as cloned on the collection day. A skill in neither is 'Ours or other'."
      : 'Upstream repos were not given, so only Spec Kit is named.',
  },
  {
    label: 'How started_by is set',
    value:
      "From each skill's frontmatter: disable-model-invocation and user-invocable.",
  },
])

// ---------- 2b. The agents ----------
const agents = []
for (const f of ls(join(root, 'agents'))
  .filter((f) => f.endsWith('.md'))
  .sort()) {
  const fm = read(join(root, 'agents', f)).split(/^---$/m)[1] ?? ''
  agents.push({
    agent: f.replace(/\.md$/, ''),
    model: (fm.match(/^model:\s*(\S+)/m) ?? [])[1] ?? 'not set',
    file: `agents/${f}`,
  })
}
save('agents', agents, [
  madeBy,
  { label: 'Input', value: `agents/*.md at my-workflow ${head(root)}` },
])

// ---------- 3. Projects: install checks, activity, tickets, task log, test log ----------
const pluginSkills = new Set(skills.map((s) => s.skill))
const pluginHooks = new Set(
  ls(join(root, 'scripts')).filter((f) => f.endsWith('.mjs')),
)
const projects = [],
  checks = [],
  activity = [],
  tickets = [],
  tasks = [],
  testlog = []
const since = new Date(Date.now() - 34 * 864e5).toISOString().slice(0, 10)

for (const p of PROJECTS) {
  const dir = join(projectsDir, p.id)
  if (!existsSync(join(dir, '.git'))) continue
  const branch = git(dir, 'branch', '--show-current')
  const settings = read(join(dir, '.claude', 'settings.json'))
  const claudeMd = read(join(dir, 'CLAUDE.md'))
  const home =
    (claudeMd.match(/\*\*Decision home:\*\*\s*`?([\w./-]+\.md)/) ?? [])[1] ?? ''
  const localSkills = ls(join(dir, '.claude', 'skills'))
  const dupSkills = localSkills.filter((s) => pluginSkills.has(s))
  const dupHooks = ls(join(dir, '.claude', 'hooks')).filter((h) =>
    pluginHooks.has(h),
  )
  const agents = ls(join(dir, '.claude', 'agents'))
  const dupAgents = agents.filter((a) => existsSync(join(root, 'agents', a)))
  const taskLog = read(join(dir, 'docs', 'metrics', 'tasks.csv'))
    .trim()
    .split('\n')
  const add = (n, check, result, evidence) =>
    checks.push({ project: p.name, n, check, result, evidence })

  let pluginOn = false
  try {
    pluginOn =
      JSON.parse(settings).enabledPlugins?.['my-workflow@my-workflow'] === true
  } catch {}
  add(
    1,
    "Plugin switched on in the project's settings",
    pluginOn ? 'Done' : 'Not done',
    `.claude/settings.json on ${branch}`,
  )
  add(
    2,
    'CLAUDE.md carries the "Already decided?" line',
    /Already decided\?/.test(claudeMd) ? 'Done' : 'Not done',
    'CLAUDE.md',
  )
  add(
    3,
    'CLAUDE.md names a decision home and the file exists',
    home && existsSync(join(dir, home)) ? 'Done' : 'Not done',
    home || 'no Decision home line',
  )
  const dup = dupSkills.length + dupHooks.length + dupAgents.length
  add(
    4,
    "Old copies of the plugin's skills, guards and agents removed",
    dup === 0 ? 'Done' : 'Not done',
    dup === 0
      ? 'none left in .claude/'
      : `${dupSkills.length} skills, ${dupHooks.length} guard files, ${dupAgents.length} agents still in .claude/`,
  )
  add(
    5,
    'Guard replay runs on every pull request',
    existsSync(join(dir, '.github', 'workflows', 'guard-replay.yml'))
      ? 'Done'
      : 'Not done',
    '.github/workflows/guard-replay.yml',
  )
  const verify = localSkills.includes('verify-app')
    ? 'Done'
    : localSkills.includes('verify')
      ? 'Partly'
      : 'Not done'
  add(
    6,
    'Own checking skill, named verify-app',
    verify,
    verify === 'Partly'
      ? '.claude/skills/verify (old name)'
      : '.claude/skills/verify-app',
  )
  add(
    7,
    'One live state file',
    existsSync(join(dir, 'docs', 'STATE.md')) ? 'Done' : 'Not done',
    'docs/STATE.md',
  )
  add(
    8,
    'Task log with measured rows',
    taskLog.length > 1 ? 'Done' : taskLog[0] ? 'Partly' : 'Not done',
    taskLog[0]
      ? `docs/metrics/tasks.csv, ${taskLog.length - 1} rows`
      : 'no docs/metrics/tasks.csv',
  )
  add(
    9,
    'Setup script that rebuilds the environment',
    existsSync(join(dir, 'scripts', 'setup.sh')) ? 'Done' : 'Not done',
    'scripts/setup.sh',
  )

  // activity per day
  const days = new Map()
  for (const line of git(
    dir,
    'log',
    `--since=${since}T00:00:00Z`,
    '--format=%ad|%s',
    '--date=short',
  )
    .split('\n')
    .filter(Boolean)) {
    const [d, subj] = [line.slice(0, 10), line.slice(11)]
    const row = days.get(d) ?? {
      date: d,
      project: p.name,
      commits: 0,
      merged_prs: 0,
    }
    row.commits++
    if (/^Merge pull request #/.test(subj)) row.merged_prs++
    days.set(d, row)
  }
  activity.push(...days.values())

  // tickets as files
  const scratch = join(dir, '.scratch')
  for (const feature of ls(scratch)) {
    for (const f of ls(join(scratch, feature, 'issues'))) {
      const t = read(join(scratch, feature, 'issues', f))
      const status =
        (t.match(/^\*\*Status:\*\*\s*(.+)$/m) ?? [])[1]?.trim() ??
        'no status line'
      tickets.push({
        project: p.name,
        feature,
        ticket: f.replace(/\.md$/, ''),
        status,
      })
    }
  }

  // task log (Learning Notes shape: merged_at, phase, task, builder_model, helper_tokens, review_rounds, ..., hours_start_to_merged)
  if (taskLog.length > 1 && taskLog[0].startsWith('merged_at,')) {
    // Some rows are typed in another shape: the date as "18 Nov" and the review rounds as words in the fifth cell.
    const MONTHS = {
      Jan: '01',
      Feb: '02',
      Mar: '03',
      Apr: '04',
      May: '05',
      Jun: '06',
      Jul: '07',
      Aug: '08',
      Sep: '09',
      Oct: '10',
      Nov: '11',
      Dec: '12',
    }
    const year = taskLog[1].slice(0, 4)
    for (const line of taskLog.slice(1)) {
      const c = line
        .match(/("([^"]|"")*"|[^,]*)(,|$)/g)
        .map((x) => x.replace(/,$/, '').replace(/^"|"$/g, ''))
      const num = (v) => (v !== '' && v != null && !isNaN(+v) ? +v : null)
      const short = c[0].match(/^(\d{1,2}) ([A-Z][a-z]{2})$/)
      tasks.push({
        project: p.name,
        date: short
          ? `${year}-${MONTHS[short[2]]}-${short[1].padStart(2, '0')}`
          : c[0].slice(0, 10),
        phase: c[1],
        task: c[2],
        model: (c[3] || 'not reported').toLowerCase(),
        review_rounds: short
          ? num((c[4].match(/^(\d+) review round/) ?? [])[1])
          : num(c[5]),
        hours: short ? null : num(c[8]),
        row_shape: short ? 'other' : 'as the header',
      })
    }
  }

  // the rule book test log
  for (const line of read(join(dir, 'docs', 'TEST-LOG.md')).split('\n')) {
    const c = line.split('|').map((x) => x.trim())
    if (c.length < 7 || !/^\d+$/.test(c[1])) continue
    testlog.push({
      project: p.name,
      line: +c[1],
      date: c[2],
      step: c[3],
      rules: c[4],
      kind: c[5] === '-' ? 'not needed' : c[5],
      what: c[6].replace(/\s+/g, ' '),
    })
  }

  const mine = checks.filter((c) => c.project === p.name)
  const myTickets = tickets.filter((t) => t.project === p.name)
  projects.push({
    project: p.name,
    repo: `priyanahubadhana/${p.id}`,
    branch,
    last_commit: git(dir, 'log', '-1', '--format=%ad', '--date=short'),
    plugin_on: pluginOn ? 'yes' : 'no',
    checks_done: mine.filter((c) => c.result === 'Done').length,
    checks_total: mine.length,
    old_copies: dup,
    own_agents: agents.length - dupAgents.length,
    tickets_total: myTickets.length,
    tickets_done: myTickets.filter((t) => t.status === 'done').length,
    branches: git(dir, 'ls-remote', '--heads', 'origin')
      .split('\n')
      .filter(Boolean).length,
    commits_last_35_days: [...days.values()].reduce((a, r) => a + r.commits, 0),
  })
}
// this repository's own activity
{
  const days = new Map()
  for (const line of git(
    root,
    'log',
    `--since=${since}T00:00:00Z`,
    '--format=%ad|%s',
    '--date=short',
  )
    .split('\n')
    .filter(Boolean)) {
    const d = line.slice(0, 10)
    const row = days.get(d) ?? {
      date: d,
      project: 'my-workflow',
      commits: 0,
      merged_prs: 0,
    }
    row.commits++
    if (/^Merge pull request #/.test(line.slice(11))) row.merged_prs++
    days.set(d, row)
  }
  activity.push(...days.values())
}
const heads = PROJECTS.filter((p) =>
  existsSync(join(projectsDir, p.id, '.git')),
)
  .map((p) => `${p.id} ${head(join(projectsDir, p.id))}`)
  .join('; ')
const projMeta = [
  madeBy,
  { label: 'Input', value: `Default branch of each project: ${heads}` },
]
save('projects', projects, projMeta)
save('project_checks', checks, [
  ...projMeta,
  {
    label: 'Not visible from a repository',
    value:
      'Whether the plugin is on the claude.ai account, auto-update, and the Lock main ruleset. These are not checked here.',
  },
])
save(
  'activity',
  activity.sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.project.localeCompare(b.project),
  ),
  [
    ...projMeta,
    {
      label: 'Window',
      value: `Commits since ${since}, by commit date. A commit count shows activity, not quality.`,
    },
  ],
)
save('tickets', tickets, [
  ...projMeta,
  {
    label: 'Input files',
    value:
      '.scratch/<feature>/issues/*.md, the **Status:** line of each ticket',
  },
])
save('tasks', tasks, [
  ...projMeta,
  {
    label: 'Input file',
    value:
      "docs/metrics/tasks.csv (the project's own task log). An empty cell is kept empty, never 0.",
  },
  {
    label: 'Rows in another shape',
    value: `${tasks.filter((t) => t.row_shape === 'other').length} rows do not follow the header (the date is typed as "18 Nov"). Their date is read with the log's year, their review rounds from the words, and their hours are left empty.`,
  },
])
save('testlog', testlog, [
  ...projMeta,
  {
    label: 'Input file',
    value:
      'docs/TEST-LOG.md (ARIA: the first real test of rule book version 1)',
  },
])

// ---------- 3b. One snapshot row per day, kept in the repository ----------
{
  const file = join(out, 'history.json')
  const old = existsSync(file) ? JSON.parse(read(file)).rows : []
  const today = new Date().toISOString().slice(0, 10)
  const sum = (k) => projects.reduce((a, p) => a + p[k], 0)
  const row = {
    date: today,
    rules_working: rules.filter((r) => r.state === 'Working').length,
    tools_not_built: rules.filter((r) => r.state === 'Tool not built').length,
    skills: skills.length,
    agents: agents.length,
    projects_on_plugin: projects.filter((p) => p.plugin_on === 'yes').length,
    install_checks_done: sum('checks_done'),
    install_checks_total: sum('checks_total'),
    tickets_done: sum('tickets_done'),
    tickets_total: sum('tickets_total'),
    testlog_lines: testlog.length,
  }
  const rows = [...old.filter((r) => r.date !== today), row].sort((a, b) =>
    a.date.localeCompare(b.date),
  )
  save('history', rows, [
    madeBy,
    {
      label: 'How it grows',
      value:
        'Each run of the collector writes one row for its day and keeps the earlier days.',
    },
  ])
}

// ---------- 3c. Open work: branches of this repository with commits that main does not have ----------
{
  const refs = git(
    root,
    'for-each-ref',
    '--sort=-committerdate',
    '--format=%(refname:short)\t%(committerdate:short)\t%(subject)',
    'refs/remotes/origin',
  )
    .split('\n')
    .map((line) => line.split('\t'))
    .filter(([ref]) => ref && !/^origin(\/(main|HEAD))?$/.test(ref))
  const rows = []
  for (const [ref, date, subject] of refs) {
    // git cherry marks a commit with "+" when main has no commit with the same change.
    const fresh = git(root, 'cherry', 'origin/main', ref)
      .split('\n')
      .filter((line) => line.startsWith('+')).length
    if (!fresh) continue
    const files = git(root, 'diff', '--name-only', `origin/main...${ref}`)
      .split('\n')
      .filter(Boolean).length
    rows.push({
      branch: ref.replace(/^origin\//, ''),
      last_commit: date,
      commits_not_in_main: fresh,
      files_changed: files,
      last_message: subject,
    })
  }
  save('open_work', rows, [
    madeBy,
    {
      label: 'What counts as open',
      value:
        'A branch of my-workflow on GitHub that has one or more commits whose change is not in main (git cherry). Run "git fetch" before the collector, because it reads the local copy of the branch list.',
    },
  ])
}

// ---------- 4. Curated tables (written by hand, each row with its evidence) ----------
for (const name of ['stages', 'blockers', 'suggestions', 'queue']) {
  const doc = JSON.parse(read(join(here, 'curated', `${name}.json`)))
  save(name, doc.rows, [
    {
      label: 'Written by',
      value:
        'Claude, by hand, from the sources named in each row. A judgement, not a measurement.',
    },
    ...(doc.meta ?? []),
  ])
}
