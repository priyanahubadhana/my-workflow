// ---------- Values worked out from the datasets ----------
const count = (rows, key) => {
  const seen = new Map()
  for (const r of rows) seen.set(r[key], (seen.get(r[key]) ?? 0) + 1)
  return seen
}
const LOCKED = ['Only the owner, by name', 'Nobody (switched off)']
const PROBLEM_KINDS = ['broken', 'missing', 'unclear', 'hard', 'owner']

dash.calc('summary', {
  title: 'Headline numbers',
  description:
    'Counts of rules, skills, agents, projects, test log lines and causes.',
  inputs: [
    'rules',
    'skills',
    'agents',
    'projects',
    'testlog',
    'blockers',
    'stages',
  ],
  fn: (rules, skills, agents, projects, testlog, blockers, stages) => [
    {
      rules_total: rules.length,
      rules_working: rules.filter((rule) => rule.state === 'Working').length,
      rules_not_built: rules.filter((rule) => rule.state === 'Tool not built')
        .length,
      skills_total: skills.length,
      skills_locked: skills.filter((skill) => LOCKED.includes(skill.started_by))
        .length,
      agents_built: agents.length,
      checkers_proposed: stages.filter((stage) => stage.checker).length,
      projects_total: projects.length,
      projects_on_plugin: projects.filter(
        (project) => project.plugin_on === 'yes',
      ).length,
      testlog_lines: testlog.length,
      testlog_problems: testlog.filter((line) =>
        PROBLEM_KINDS.includes(line.kind),
      ).length,
      blockers: blockers.length,
    },
  ],
})

dash.calc('queue_summary', {
  title: 'The order of work in numbers',
  description:
    'Counts of the steps by state, and of the branches with open work.',
  inputs: ['queue', 'open_work'],
  fn: (queue, open) => [
    {
      steps_total: queue.length,
      steps_done: queue.filter((step) => step.state === 'Done').length,
      steps_parked: queue.filter((step) => step.state === 'Parked').length,
      open_branches: open.length,
    },
  ],
})

dash.calc('rules_by_section', {
  title: 'Rules in each section',
  description:
    'Working rules and rules whose tool is not built, for each section of the rule book.',
  inputs: ['rules'],
  fn: (rules) => {
    const sections = new Map()
    for (const rule of rules) {
      const row = sections.get(rule.section) ?? {
        section: rule.section,
        section_name: `${rule.section} ${rule.section_name}`.replace(
          /^Opening Opening.*/,
          'Opening',
        ),
        working: 0,
        not_built: 0,
        total: 0,
      }
      row[rule.state === 'Working' ? 'working' : 'not_built']++
      row.total++
      sections.set(rule.section, row)
    }
    return [...sections.values()]
  },
})

dash.calc('skills_by_source', {
  title: 'Skills from each source',
  inputs: ['skills'],
  fn: (skills) =>
    [...count(skills, 'source')]
      .map(([source, n]) => ({ source, skills: n }))
      .sort((a, b) => b.skills - a.skills),
})

dash.calc('skills_by_start', {
  title: 'Skills by who can start them',
  inputs: ['skills'],
  fn: (skills) =>
    [...count(skills, 'started_by')]
      .map(([started_by, n]) => ({ started_by, skills: n }))
      .sort((a, b) => b.skills - a.skills),
})

dash.calc('skills_by_stage', {
  title: 'Skills for each stage',
  description: 'Skills Claude can start and locked skills, for each stage.',
  inputs: ['skills'],
  fn: (skills) => {
    const stages = new Map()
    for (const skill of skills) {
      const row = stages.get(skill.stage) ?? {
        stage: skill.stage,
        open: 0,
        locked: 0,
        skills: 0,
      }
      row[LOCKED.includes(skill.started_by) ? 'locked' : 'open']++
      row.skills++
      stages.set(skill.stage, row)
    }
    return [...stages.values()].sort((a, b) => a.stage.localeCompare(b.stage))
  },
})

dash.calc('check_matrix', {
  title: 'Install checks, one column for each project',
  inputs: ['project_checks'],
  fn: (checks) => {
    const rows = new Map()
    for (const check of checks) {
      const row = rows.get(check.n) ?? {
        n: check.n,
        check: check.check,
        aria: '',
        learning_notes: '',
        video_editor: '',
      }
      row[check.project.toLowerCase().replace(/ /g, '_')] = check.result
      rows.set(check.n, row)
    }
    return [...rows.values()].sort((a, b) => a.n - b.n)
  },
})

dash.calc('tickets_by_feature', {
  title: 'Tickets for each feature',
  description: 'Ticket files whose status line says done, and all others.',
  inputs: ['tickets'],
  fn: (tickets) => {
    const features = new Map()
    for (const ticket of tickets) {
      const row = features.get(ticket.feature) ?? {
        feature: ticket.feature,
        done: 0,
        open: 0,
        total: 0,
      }
      row[ticket.status === 'done' ? 'done' : 'open']++
      row.total++
      features.set(ticket.feature, row)
    }
    return [...features.values()].sort((a, b) => b.total - a.total)
  },
})

dash.calc('tasks_by_day', {
  title: 'Tasks merged per day',
  inputs: ['tasks'],
  fn: (tasks) =>
    [...count(tasks, 'date')]
      .map(([date, n]) => ({ date, tasks: n }))
      .sort((a, b) => a.date.localeCompare(b.date)),
})

dash.calc('tasks_summary', {
  title: 'Task log in short',
  description:
    'How many tasks carry hours and review rounds, the middle value of the hours, and the last day logged. An empty cell is left out, never counted as 0.',
  inputs: ['tasks'],
  fn: (tasks) => {
    const hours = tasks
      .map((task) => task.hours)
      .filter((value) => value != null)
      .sort((a, b) => a - b)
    const rounds = tasks
      .map((task) => task.review_rounds)
      .filter((value) => value != null)
    const middle = hours.length
      ? (hours[Math.floor((hours.length - 1) / 2)] +
          hours[Math.ceil((hours.length - 1) / 2)]) /
        2
      : null
    return [
      {
        tasks: tasks.length,
        with_hours: hours.length,
        median_hours: middle == null ? null : Math.round(middle * 100) / 100,
        with_rounds: rounds.length,
        two_plus_rounds: rounds.filter((value) => value >= 2).length,
        last_day:
          tasks
            .map((task) => task.date)
            .sort()
            .pop() ?? null,
      },
    ]
  },
})

dash.calc('testlog_by_kind', {
  title: 'Test log lines of each kind',
  inputs: ['testlog'],
  fn: (testlog) =>
    [...count(testlog, 'kind')]
      .map(([kind, n]) => ({ kind, lines: n }))
      .sort((a, b) => b.lines - a.lines),
})

dash.calc('activity_by_project', {
  title: 'Activity for each repository',
  description:
    'Commits, merged pull requests and days with commits in the window.',
  inputs: ['activity'],
  fn: (activity) => {
    const projects = new Map()
    for (const day of activity) {
      const row = projects.get(day.project) ?? {
        project: day.project,
        commits: 0,
        merged_prs: 0,
        active_days: 0,
        last_day: '',
      }
      row.commits += day.commits
      row.merged_prs += day.merged_prs
      row.active_days++
      if (day.date > row.last_day) row.last_day = day.date
      projects.set(day.project, row)
    }
    return [...projects.values()].sort(
      (a, b) =>
        b.last_day.localeCompare(a.last_day) ||
        a.project.localeCompare(b.project),
    )
  },
})

// ---------- Small helpers ----------
const el = (tag, cls, text) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text != null) node.textContent = text
  return node
}
const mark = (node, source, field, where) => {
  node.dataset.source = source
  node.dataset.field = field
  if (where) node.dataset.where = where
  return node
}
const enc = (value) =>
  String(value).replace(/[%&=]/g, (c) => encodeURIComponent(c))
const TONES = [
  ['ok', /^(done|working|strong|yes|settled by test|confirmed)$/i],
  ['bad', /^(not done|gap|broken|missing|no)$/i],
  [
    'warn',
    /^(do now|you|partly|tool not built|unclear|hard|owner|risk|ready-for-agent|needs-info|decided|waits|part decided|new:|your correction|fixed, proof)/i,
  ],
]
const tone = (text) =>
  (TONES.find(([, test]) => test.test(text)) ?? ['plain'])[0]
const pill = (text, wrap) =>
  el('span', `mw-pill mw-${tone(text)}${wrap ? ' mw-wrap' : ''}`, text)
const day = (iso) => (iso ? d3.utcFormat('%-d %b')(new Date(iso)) : '')

// Reads a source for a drawing. Returns its rows, or null after it has shown the wait or the failure itself.
const ready = (node, id, filter) => {
  const got = dash.data(id)
  if (got.status === 'loading') return null
  node.classList.remove('dash-skeleton')
  if (got.status !== 'ok') {
    const failed =
      got.status === 'error'
        ? el(
            node.tagName === 'TBODY' ? 'td' : 'p',
            'mw-td mw-item-small',
            'This part could not load.',
          )
        : null
    if (node.tagName === 'TBODY')
      node.replaceChildren(...(failed ? [el('tr')] : []))
    else node.replaceChildren(failed ?? '—')
    if (failed && node.tagName === 'TBODY') node.firstChild.append(failed)
    return null
  }
  let rows = Array.isArray(got.data) ? got.data : []
  if (filter) {
    const at = filter.indexOf('=')
    const [key, value] = [filter.slice(0, at), filter.slice(at + 1)]
    rows = rows.filter((row) => String(row[key]) === value)
  }
  return rows
}

// ---------- Drawings ----------
// One number or word from one row.
dash.draw('num', (node) => {
  const got = dash.data(node.dataset.source)
  if (got.status === 'loading') return
  node.classList.remove('dash-skeleton')
  const row =
    got.status === 'ok' && Array.isArray(got.data)
      ? got.data[+node.dataset.row || 0]
      : null
  const value = row?.[node.dataset.field]
  node.textContent =
    value == null || value === ''
      ? '—'
      : /^\d{4}-\d\d-\d\d$/.test(value)
        ? day(value)
        : String(value)
})

// The body of a table: one row for each data row, one cell for each header.
dash.draw('rows', (body) => {
  const table = body.closest('table')
  const rows = ready(body, table.dataset.source, body.dataset.filter)
  if (!rows) return
  const heads = [...table.querySelectorAll('thead th')]
  const keys = table.dataset.rowKey.split(',')
  body.replaceChildren(
    ...rows.map((row) => {
      const tr = el('tr')
      tr.dataset.key = keys.map((key) => encodeURIComponent(row[key])).join(',')
      for (const head of heads) {
        const value = row[head.dataset.field]
        const text = value == null || value === '' ? '' : String(value)
        const td = el(
          'td',
          `mw-td${'wide' in head.dataset ? ' mw-wide' : text.length < 24 ? ' mw-tight' : ''}`,
        )
        if ('pill' in head.dataset && text) td.append(pill(text))
        else td.textContent = /^\d{4}-\d\d-\d\d$/.test(text) ? day(text) : text
        tr.append(td)
      }
      return tr
    }),
  )
})

// A list of cards: a title, a pill, a body line, a small line and a line to copy, each from one column.
dash.draw('cards', (box) => {
  const source = box.dataset.source
  const rows = ready(box, source, box.dataset.filter)
  if (!rows) return
  const keys = box.dataset.key.split(',')
  const line = (cls, label, field, row, where) => {
    const p = el('p', cls)
    if (label) p.append(el('span', 'mw-label', `${label}: `))
    p.append(mark(el('span', '', row[field]), source, field, where))
    return p
  }
  box.replaceChildren(
    ...rows.map((row) => {
      const where = keys.map((key) => `${key}=${enc(row[key])}`).join('&')
      const card = el('div', 'mw-card mw-item')
      const head = el('div', 'mw-item-head')
      head.append(
        mark(
          el('p', 'mw-item-title', row[box.dataset.title]),
          source,
          box.dataset.title,
          where,
        ),
      )
      if (box.dataset.pill)
        head.append(
          mark(
            pill(row[box.dataset.pill], true),
            source,
            box.dataset.pill,
            where,
          ),
        )
      card.append(head)
      if (box.dataset.body)
        card.append(
          line(
            'mw-item-body',
            box.dataset.bodyLabel,
            box.dataset.body,
            row,
            where,
          ),
        )
      if (box.dataset.small)
        card.append(
          line(
            'mw-item-small',
            box.dataset.smallLabel,
            box.dataset.small,
            row,
            where,
          ),
        )
      if (box.dataset.code)
        card.append(
          el('p', 'mw-item-small', `${box.dataset.codeLabel}:`),
          mark(
            el('pre', 'mw-code', row[box.dataset.code]),
            source,
            box.dataset.code,
            where,
          ),
        )
      return card
    }),
  )
})

// The four judges for each stage.
dash.draw('judges', (box) => {
  const rows = ready(box, 'stages', box.dataset.filter)
  if (!rows) return
  const ways = [
    ['ours', 'Ours'],
    ['matt', 'Matt Pocock'],
    ['pstack', 'pstack'],
    ['anthropic', 'Anthropic'],
  ]
  box.replaceChildren(
    ...rows.map((row) => {
      const where = `n=${enc(row.n)}`
      const card = el('div', 'mw-card mw-judge')
      card.id = `judge-${row.n}`
      const head = el('div', 'mw-item-head')
      const title = el('p', 'mw-item-title')
      title.append(
        mark(el('span', 'mw-label', `${row.n}  `), 'stages', 'n', where),
        mark(el('span', '', row.stage), 'stages', 'stage', where),
      )
      head.append(title, mark(pill(row.verdict), 'stages', 'verdict', where))
      const four = el('div', 'mw-four')
      for (const [field, name] of ways) {
        const way = el('div', 'mw-way')
        way.append(
          el('p', 'mw-way-name', name),
          mark(el('p', 'mw-item-small', row[field]), 'stages', field, where),
        )
        four.append(way)
      }
      card.append(
        head,
        mark(el('p', 'mw-item-body', row.gap), 'stages', 'gap', where),
        four,
      )
      return card
    }),
  )
})

// The seven stages as a strip of cards.
dash.draw('strip', (box) => {
  const stages = ready(box, 'stages', 'kind=stage')
  const counts = dash.data('skills_by_stage')
  if (!stages || counts.status === 'loading') return
  const byStage = new Map(
    (counts.status === 'ok' ? counts.data : []).map((row) => [row.stage, row]),
  )
  box.replaceChildren(
    ...stages.map((row) => {
      const where = `n=${enc(row.n)}`
      const key = `${row.n} ${row.stage}`
      const skills = byStage.get(key)
      const card = el('div', 'mw-card mw-stage')
      card.append(
        mark(el('p', 'mw-stage-n', row.n), 'stages', 'n', where),
        mark(el('p', 'mw-stage-name', row.stage), 'stages', 'stage', where),
      )
      card.append(
        mark(el('p', 'mw-item-small', row.what), 'stages', 'what', where),
      )
      const verdict = el('p', 'mw-item-small')
      verdict.append(mark(pill(row.verdict), 'stages', 'verdict', where))
      card.append(verdict)
      const line = el('p', 'mw-item-small')
      line.append(
        el('span', 'mw-label', 'Skills: '),
        mark(
          el('span', 'mw-num', skills ? String(skills.skills) : '0'),
          'skills_by_stage',
          'skills',
          `stage=${enc(key)}`,
        ),
      )
      if (skills?.locked)
        line.append(
          ' (',
          mark(
            el('span', 'mw-num', String(skills.locked)),
            'skills_by_stage',
            'locked',
            `stage=${enc(key)}`,
          ),
          ' locked)',
        )
      card.append(line)
      const agent = el('p', 'mw-item-small')
      agent.append(
        el('span', 'mw-label', 'Agent today: '),
        mark(el('span', '', row.agent_today), 'stages', 'agent_today', where),
      )
      card.append(agent)
      return card
    }),
  )
})

// One card for each project.
dash.draw('project-cards', (box) => {
  const rows = ready(box, 'projects')
  if (!rows) return
  box.replaceChildren(
    ...rows.map((row) => {
      const where = `project=${enc(row.project)}`
      const card = el('div', 'mw-card mw-item')
      card.id = `project-${row.project.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      const head = el('div', 'mw-item-head')
      head.append(
        mark(
          el('p', 'mw-item-title', row.project),
          'projects',
          'project',
          where,
        ),
      )
      const on = row.plugin_on === 'yes'
      head.append(
        mark(
          el(
            'span',
            `mw-pill mw-${on ? 'ok' : 'bad'}`,
            on ? 'On the plugin' : 'Not on the plugin',
          ),
          'projects',
          'plugin_on',
          where,
        ),
      )
      card.append(head)
      const fact = (label, parts) => {
        const p = el('p', 'mw-item-small')
        p.append(el('span', 'mw-label', `${label}: `), ...parts)
        card.append(p)
      }
      const n = (field) =>
        mark(el('span', 'mw-num', String(row[field])), 'projects', field, where)
      fact('Install checks done', [n('checks_done'), ' of ', n('checks_total')])
      fact('Old copies of plugin files still in the project', [n('old_copies')])
      fact('Own agents', [n('own_agents')])
      fact(
        'Tickets as files',
        row.tickets_total
          ? [n('tickets_done'), ' done of ', n('tickets_total')]
          : [
              mark(
                el('span', '', 'none yet'),
                'projects',
                'tickets_total',
                where,
              ),
            ],
      )
      fact('Branches on GitHub', [n('branches')])
      fact('Commits in five weeks', [n('commits_last_35_days')])
      fact('Last commit', [
        mark(
          el('span', '', `${day(row.last_commit)}, branch ${row.branch}`),
          'projects',
          'last_commit',
          where,
        ),
      ])
      return card
    }),
  )
})

// Horizontal bars: one or two parts for each row, with the values printed.
dash.draw('bars', (box) => {
  const rows = ready(box, box.dataset.source)
  if (!rows) return
  const { label, a, b } = box.dataset
  const status = box.dataset.tone === 'status'
  const max =
    d3.max(rows, (row) => (row[a] ?? 0) + (b ? (row[b] ?? 0) : 0)) || 1
  box.replaceChildren(
    ...rows.map((row) => {
      const line = el('div', 'mw-bar-row')
      const name = /^\d{4}-\d\d-\d\d$/.test(row[label])
        ? day(row[label])
        : String(row[label])
      const track = el('div', 'mw-bar-track')
      ;[a, b].filter(Boolean).forEach((field, i) => {
        const seg = el(
          'div',
          `mw-bar-seg${status ? (i ? ' mw-fill-warn' : ' mw-fill-ok') : ''}`,
        )
        seg.style.width = `${((row[field] ?? 0) / max) * 100}%`
        if (!status) seg.style.background = dash.colors[i]
        track.append(seg)
      })
      const value = el(
        'div',
        'mw-bar-val',
        b ? `${row[a]} + ${row[b]}` : String(row[a]),
      )
      line.append(el('div', 'mw-bar-label', name), track, value)
      return line
    }),
  )
})

// Commits per day: one row of bars for each repository, each on its own scale.
dash.draw('activity', (box) => {
  const days = ready(box, 'activity')
  const totals = dash.data('activity_by_project')
  if (!days || totals.status !== 'ok') return
  if (!days.length)
    return box.replaceChildren(
      el('p', 'mw-item-small', 'No commits in the window.'),
    )
  const span = d3.utcDay
    .range(
      new Date(d3.min(days, (d) => d.date)),
      d3.utcDay.offset(new Date(d3.max(days, (d) => d.date)), 1),
    )
    .map(d3.utcFormat('%Y-%m-%d'))
  const tip = el('div', 'mw-tip')
  tip.hidden = true
  const blocks = totals.data.map((total) => {
    const mine = new Map(
      days.filter((d) => d.project === total.project).map((d) => [d.date, d]),
    )
    const top = d3.max([...mine.values()], (d) => d.commits)
    const line = el('div', 'mw-act-row')
    const text = el('div')
    text.append(
      el('p', 'mw-act-name', total.project),
      el(
        'p',
        'mw-act-sub',
        `${total.commits} commits on ${total.active_days} ${total.active_days === 1 ? 'day' : 'days'}, ${total.merged_prs} merged pull requests`,
      ),
    )
    const plot = el('div', 'mw-act-plot')
    line.append(text, plot)
    return { line, plot, mine, top, project: total.project }
  })
  const axis = el('div', 'mw-act-row')
  const ends = el('div', 'mw-act-axis')
  ends.append(
    el('span', '', day(span[0])),
    el('span', '', day(span[span.length - 1])),
  )
  axis.append(el('div'), ends)
  box.replaceChildren(...blocks.map((block) => block.line), axis, tip)
  for (const { plot, mine, top, project } of blocks) {
    const width = Math.max(plot.clientWidth, 120)
    const height = 48
    const x = d3.scaleBand().domain(span).range([0, width]).paddingInner(0.25)
    const y = d3
      .scaleLinear()
      .domain([0, top])
      .range([0, height - 2])
    const svg = d3
      .select(plot)
      .append('svg')
      .attr('class', 'mw-act-svg')
      .attr('viewBox', `0 0 ${width} ${height}`)
      .attr('preserveAspectRatio', 'none')
      .attr('aria-hidden', 'true')
    svg
      .append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', height - 0.5)
      .attr('y2', height - 0.5)
      .style('stroke', 'var(--cds-chart-axis)')
    svg
      .selectAll('rect')
      .data(span)
      .join('rect')
      .attr('x', (date) => x(date))
      .attr('width', x.bandwidth())
      .attr('y', (date) =>
        mine.has(date) ? height - Math.max(y(mine.get(date).commits), 2) : 0,
      )
      .attr('height', (date) =>
        mine.has(date) ? Math.max(y(mine.get(date).commits), 2) : height,
      )
      .style('fill', (date) =>
        mine.has(date) ? dash.colors[0] : 'transparent',
      )
      .on('pointerenter pointermove', (event, date) => {
        const got = mine.get(date)
        tip.textContent = `${project}, ${day(date)}: ${got ? `${got.commits} commits, ${got.merged_prs} merged pull requests` : 'no commits'}`
        tip.hidden = false
        const frame = box.getBoundingClientRect()
        tip.style.left = `${Math.min(Math.max(event.clientX - frame.left + 10, 0), Math.max(frame.width - tip.offsetWidth, 0))}px`
        tip.style.top = `${event.clientY - frame.top - 34}px`
      })
      .on('pointerleave', () => {
        tip.hidden = true
      })
  }
})

// ---------- The six pages ----------
const pages = () => [...document.querySelectorAll('#dash-root .mw-page')]
const show = (id, link) => {
  if (!pages().some((page) => page.id === id)) return
  for (const page of pages()) page.hidden = page.id !== id
  for (const tab of document.querySelectorAll('#dash-root .mw-tab'))
    tab.setAttribute('aria-selected', String(tab.dataset.tab === id))
  if (link) dash.setLink(id)
}
for (const tab of document.querySelectorAll('#dash-root .mw-tab'))
  tab.addEventListener('click', () => show(tab.dataset.tab, true))
show(location.hash.slice(1), false)

for (const swatch of document.querySelectorAll('#dash-root [data-swatch]'))
  swatch.style.background = dash.colors[+swatch.dataset.swatch]

// Print every page, then put the open one back.
let openBeforePrint = null
window.addEventListener('beforeprint', () => {
  openBeforePrint ??= pages().find((page) => !page.hidden)?.id ?? 'next'
  for (const page of pages()) page.hidden = false
})
window.addEventListener('afterprint', () => {
  if (openBeforePrint) show(openBeforePrint, false)
  openBeforePrint = null
})
