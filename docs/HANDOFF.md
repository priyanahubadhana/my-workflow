# Handoff: fix the rule book so Claude follows the workflow step by step

Rewritten in place (rule F12). Last update: 16 Dec 2026.

**Start a new chat with:** "Read `docs/HANDOFF.md` in my-workflow (branch `claude/project-thread-fgyqzf`) and continue."

## 1. Where things stand

- Rule book 1.1 is built on branch `claude/project-thread-fgyqzf`, in one pull request that waits for the test and the owner's merge.
- Built: the section "The steps in order" and rule P27 in `RULEBOOK.md`; the SessionStart hook `scripts/step-map.mjs` with its tests; the Steps line in `templates/CLAUDE-lines.md`; the test project `docs/tests/step-map-demo/` and `docs/tests/step-map-pass-list.md`.
- Checks: node tests 36 of 36, attack test 195 of 195, rule book check PASS, guard replay 0 blocked, Prettier clean.

## 2. What was decided

- Answer 1 (owner, 16 Dec, "grill first"): the book's order holds. Talk the plan through, then the grill, then the read-back, then the spec (rules P05, P07). Version 3's spec-first cycle (9 Dec) is replaced.
- Answer 2 (owner, 15 Dec): a written explore rule now; a notes-only guard only if the test shows a code edit while exploring.
- Answer 3 (owner, 15 Dec): test in a small throwaway project against a written pass list, then merge as rule book version 1.1.
- The answers are copied in `docs/questions/rule-book-fix-answers.md`; the pages are `docs/questions/rule-book-fix-questions.html` and `docs/questions/step-map.html`.

## 3. What is open

- The test: the owner runs the fresh chat in `docs/tests/step-map-demo/` (steps in the pass list) and sends the `/export` file. Claude checks it against the pass list.
- Claude Code in this cloud container is not signed in, so `claude -p` cannot run the test here.

## 4. What comes next

1. Check the owner's export against `docs/tests/step-map-pass-list.md`, line by line, with quotes.
2. If a line fails: find the root cause, fix it on this branch, and ask for one more run.
3. When all lines pass: the owner merges; the CHANGELOG heading loses "(draft …)".

## 5. What failed

- The first step map (15 Dec) had no project heading, goal or planning step and followed Matt's order. Lesson: before drawing a flow, read the Version 3 Workflow tab and the Management tab's "Planning rules", not only `RULEBOOK.md`.
- Claude asked the owner a question whose answer it could not read: the question page keeps typed words only in the owner's browser. The page now says to press Copy.

## 6. What must not change

- ARIA: do not touch its repository, sessions or test log in this work.
- Rule I05 as merged in pull request 14.
- No merge into `main` without the owner's yes (rule F13).
