# State

The one live state file: where the work is now, and the handoff for the next chat (rule F12).

Current step: 14 Look back

Plan changes since the last plan: 0

## Next

The rule book improvement plan of 18 Dec is merged (pull request 43), and its ten answers (D-0027) are built on branch `claude/build-ten-answers`, in one pull request that waits for the owner's merge. Then the owner tests the whole rule book. Proved only by a real build: the helper-start hook (answer 1), the build skill's start checks and the lines in `docs/tests/build-skill-pass-list.md`; by a new project: the first-main step in `docs/tests/setup-project-pass-list.md`.

## The last handoff (16 Dec 2026)

Moved here from `docs/HANDOFF.md` on 18 Dec 2026 (final plan, question 41), word for word except the start line. Handoff: fix the rule book so Claude follows the workflow step by step.

Rewritten in place (rule F12). Last update: 16 Dec 2026, after the merge.

**Start a new chat with:** "Read `docs/STATE.md` in my-workflow (on `main`) and continue."

### 1. Where things stand

- Rule book 1.1 is merged: the owner merged pull request 15 on 16 Dec 2026, 20:39 UTC. The plugin has no pinned version, so every install has it now.
- Built: the section "The steps in order" and rule P27 in `RULEBOOK.md`; the SessionStart hook `scripts/step-map.mjs` with its tests; the Steps line in `templates/CLAUDE-lines.md`; the test project `docs/tests/step-map-demo/` and `docs/tests/step-map-pass-list.md`.
- Windows fix (after the owner's PC test run 1 failed on 17 Dec IST): shared `isMain` and `lf` helpers in `scripts/lib.mjs`, used by every script; `.gitattributes` keeps LF line ends; a `windows` CI job runs every test on windows-latest.
- Checks at the merge: node tests 77 of 77 (Linux and Windows), attack test 195 of 195, rule book check PASS, guard replay 0 blocked, Prettier clean.

### 2. What was decided

- Answer 1 (owner, 16 Dec, "grill first"): the book's order holds. Talk the plan through, then the grill, then the read-back, then the spec (rules P05, P07). Version 3's spec-first cycle (9 Dec) is replaced.
- Answer 2 (owner, 15 Dec): a written explore rule now; a notes-only guard only if the test shows a code edit while exploring.
- Answer 3 (owner, 15 Dec): test in a small throwaway project against a written pass list, then merge as rule book version 1.1.
- The answers are copied in `docs/questions/rule-book-fix-answers.md`; the pages are `docs/questions/rule-book-fix-questions.html` and `docs/questions/step-map.html`.

### 3. What is open

- Claude did not see an export from the owner's PC test run 2 before the merge. If the owner runs it, check the export against `docs/tests/step-map-pass-list.md`, line by line, with quotes.
- Claude Code in this cloud container is not signed in, so `claude -p` cannot run the test here.

### 4. What comes next

1. If a run shows a failed pass-list line: find the root cause and fix it in a new pull request.
2. A notes-only explore guard only if a test shows a code edit while exploring (answer 2).
3. The rest of rule P23 (repo-state check, short core) is still not built.

### 5. What failed

- The first step map (15 Dec) had no project heading, goal or planning step and followed Matt's order. Lesson: before drawing a flow, read the Version 3 Workflow tab and the Management tab's "Planning rules", not only `RULEBOOK.md`.
- PC test run 1 (17 Dec IST): no step map on Windows. The "am I the main script" check compared a `file:///C:/` URL with a `C:\` path and never matched; Windows CRLF line ends also broke the parsers. Lesson: every hook and script must pass on a real Windows runner before the owner tests.
- Claude asked the owner a question whose answer it could not read: the question page keeps typed words only in the owner's browser. The page now says to press Copy.

### 6. What must not change

- ARIA: do not touch its repository, sessions or test log in this work.
- Rule I05 as merged in pull request 14.
- No merge into `main` without the owner's yes (rule F13).
