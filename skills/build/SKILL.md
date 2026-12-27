---
name: build
description: 'Build a feature from its tickets: the next ready tickets go to builders, an Opus reviewer checks every ticket, and the work ends as one reviewed pull request for the owner (rule P24 of the my-workflow rule book). Use at step 9 of the step map, after the tickets are saved; the owner starts it (rule K01).'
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
- **Builder:** the `my-workflow:builder` agent (Sonnet; for a ticket with an approved picture, Opus at high effort, step 4a). **Reviewer:** the `my-workflow:reviewer` agent (Opus, read-only). **Area manager:** the `my-workflow:area-manager` agent (Opus).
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

Stop only for rule A01's five items (money, logins and secrets, switching a part ON in the live app, possible data loss, dropping a feature or changing an approved picture) and for a one-way door (rule P08). A stop holds only that ticket and every ticket in its Blocked-by chain; keep building every other ready ticket. For an everyday doubt, follow the current decision, add a `Doubt:` line to "Decisions to review" in the decision home, and continue (rule F07). A doubt that goes against a rule, or that the rules and the spec cannot settle, waits for the owner (rule F07, D-0008): write it as `Doubt (waits for the owner):`, hold only that ticket, and keep building every other ready ticket. The spec cannot settle a doubt in two cases only: two of its lines pull apart, so that no way of building keeps both; or every way open to you would break one of its "must never happen" lines or one of its proof lines (the owner's "done" examples). Every other choice inside the spec is yours: decide it and log it. When a helper reports one of the two cases, it is your doubt to write: a helper never settles it. Before you call a detail open, search by meaning and open the sources the rules cite (rule F05). A small detail that no rule or answer names is your call: decide it and log it.

## Steps

### 1. Start checks

Run these from the project's root. Fix what fails before any builder starts.

1. `node <my-workflow>/scripts/check-tickets.mjs`: every `Picture:` and `Source:` exists, and every `Picture:` is listed in `docs/design/approved-pictures.txt`, so that the picture guard protects it (rules P04, G06). If a ticket has a picture and the project has no `docs/design/approved-pictures.txt`, copy the optional starter `<my-workflow>/templates/project/docs/design/approved-pictures.txt`, add the approved pictures, add its map line to `CLAUDE.md`, and log a `Doubt:` line.
2. `.claude/stop-check.json` names the project's test command (`"test"`), so the Stop hook can hold a builder once when the tests are not green (rules P13, P17). If the file is missing, copy the optional starter `<my-workflow>/templates/project/.claude/stop-check.json`, set the project's test command and the folders that send data to the server (`"watched"`), add its map line to `CLAUDE.md`, and log a `Doubt:` line. Then run the test command once: it must start. A project with no test yet reports zero tests, and that is fine. The starter's `node --test` fits only tests that Node runs itself; a project with its own test tool names that tool's command (for example `npx vitest run`), because `node --test` cannot run those tests: it misses some of them and stays green, and it fails on the others.
3. `.github/workflows/guard-replay.yml` exists, so every pull request replays the guards (rule G10): it catches a test weakened by a command the live guards cannot read. If the file is missing, copy the optional starter `<my-workflow>/templates/project/.github/workflows/guard-replay.yml`, add its map line to `CLAUDE.md`, log a `Doubt:` line, and tell the owner in the final report: after this pull request is merged and the check has run green once, make "replay / replay" a required check of the "Lock main" ruleset (D-0027). Say this only where GitHub offers rulesets for the repository: `node <my-workflow>/scripts/setup-project.mjs --lock` prints what is true about GitHub's lock on main today (a private repository on a free plan has no rulesets). Before each push of the integration branch, once its pull request is open, run the replay yourself from the project's root (`node <my-workflow>/scripts/replay-guards.mjs origin/main build/<feature-slug>`) and push only when it is green, so that GitHub does not mail the owner a failed run. The replay reads the `guard-change-approved:` line only from the newest commit, so when the pull request changes an approved picture on the owner's yes, the newest commit of every push carries that line.
4. A workflow in `.github/workflows/` runs the project's test command on every pull request, so that step 5 can have its green run on GitHub Actions (rule P13). If the project has none, copy the optional starter `<my-workflow>/templates/project/.github/workflows/tests.yml` (it reads the command from `.claude/stop-check.json`), add its map line to `CLAUDE.md`, and log a `Doubt:` line.
5. The git state is clean and `main` is current (rule P23).
6. Read the spec (`Source:`) and the tickets. Note each ticket's `Picture:`: a ticket with a picture changes a screen.

### 2. Plan the team

Answer pstack's four questions on the ticket graph, one line each:

1. What must finish first?
2. What can run side by side? Tickets with different files run together; tickets with a shared file run one after the other (rule P03).
3. What is shared (a file, a table, a setting)?
4. What is the smallest safe split? A small job may answer "one builder, no split".

Then write one line per ticket: `PM`, `builder` or `area <name>`. Do a piece yourself when it is smaller than a ticket or tangled across many parts (rule M01). Give a planned ticket to a builder. Hand a whole area to an area manager only for a big job: every handoff can lose a detail (rule P24). These are advice, not fixed counts. Put the plan in the live state file (rule F11), with `Current step: 9 Build`.

### 3. The integration branch

Create `build/<feature-slug>` from the branch that holds this feature's ticket files (`main` once the planning work is merged there) and push it. A ticket branch made from a branch without the ticket files cannot find its ticket. If `build/<feature-slug>` is already there from an earlier build that the owner merged, name the new one `build/<feature-slug>-2` (the next free number); never reuse or move the old branch. Open a draft pull request after the first ticket is merged into it (a branch with no commits ahead of main cannot open one).

### 4. The frontier loop

Repeat until every ticket is resolved or held by a stop.

**4a. Hand out.** For each ready ticket that the plan gives to a builder:

- Write the exact files it may change on its `Files:` line (its limit, rule P03) and set `Status: claimed`. Run the link check again.
- Make its worktree yourself, from the integration branch: `git worktree add -b ticket/<feature-slug>-<NN> <path> build/<feature-slug>`. Do not use `isolation: worktree` for this: Claude Code starts such a copy from the default branch, not from the integration branch. Never move a branch with `git reset --hard`: the rule guard blocks it.
- When the ticket's `Picture:` line names an approved picture, start the builder with `model: "opus"` and `effort: "high"` (rule M01). Give every other ticket to the builder as it is (Sonnet at medium effort). When the agent tool has no `effort` field, set the model only and say so in the final report.
- Start `my-workflow:builder` with pointers, not copies: the worktree path, the ticket file (with its "Review rounds" section, when it has one), the `Source:` and the project's known-mistakes list (the "Known mistakes" section of the project's quality list named in `CLAUDE.md`, when it has one). The builder commits on its ticket branch and pushes only that branch. Run builders in the background where they can run side by side.

**4b. The builder's report.** The builder reports the proof boxes, the test output and anything unclear. The Stop hook already holds a builder once when its tests are not green or its report does not quote the output. Whoever ran a proof fills its box in the ticket's Proof section: the builder ticks the boxes it ran, with the quoted output. A box the builder could not do in its session stays unticked with "not done here: <why>" (for example a Live box in a session with no browser tool). Do that box yourself, or give it to a helper that has the tool, before the review. When only the owner can do it (the owner's account, device or eye), the ticket goes to the review with that box open and, after the pass, gets `Status: resolved (owner's proof open: <box>)`; when the owner's result comes, fill the box and take the words in brackets off. When a tool could do it and this run has none, the ticket is not proved: do not merge it, and hold it like a stop (only this ticket and every ticket in its Blocked-by chain). Either way, keep building the other ready tickets, and list it first in the hand-over under what waits for the owner, with the steps the owner can try or the tool that is missing.

**4c. Review, on every ticket** (rules P15, P12, P21). Start `my-workflow:reviewer` with the ticket file, its branch, the fixed point (the integration branch tip it started from), `Source:` and `Picture:`, and tell it to read first the "Review rounds" sections of this ticket and of the feature's resolved tickets. The reviewer never wrote the change (rule M01). It reports `pass` or `fail` with numbered lines. After every review, add the reviewer's numbered lines, word for word, to the ticket file under `## Review rounds` (one `### Round <n>: pass` or `fail` heading per review) and commit it on the ticket branch: each reviewer starts fresh, and this file is the only memory that reaches the next one.

**4d. Pass.** If the reviewer approved tests, commit `.claude/reviewed-tests.json` on the ticket branch first, so that the approval travels with the tests and the worktree can be removed without `--force`. Then merge the ticket branch into the integration branch (`git merge --no-ff`), run the project's tests on the result, push, set the ticket's `Status: resolved` and remove its worktree (step 6). Start every ticket that just became ready.

**4e. Repeated mistakes.** When the reviewer marks a finding as `repeat` (the same mechanical mistake as on an earlier ticket), add one line for it to the "Known mistakes" section of the project's quality list, and log it. Each such line is meant to become a check (rule N01); propose the check to the owner in the final report (rule P25). Delete the line when its check is built.

**4f. Fail.** Send the reviewer's lines back to the same builder, in the same worktree. When every fail line names one gap with its exact fix (for example one missing test), the builder makes only those fixes, and the next reviewer checks only the new commits: against those lines, and against steps 2 to 5 of its brief (the files, the tests, the proof boxes, the look). Only its step 1, the full review against the spec and the standards, is not run again; a new finding of that kind is a note for the hand-over unless it breaks the spec. A reviewer's line `not proved: <box>` is yours to see to (step 4b), not the builder's. If that builder has ended and cannot take a message, start a new builder in the same worktree with the ticket, the reviewer's lines and the earlier builder's report; it counts as the next try of the same builder. The escalation ladder is rule M02: Sonnet tries the same thing 3 times, then Opus at medium effort 2 times, then Opus at high effort 1 time, then the owner, last. A ticket that Opus built from the start gets 3 tries at high effort, then the owner. A try counts only if it differs from the one before, and no new try starts without new evidence. Before each new try, run the link check again (step 1): after three failed reviews in a row it fails until you write down the one idea that all the tries share, test it (`principle-attack-the-premise`), and add `Rethink: <what was wrong with the idea, and what changes now>` under the ticket's last round.

**4g. A merge clash.** Two tickets that touched the same file were run side by side by mistake. Merge the integration branch into the ticket branch (never rebase a shared branch), let the builder fix the clash, and review again.

### 5. The whole branch

When every ticket is resolved:

- The full test set runs on GitHub Actions on the exact version; nothing goes forward without a green run (rule P13).
- Someone who did not write the code checks the real app, and the proof is quoted from real output (rule P13). Use the project's verification skill when it has one.
- `/thermos` is not run here: it runs once at release (rules P15, P16). When the owner's merge is itself the release (the product has nothing to switch on after the merge, for example a page opened from a file), the release is this pull request: run `/my-workflow:thermos` on this branch before the hand-over, and sort its findings by rule P16, so that the deep review comes before the merge. The other parts of step 12 of the step map come before the merge too: the private preview that the owner tries on their own phone (when others will see the site or app), the backup, and the written way to undo the release; right after the merge, check the live site. Write each must-fix yourself as a ticket file in this feature's folder (the form of `/my-workflow:to-tickets`, with the two bug lines "Where it first goes wrong:" and "Other places with the same fault:") and run step 4 on it; the owner types nothing for this. Say in the hand-over which of the two it was, and show the sort.

### 6. Safe clean-up

Remove each finished worktree with `git worktree remove <path>`, without `--force`. If it refuses, the worktree has unsaved work: report it, do not force. Keep every branch; the history stays. This replaces Matt's "clean up all worktrees" step (rule P24).

### 7. Hand over to the owner

Rewrite the pull request body (use `/my-workflow:pr`): what the feature does, one line per ticket with its proof (under Evidence in the pull request layout), the reviewer's notes, the doubts, and **one screenshot per screen ticket** (a ticket with a `Picture:`), next to its approved picture; save each screenshot in the feature's ticket folder (`.scratch/<feature-slug>/proof/`). Order the doubts for the owner: first each `Doubt (waits for the owner):`, then the `Doubt:` lines that change what the user sees or reads, each in plain words with what Claude chose, then the rest in one list. In the same pull request: add the dated changelog entry, write the README's "How to run it" when the feature gives something to run, and set the live state file to what is true after the merge (rule P27): the step that comes next, and under "Next" first the line "True once this pull request is merged.", then what comes next (the fold of step 8 first), with the finished build plan taken out. Then run the link check once more (`node <my-workflow>/scripts/check-tickets.mjs`): it fails while every ticket is resolved and the state file still names step 8 or 9. The owner looks at screen changes once, here, and approves the result by merging (rules P03, P07, A01). Run the merge checks first (rule A08). Mark the pull request ready for review. Do not merge: the owner merges (rule F13).

Then send the owner one short report: the pull request link, what is in it, what waits for them, shown apart and first (the stops of rule A01, each `Doubt (waits for the owner):` and each ticket that is held, or resolved with the owner's proof open, because a proof box could not be done, if any), and how they can help.

### 8. After the merge: fold the box

This is the last step. After the owner merges, you, the main chat (the product manager), fold the Change in progress box into the feature's page and add a dated line to the page's history (rule P06; the fold steps of `/my-workflow:to-spec`), in a small follow-up pull request. Until the fold is done, the feature is not finished. A build of bug tickets only has no box to fold: add the dated line to the page's history, and nothing else.

## Area managers

For a big job, hand a whole area (a group of tickets) to `my-workflow:area-manager` with a clear job card: the ticket numbers, the integration branch and the plan lines for that area. It runs steps 4 to 6 for its tickets and sends you one short report. Claude Code lets a subagent start its own subagents up to three layers below the main chat by default (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). Area manager (1), reviewer (2) and the two review readers of `mp-code-review` (3) use all three, so an area manager does not split further, and the limit must not be set below 3.
