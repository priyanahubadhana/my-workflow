# The blank Change in progress form

The one blank form for every project (rule P05; owner, 16 Dec 2026, answer 7). `/to-spec` copies it to the top of the feature's page and fills it. Keep the headings; write "none" under a heading that has nothing.

```md
## Change in progress: {change name}

{Door line, rule P08: "Went ahead, {date}. Rule: two-way door, see P08." or "Owner said yes, {date}."}

Builds on: {the feature pages and tickets this change extends, or "none, checked on {date}"}

Size: {big, small or tiny, and the reason (rule P02)}

Time guide: {the guide from the size and the importance; a guide, not a limit (rule P02)}

### Problem

{The problem, from the user's side.}

### Solution

{The solution, from the user's side.}

### User lines

1. As a {who}, I want {what}, so that {why}.

### Build decisions

- Shape: {big work only (rule P02): the systems touched, the two shapes sketched and the one picked; else "none (small work)"}.
- {What gets built or changed, its interfaces, data shape, contracts. No file paths and no code, except a decision-rich snippet from a prototype.}

### Test decisions

- Test seams: {the fewest and highest seams; one is best}.
- {What makes a good test here: outside behaviour only. Which parts get tests. Similar tests that already exist.}

### Proof lines

3 to 5 scenarios, and at least one where something goes wrong. Keep each scenario's name and the owner's words.

- **{Scenario name}:** {saw} → {expected}. Proof: {what you see in the real app, and how it is proven: unit, live, perf}.
- **Must never happen:** {the owner's line, in the owner's words; or "none given"}. Proof: {what you would see if it broke, and the test (or, where no test can see it, the run) that shows it}.

### Design and quality check

- Quality list: {the project's own list, as named in `CLAUDE.md`; this form only points to it}. {Each item checked, or why it does not apply.}
- Picture: {the approved picture for a new or changed screen, in the approved folder, or "no screen change"}.

### Security check

- {What data this change reads, writes or sends, and who may see it; or "no new data".}

### Out of scope

- {What this change does not do.}

### Further notes

- {Anything else, or "none".}
```
