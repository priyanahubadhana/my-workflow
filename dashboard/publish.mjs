#!/usr/bin/env node
// Builds the documents that the dashboard artifact stores: one for each dataset and one for each page file.
// Run after the data files are uploaded: node dashboard/publish.mjs
// It reads dashboard/build/assets.json, a map of dataset id to the uploaded file's address ("/_blob/<id>").
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const docs = join(here, 'build', 'docs')
mkdirSync(docs, { recursive: true })
const assets = JSON.parse(
  readFileSync(join(here, 'build', 'assets.json'), 'utf8'),
)
const at = new Date().toISOString()
const collector =
  'Made again each time dashboard/collect.mjs runs in the my-workflow repository.'
const byHand =
  'Written by hand by Claude from the sources named in each row. A judgement, not a measurement.'

const DATASETS = {
  rules: [
    'Rule book: every rule',
    'One row for each rule of RULEBOOK.md in my-workflow, with its section and state.',
    collector,
  ],
  skills: [
    'Plugin skills',
    'One row for each skill in my-workflow/skills, with its source, who can start it and its stage.',
    collector,
  ],
  agents: [
    'Plugin agents',
    'One row for each agent file in my-workflow/agents.',
    collector,
  ],
  projects: [
    'Projects in short',
    'One row for each project repository, read from its default branch.',
    collector,
  ],
  project_checks: [
    'Install checks by project',
    'One row for each install check of each project, with the file that is the evidence.',
    collector,
  ],
  activity: [
    'Commits per day',
    'Commits and merged pull requests for each day and repository, over the last five weeks.',
    collector,
  ],
  tickets: [
    'Video editor tickets',
    'One row for each ticket file under .scratch, with the status line it carries.',
    collector,
  ],
  tasks: [
    'Learning Notes task log',
    "The project's own docs/metrics/tasks.csv, one row for each finished task.",
    collector,
  ],
  testlog: [
    'ARIA test log',
    "ARIA's docs/TEST-LOG.md: one row for each finding of the first real test of rule book version 1.",
    collector,
  ],
  history: [
    'Daily snapshots',
    'One row of headline numbers for each day the collector ran.',
    collector,
  ],
  open_work: [
    'Open work in the rule book repository',
    'One row for each branch of my-workflow that has commits whose change is not in main.',
    collector,
  ],
  queue: [
    "Claude's reading: the order of work",
    `The steps in order, across the rule book and the projects, with who does each step. ${byHand}`,
    'Changed by hand in dashboard/curated/queue.json when a step is done.',
  ],
  stages: [
    "Claude's reading: stages and judges",
    `The seven stages and three cross-cutting questions, with what each of the four ways says. ${byHand}`,
    'Changed by hand in dashboard/curated/stages.json.',
  ],
  blockers: [
    "Claude's reading: what holds Claude back",
    `The causes behind the owner's two problems, each with its evidence. ${byHand}`,
    'Changed by hand in dashboard/curated/blockers.json.',
  ],
  suggestions: [
    "Claude's reading: suggestions",
    `Suggestions for each project, each with its evidence. ${byHand}`,
    'Changed by hand in dashboard/curated/suggestions.json.',
  ],
}

const list = []
const put = (path, doc) => {
  const file = join(docs, path.replace('/', '__') + '.json')
  writeFileSync(file, JSON.stringify(doc))
  list.push({ path, file_path: file })
}
put('dash/meta', { title: 'My Workflow dashboard', lang: 'en' })
for (const [id, [title, description, schedule]] of Object.entries(DATASETS)) {
  if (!assets[id])
    throw new Error(`No uploaded file for ${id} in build/assets.json`)
  put(`datasets/${id}`, {
    title,
    description,
    schedule,
    source: {
      kind: 'file',
      url: assets[id],
      name: `${id}.json`,
      format: 'json',
    },
    updated: { at, by: 'Claude' },
  })
}
for (const name of ['index.html', 'style.css', 'app.js'])
  put(`files/${name}`, { text: readFileSync(join(here, 'page', name), 'utf8') })
writeFileSync(join(here, 'build', 'writes.json'), JSON.stringify(list, null, 1))
console.log(`${list.length} documents ready in dashboard/build/docs`)
