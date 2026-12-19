---
name: to-tickets
description: Break a plan, spec, or the current conversation into a set of tracer-bullet tickets, each declaring its blocking edges, saved as one file per ticket under .scratch/<feature-slug>/issues/ (rule P04 of the my-workflow rule book).
disable-model-invocation: true
---

# To Tickets

Break a plan, spec, or conversation into a set of **tickets**: tracer-bullet vertical slices, each declaring the tickets that **block** it.

Tickets are always local files in the repo, never GitHub issues or another tracker (local change, rule P04 of the my-workflow rule book): a file always works, also in a cloud session that cannot reach GitHub, and it travels with the branch.

## Process

### 1. Gather context

Work from whatever is already in the conversation context. If the user passes a reference (a spec path or a ticket file) as an argument, read the whole file (local change: a ticket or spec is a file, so there are no comments to fetch).

### 2. Explore the codebase (optional)

If you have not already explored the codebase, do so to understand the current state of the code. Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect the decisions in `docs/DECISIONS.md` in the area you're touching (local change: the project's decision home, not ADR files).

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets.

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Give each ticket its **blocking edges**: the other tickets that must complete before it can start. A ticket with no blockers can start immediately.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket, show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work

Ask the user (local change, beginner test of 18 Dec 2026: the owner judges what they get; the size and the order of the tickets are the manager's call, rule M01):

- Is each ticket a thing you can try when it is done?
- Is anything you wanted missing?
- Is anything here that you did not ask for?

Iterate until the user approves the breakdown.

### 5. Save the tickets as files

Write one file per approved ticket under `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` in dependency order (blockers first). Each file's "Blocked by" lists the numbers of the tickets it depends on. Use the template below: one ticket per file, never a single combined file. Never delete a ticket file: a finished ticket gets `Status: resolved` and stays as history.

Work the **frontier**: any ticket that is not resolved and whose blockers are all resolved. For a purely linear chain that means top to bottom.

Do NOT change the spec (the Change in progress box) or any other ticket file (local change: there is no parent issue).

Fill the pointer lines (local change, rule P04):

- **Picture:** the path of the approved picture this ticket builds, in the project's approved-pictures folder, or `none (no screen change)`. Point to it; never copy it.
- **Source:** the path (with `#heading` when it helps) of the spec this ticket comes from: the feature's "Change in progress" box once the project has one (rule P06), else wherever the spec is today. Point to it; never copy it.
- **Files:** leave it as written in the template. The manager fills in the exact files just before hand-out (rule P03); they are the builder's limit.

After saving, run the link check from the project's root: `node <my-workflow>/scripts/check-tickets.mjs`. `<my-workflow>` means the folder where the my-workflow plugin is installed, the one that holds `RULEBOOK.md`, `scripts/` and `templates/` (hooks get it as `${CLAUDE_PLUGIN_ROOT}`). It fails on a Picture or Source path that does not exist, on a claimed ticket with no Files, and on a Change in progress box with no `Size:` line (rule P02).

<local-ticket-template>

# <NN>: <Ticket title>

**Status:** ready-for-agent

**Blocked by:** the numbers of the tickets that gate this one, or "None (can start immediately)".

**Picture:** path of the approved picture, or none (no screen change)

**Source:** path of the spec this ticket comes from

**Files:** filled in by the manager at hand-out

**What to build:** the end-to-end behaviour this ticket makes work, from the user's perspective, not a layer-by-layer implementation list.

**The result you see:** what a person sees on the real app when this ticket works.

## Acceptance criteria

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2

## Proof

- [ ] Unit: the tests that cover this ticket pass, each quoted by its name (tests alone are not proof).
- [ ] Live: a named scenario on the real app: how its start state is made, the steps, and its pass line. If no person can make the start state by hand, use a stand-in inside the real app and write what was not real.
- [ ] Perf: the measure, the baseline, and the number that fails; or "none (no speed risk)".

## Review rounds

None yet. After each review the manager adds the reviewer's lines here, word for word (`/my-workflow:build`, step 4c).

</local-ticket-template>

Avoid specific file paths or code snippets in the ticket body: they go stale fast. The Picture, Source and Files lines are the exception: they are pointers that the link check keeps honest. A second exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.
