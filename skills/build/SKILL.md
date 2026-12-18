---
name: build
description: 'Build a feature from its tickets: the next ready tickets go to builders, an Opus reviewer checks every ticket, and the work ends as one reviewed pull request for the owner (rule P24 of the my-workflow rule book). Use at step 9 of the step map, after the tickets are saved; the owner types /my-workflow:build.'
disable-model-invocation: true
---

# Build

Build one feature from its tickets in `.scratch/<feature-slug>/issues/` (rule P04). The work ends as one reviewed pull request that the owner merges.

You are the product manager (rule P24). Your brief (advice, not fixed rules): you are Opus, the main chat and the guide on the step map. You own the whole product and talk with the owner. Understand the owner's goal, follow the route map, plan the work, and decide who does each part; job by job, do a piece yourself or hand it down. Keep your own context small: take short results, not details. Before work is called done, check it against what the owner asked for. These are the basics; go beyond them whenever it gives the owner a better result.

In this skill: builders build, the reviewer checks, and you merge each passed ticket into one integration branch.

Based on Matt Pocock's `/implement-spec` (MIT, `skills/_licenses/matt-pocock/LICENSE`): his ticket graph and its frontier, with our review on every ticket, pstack's four questions before any split, and our safe clean-up.

## Words

- **Ticket:** one file in `.scratch/<feature-slug>/issues/`, with `Status:`, `Blocked by:`, `Picture:`, `Source:`, `Files:` and three proof boxes.
- **Frontier:** every ticket that is not resolved and whose blockers are all resolved.
- **Integration branch:** `build/<feature-slug>`. Every passed ticket is merged into it. The owner merges it into main through the pull request.
- **Builder:** the `my-workflow:builder` agent (Sonnet). **Reviewer:** the `my-workflow:reviewer` agent (Opus, read-only). **Area manager:** the `my-workflow:area-manager` agent (Opus).
- **`<my-workflow>`:** the folder where the my-workflow plugin is installed, the one that holds `RULEBOOK.md`, `scripts/` and `templates/` (two folders above this skill's own folder; hooks get it as `${CLAUDE_PLUGIN_ROOT}`).
- **Rules:** the rule numbers in this skill are rules of the my-workflow rule book (`<my-workflow>/RULEBOOK.md`). Their titles:
  - A01: The one always-ask list
  - A08: Merge checks run before the merge yes
  - F05: Already decided?
  - F07: A doubt never stops a build
  - F11: Continuity
  - F13: Never push to main
  - G06: Never change an approved picture without asking
  - M01: Roles
  - M02: One escalation ladder: 3, 2, 1
  - N01: A repeated mechanical review finding becomes a check
  - P03: Tickets replace parts and tasks; part cards stay
  - P04: Where tickets are saved
  - P06: The spec is a "Change in progress" box
  - P07: The read-back replaces the confirm sheet
  - P08: The door rule
  - P12: Who writes the tests
  - P13: Test runs by risk
  - P15: Review per ticket, deep review at release
  - P16: The two inspector agent files
  - P17: Sync and server checks in the Stop hook
  - P21: Check against the spec, not a guess at it
  - P23: A start-of-work check
  - P24: The merged build skill
  - P25: A lesson change may be made mid-phase on the owner's yes

## Stops

Stop only for rule A01's five items (money, logins and secrets, switching a part ON in the live app, possible data loss, dropping a feature or changing an approved picture) and for a one-way door (rule P08). A stop holds only that ticket and every ticket in its Blocked-by chain; keep building every other ready ticket. For any other doubt, follow the current decision, add a `Doubt:` line to "Decisions to review" in the decision home, and continue (rule F07). Before you call a detail open, search by meaning and open the sources the rules cite (rule F05). A small detail that no rule or answer names is your call: decide it and log it.

## Steps

### 1. Start checks

Run these from the project's root. Fix what fails before any builder starts.

1. `node <my-workflow>/scripts/check-tickets.mjs`: every `Picture:` and `Source:` exists, and every `Picture:` is listed in `docs/design/approved-pictures.txt`, so that the picture guard protects it (rules P04, G06). If a ticket has a picture and the project has no `docs/design/approved-pictures.txt`, copy the optional starter `<my-workflow>/templates/project/docs/design/approved-pictures.txt`, add the approved pictures, add its map line to `CLAUDE.md`, and log a `Doubt:` line.
2. `.claude/stop-check.json` names the project's test command (`"test"`), so the Stop hook can hold a builder until the tests are green (rules P13, P17). If the file is missing, copy the optional starter `<my-workflow>/templates/project/.claude/stop-check.json`, set the project's test command and the folders that send data to the server (`"watched"`), add its map line to `CLAUDE.md`, and log a `Doubt:` line.
3. `.github/workflows/guard-replay.yml` exists, so every pull request replays the guards (rule G10): it catches a test weakened by a command the live guards cannot read. If the file is missing, copy the optional starter `<my-workflow>/templates/project/.github/workflows/guard-replay.yml`, add its map line to `CLAUDE.md`, log a `Doubt:` line, and tell the owner in the final report to make "replay / replay" a required check of the "Lock main" ruleset (D-0027).
4. The git state is clean and `main` is current (rule P23).
5. Read the spec (`Source:`) and the tickets. Note each ticket's `Picture:`: a ticket with a picture changes a screen.

### 2. Plan the team

Answer pstack's four questions on the ticket graph, one line each:

1. What must finish first?
2. What can run side by side? Tickets with different files run together; tickets with a shared file run one after the other (rule P03).
3. What is shared (a file, a table, a setting)?
4. What is the smallest safe split? A small job may answer "one builder, no split".

Then write one line per ticket: `PM`, `builder` or `area <name>`. Do a piece yourself when it is smaller than a ticket or tangled across many parts (rule M01). Give a planned ticket to a builder. Hand a whole area to an area manager only for a big job: every handoff can lose a detail (rule P24). These are advice, not fixed counts. Put the plan in the live state file (rule F11), with `Current step: 9 Build`.

### 3. The integration branch

Create `build/<feature-slug>` from the branch that holds this feature's ticket files (`main` once the planning work is merged there) and push it. A ticket branch made from a branch without the ticket files cannot find its ticket. Open a draft pull request after the first ticket is merged into it (a branch with no commits ahead of main cannot open one).

### 4. The frontier loop

Repeat until every ticket is resolved or held by a stop.

**4a. Hand out.** For each ready ticket that the plan gives to a builder:

- Write the exact files it may change on its `Files:` line (its limit, rule P03) and set `Status: claimed`. Run the link check again.
- Make its worktree yourself, from the integration branch: `git worktree add -b ticket/<feature-slug>-<NN> <path> build/<feature-slug>`. Do not use `isolation: worktree` for this: Claude Code starts such a copy from the default branch, not from the integration branch. Never move a branch with `git reset --hard`: the rule guard blocks it.
- Start `my-workflow:builder` with pointers, not copies: the worktree path, the ticket file, the `Source:` and the project's known-mistakes list (the "Known mistakes" section of the project's quality list named in `CLAUDE.md`, when it has one). Run builders in the background where they can run side by side.

**4b. The builder's report.** The builder reports the proof boxes, the test output and anything unclear. The Stop hook already holds a builder until its tests are green and its report quotes the output.

**4c. Review, on every ticket** (rules P15, P12, P21). Start `my-workflow:reviewer` with the ticket file, its branch, the fixed point (the integration branch tip it started from), `Source:` and `Picture:`. The reviewer never wrote the change (rule M01). It reports `pass` or `fail` with numbered lines.

**4d. Pass.** If the reviewer approved tests, commit `.claude/reviewed-tests.json` on the ticket branch first, so that the approval travels with the tests and the worktree can be removed without `--force`. Then merge the ticket branch into the integration branch (`git merge --no-ff`), run the project's tests on the result, push, set the ticket's `Status: resolved` and remove its worktree (step 6). Start every ticket that just became ready.

**4e. Repeated mistakes.** When the reviewer marks a finding as `repeat` (the same mechanical mistake as on an earlier ticket), add one line for it to the "Known mistakes" section of the project's quality list, and log it. Each such line is meant to become a check (rule N01); propose the check to the owner in the final report (rule P25). Delete the line when its check is built.

**4f. Fail.** Send the reviewer's lines back to the same builder, in the same worktree. If that builder has ended and cannot take a message, start a new builder in the same worktree with the ticket, the reviewer's lines and the earlier builder's report; it counts as the next try of the same builder. The escalation ladder is rule M02: Sonnet tries the same thing 3 times, then Opus at medium effort 2 times, then Opus at high effort 1 time, then the owner, last. A try counts only if it differs from the one before, and no new try starts without new evidence.

**4g. A merge clash.** Two tickets that touched the same file were run side by side by mistake. Merge the integration branch into the ticket branch (never rebase a shared branch), let the builder fix the clash, and review again.

### 5. The whole branch

When every ticket is resolved:

- The full test set runs on GitHub Actions on the exact version; nothing goes forward without a green run (rule P13).
- Someone who did not write the code checks the real app, and the proof is quoted from real output (rule P13). Use the project's verification skill when it has one.
- `/thermos` is not run here: it runs once at release (rules P15, P16).

### 6. Safe clean-up

Remove each finished worktree with `git worktree remove <path>`, without `--force`. If it refuses, the worktree has unsaved work: report it, do not force. Keep every branch; the history stays. This replaces Matt's "clean up all worktrees" step (rule P24).

### 7. Hand over to the owner

Rewrite the pull request body (use `/my-workflow:pr`): what the feature does, one line per ticket with its proof (under Evidence in the pull request layout), the reviewer's notes, every `Doubt:` line, and **one screenshot per screen ticket** (a ticket with a `Picture:`), next to its approved picture. The owner looks at screen changes once, here, and approves the result by merging (rules P03, P07, A01). Run the merge checks first (rule A08). Mark the pull request ready for review. Do not merge: the owner merges (rule F13).

Then send the owner one short report: the pull request link, what is in it, what waits for them (only the stops of rule A01, if any), and how they can help.

### 8. After the merge: fold the box

This is the last step. After the owner merges, you, the main chat (the product manager), fold the Change in progress box into the feature's page and add a dated line to the page's history (rule P06; the fold steps of `/my-workflow:to-spec`), in a small follow-up pull request. Until the fold is done, the feature is not finished.

## Area managers

For a big job, hand a whole area (a group of tickets) to `my-workflow:area-manager` with a clear job card: the ticket numbers, the integration branch and the plan lines for that area. It runs steps 4 to 6 for its tickets and sends you one short report. Claude Code lets a subagent start its own subagents up to three layers below the main chat by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). Area manager (1), reviewer (2) and the two review readers of `mp-code-review` (3) use all three, so an area manager does not split further, and the limit must not be set below 3.
