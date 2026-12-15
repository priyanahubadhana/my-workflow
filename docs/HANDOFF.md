# Handoff: fix the rule book so Claude follows the workflow step by step

Rewritten in place (rule F12). Last update: 15 Dec 2026, late evening.

**Start a new chat with:** "Read `docs/HANDOFF.md` in my-workflow and continue. Plan first; build nothing until I say yes."

## 1. Where things stand

- my-workflow `main` is clean. Pull request 14 (rule I05) is merged.
- Nothing in `RULEBOOK.md` is marked open.
- The workflow problem below has only been discussed. Nothing is built.
- The owner's three questions (step order, explore guard, test then version 1.1) are on `docs/questions/rule-book-fix-questions.html`, branch `claude/project-thread-fgyqzf` (artifact: https://claude.ai/artifact/CdEtgBixScJpNjk8Fzb3hE). Waiting for the owner's answers.

## 2. What was decided

- Rule I05: both `/tdd` and `/my-workflow:tdd` work for the owner. Claude writes the long name in new text. Existing short names stay. (Owner's live test and yes, 15 Dec; pull request 14.)
- Next work: fix the rule book first (owner, 15 Dec). Leave ARIA alone; it is not part of this work.
- Plan first. Build only after the owner's yes.

## 3. What is open

**The problem (owner, 15 Dec, by voice, from ARIA planning):**

- Claude did not follow the workflow step by step. It started without the explore step; the owner had to say "now we are exploring".
- After explore it went straight to the spec. It did not know the grill session (`/my-workflow:grill-with-docs`) existed, so it asked questions in plain chat.
- The rule book was loaded, but it is not organised so that Claude can follow it part by part.
- Explore has no mode that fits: Plan mode blocks all edits, so notes cannot be written; normal mode allows any edit.

**Facts checked in the repository:**

- `RULEBOOK.md` is about 22,700 words; `PRINCIPLES.md` about 900.
- Section S4 (planning) has no step before the questions. ARIA test log line 25 records the owner's order: explore, then outside research, then the grill questions.
- Rule F11 asks for one live state file, but it has no "current phase" field.
- Rule P23 (a start-of-work hook that loads a short core of the book into each new chat) is not built yet. So a new chat gets no map of the workflow by itself.

**The owner's idea (the book has almost everything; the map is what is missing):**

1. A short map that Claude sees first: the phases in order (explore, grill, spec, plan, build) and what comes next.
2. A current-phase file that says where we are, for example "explore".
3. Claude opens only that phase's instructions and reads them in depth. No context dump.
4. When a phase is done, the file moves to the next phase, and Claude opens only that phase's instructions.

**Questions to settle in the plan:**

- Where does the map live: the top of `RULEBOOK.md`, each project's `CLAUDE.md` (via `templates/CLAUDE-lines.md`), or loaded by the P23 hook?
- One file per phase, or a current-phase file that points to the right section of the book?
- Which mode does explore run in (for example normal mode with a hook that allows only notes)?
- How is the fix tested before the book changes? (The book is frozen as version 1.)

## 4. What comes next

1. Read `RULEBOOK.md` sections S4 and S5 (rules F11, P23, K01, A02, P07) and `templates/CLAUDE-lines.md`.
2. Search the decision home before each question ("Already decided?").
3. Write the plan, with Claude's pick and the case against it for each question above.
4. Ask the owner the open questions. Build only after the owner's yes, in one pull request.

## 5. What failed

- Claude passed on ARIA test log line 18 ("I05 settled by test") as fact. Its source was only a look at a skill list; nobody had typed `/tdd`. Lesson: check where a claim comes from before passing it on.
- Claude proposed a large redesign before reading the book. The owner corrected it: the book already has most pieces; only the map is missing. Lesson: read what exists first; prefer the smallest change.

## 6. What must not change

- ARIA: do not touch its repository, sessions or test log in this work.
- Rule I05 as merged in pull request 14.
- No merge into `main` without the owner's yes (rule F13).
