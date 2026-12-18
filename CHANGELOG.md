# Changelog

## The rule book catch-up, 18 Dec 2026

- What: the rule book says what is true today. The opening names every new project; "from the merge of this rule book" (49 lines) reads "now (since 14 Dec)"; the dead words "analyze check" are gone (rules P03, P06, P08, F18, F19), and the old-project pieces of section S12 and their "Work in progress" lines are marked parked. Answer 9 is in rules A01 and F07, `PRINCIPLES.md` and the decision-check reminder (words only; the reminder is not cut). Reason lines for every behaviour rule (the licence notes need none). Rules A05 (the size gate) and K03 (the video editor's hand lines) leave the live rules: one row each stays in "What we dropped and why", the inventory marks them dropped, and their old text is in the archive. Reworded to what is built: G06 (the picture guard watches only the edit tools), G07 (the safety lock's `enabledPlugins` line is protected only by the owner's review), G14, I08, P13 (the Stop hook), P16, F02, F21 (the card at a look back the owner starts), F12 (the handoff is `docs/STATE.md`); shorter P03, P05, P21, N10, F04 (the skill method moved to `writing-for-agents`), F14, F17; P15 defines a risky ticket; F20's count lives in the state file; P17 says when its first check applies. The still-true answers of `docs/questions/rule-book-fix-answers.md` are D-0001 to D-0023 in `docs/DECISIONS.md` (open Doubt lines in "Decisions to review"); the whole old file is in the new closed archive `docs/ARCHIVE.md`, with its map line in `CLAUDE.md`, and citations name the D- entry with the old answer number. `CLAUDE.md` names the decision home. `docs/STATE.md`: current step 14, the plan-change count and the old handoff; `docs/HANDOFF.md` is a pointer. Skills: local lines in `triage`, `to-tickets`, `correct`, `tdd`; the build skill carries the product manager's brief, copies the optional starters and folds the spec box after the merge. Optional starters in `templates/project/`: `docs/design/approved-pictures.txt`, `.claude/stop-check.json`, `.github/workflows/guard-replay.yml`. The rule-book check also fails a behaviour rule with no Reason line, the phrase "from the merge of this rule book", "analyze check", a named `scripts/*.mjs` that does not exist, and a dropped item that is still a rule (6 new tests). README: the helper agents exist; the inventory counts 93 skills (Matt 38).
- Why: owner's go of 18 Dec 2026 for the final plan, pull request 3 (questions 3, 13 to 63; 39 and 62: no change).
- Files: `RULEBOOK.md`, `PRINCIPLES.md`, `CLAUDE.md`, `README.md`, `docs/DECISIONS.md`, `docs/ARCHIVE.md` (new), `docs/questions/rule-book-fix-answers.md`, `docs/STATE.md`, `docs/HANDOFF.md`, `docs/RULEBOOK-INVENTORY.md`, `scripts/check-rulebook.mjs`, `scripts/check-rulebook.test.mjs`, `scripts/decision-check.mjs`, `scripts/step-map.test.mjs` (a comment), `skills/build/SKILL.md`, `skills/triage/SKILL.md`, `skills/to-tickets/SKILL.md`, `skills/correct/SKILL.md`, `skills/tdd/SKILL.md`, `skills/writing-for-agents/SKILL.md`, `skills/setup-project/SKILL.md`, `templates/CLAUDE-lines.md`, `templates/project/docs/STATE.md`, the three optional starters.

## The start note fits what a chat keeps (fix A), 18 Dec 2026

- What: the start-of-chat note (`scripts/step-map.mjs`) prints each rule in short form (its ID, title and the first sentence of its rule line) instead of the full text, so every step's note is about 5,000 to 6,200 characters (Build was 18,474; Claude Code keeps 10,000). A test fails if any step passes 9,500. The note names the full rule book and the principles file by path, gives the rules for every step in short form with the status line's "Time left: not known yet", and says to read the new step's rules when the step changes. After a compact the "open your first reply with" line is left out. The work-skills menu of rule K01 is made by `scripts/skills-menu.mjs` from the skill folders (same place, same text; a test fails when it is out of date), and K01 gets a Reason line. Rule P27 says to read the new step's rules when the step changes. `templates/CLAUDE-lines.md` gets a map line for the principles file; two old app examples in `PRINCIPLES.md` are reworded (the real iPad, the hourly check-in).
- Why: owner's go of 18 Dec 2026 for the final plan, pull request 2 (questions 6 to 12; fix A of the 17 Dec look back).
- Files: `scripts/step-map.mjs`, `scripts/step-map.test.mjs`, `scripts/skills-menu.mjs`, `scripts/skills-menu.test.mjs`, `RULEBOOK.md` (P27, K01), `PRINCIPLES.md`, `templates/CLAUDE-lines.md`.

## The guard stops blocking safe commands (fix E), 18 Dec 2026

- What: the rule guard now lets a branch switch pass even when a file of the same name exists (it asks git whether the word is a branch, in the folder where the command runs). Redirections such as `2>/dev/null` and `2>&1` are not arguments. Here-document text and quoted prose are not commands, unless a shell reads the here-document. `echo` and `printf` text never counts as a read of the archive. Every block message names the safe way. The reviewed-tests guard (rule G12) lets reads of its own files pass and blocks only writes and runs of the approve tool, and it takes the project folder from the file's own place, so a ticket's worktree uses its own register (question 4). The picture check of the ticket links uses the guard's glob matcher from `lib.mjs` instead of a copy (question 2). The safety lock starter allows `node` and no longer carries the owner's connectors; they are examples in `templates/project-settings-examples.md` (question 5).
- Why: owner's go of 18 Dec 2026 for the final plan, pull request 1 (questions 1, 2, 4 and 5; fix E of the 17 Dec look back). Question 3's rule wording is in pull request 3; widening the picture guard is a later job.
- Files: `scripts/lib.mjs`, `scripts/guard-rules.mjs`, `scripts/guard-tests.mjs`, the reviewed-tests guard and its test, `scripts/check-tickets.mjs`, `scripts/lib.test.mjs`, `scripts/sandbox/attack-hooks.mjs` (17 new cases: 237 in all), `templates/project-settings.json`, `templates/project-settings-examples.md`.

## Rule A02 built: picture-first question cards in /to-questionnaire, 17 Dec 2026

- What: `/my-workflow:to-questionnaire` gets the owner's card page: the HTML template `skills/to-questionnaire/card-page.html` (the approved sample card's look), the owner's two answers to the setup questions shown as ticked recommended answers, a purpose line and an "Already decided" line on each card, and a "decided before" card for a question asked again because of a real problem. The check before a page is shown is built: `scripts/check-question-page.mjs`. Matt's Markdown form stays for other people. The grill skills are unchanged.
- Why: owner, 17 Dec 2026, by voice, go for this job (answer 36); the open Doubt under answer 26.
- Files: `skills/to-questionnaire/SKILL.md`, `skills/to-questionnaire/card-page.html`, `skills/to-questionnaire/evals/evals.json`, `scripts/check-question-page.mjs`, `scripts/check-question-page.test.mjs`, `docs/tests/question-page-sample/` (sample page and picture), `RULEBOOK.md` (A02 In force line, "Work in progress"), `docs/questions/rule-book-fix-answers.md` (answer 36).

## Rule P24 built: the build skill, 17 Dec 2026

- What: `/my-workflow:build` (`skills/build/SKILL.md`) builds a feature from its tickets: start checks, pstack's four questions, an integration branch, the frontier loop (a builder per ticket in a worktree made from the integration branch, the reviewer on every ticket, merge, `Status: resolved`), the whole-branch check, the safe clean-up and one pull request with one screenshot per screen ticket. New `agents/reviewer.md` (Opus, read-only: spec and standards axes with the scope question, files limit, every test, proof boxes, the look against the picture, `repeat` marks). `agents/builder.md` and `agents/area-manager.md` updated. `scripts/check-tickets.mjs` also checks that each ticket picture is on `docs/design/approved-pictures.txt` (6 new tests, Windows paths included). `/implement` and `/implement-spec` removed; pointers in `ask-matt` and `chief-of-staff` updated.
- Why: owner, 17 Dec 2026, by voice: "Yes. Go, yes to all." (answer 35); rule P24, with the corrected design choices A to D.
- Files: `skills/build/SKILL.md`, `agents/reviewer.md`, `agents/builder.md`, `agents/area-manager.md`, `scripts/check-tickets.mjs`, `scripts/check-tickets.test.mjs`, `skills/ask-matt/SKILL.md`, `skills/chief-of-staff/SKILL.md`, removed `skills/implement/` and `skills/implement-spec/`, `templates/CLAUDE-lines.md`, `RULEBOOK.md` (step 9, P04, P17, P24, K01, the K01 pointer in the video-editor rule), `docs/RULEBOOK-INVENTORY.md` (K01, P24), `README.md`, `docs/tests/build-skill-pass-list.md`, answer 35 with 9 Doubt lines.

## Rule K01: no lock mechanism for the other work skills, 17 Dec 2026

- What: K01's open item is closed. The mechanism is "none: the written menu rule": Claude suggests a work skill from the step map or the menu and runs it after the owner's yes. The 19 menu skills that kept the upstream lock flag are named; the owner types those. Its "Work in progress" line is removed.
- Why: owner, 17 Dec 2026, by voice: "We don't need to lock it." (answer 34).
- Files: `RULEBOOK.md` (K01 text and In force line, "Work in progress"), `docs/questions/rule-book-fix-answers.md` (answer 34).

## Rule P29 on the plugin itself: my-workflow's own default files, 17 Dec 2026

- What: `/setup-project` run on this repository. Created `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json` (the safety lock); skipped `CLAUDE.md`, `README.md` and `CHANGELOG.md`, which already existed.
- Why: owner's go, 17 Dec 2026, "create them right now" (answer 33).
- Files: the four new files, `docs/questions/rule-book-fix-answers.md` (answer 33 with 3 Doubt lines).

## Rule F05: the "Already decided?" check searches by meaning, 17 Dec 2026

- What: rule F05 and the "Decision check" reminder now say: search by meaning, not only by rule ID or exact words; open every source that the matching rules and answers cite; a small detail that no answer names is Claude's call, decided and logged; ask the owner only what no rule or answer settles.
- Why: owner, 17 Dec 2026, by voice (answer 32): "it has happened many times".
- Files: `RULEBOOK.md` (F05), `scripts/decision-check.mjs`, `scripts/decision-check.test.mjs`, `docs/questions/rule-book-fix-answers.md` (answer 32).

## Decision record: `/to-spec` kept as it is, 17 Dec 2026

- Record only (`docs/questions/rule-book-fix-answers.md`, answer 31): the owner keeps pull request 30 as it is, with no status line in the Change in progress box; the undo (pull request 32) is closed.

## Rule P05 built: our own `/to-spec`, 17 Dec 2026

- What: `/to-spec` writes our one blank Change in progress form (`skills/to-spec/CHANGE-IN-PROGRESS.md`): Matt's sections (problem, solution, user lines, build decisions, test decisions with the fewest and highest seams, out of scope, further notes), plus Builds on, the door line (rule P08), proof lines (3 to 5 named scenarios, one goes wrong, each with how it is proven), the Design and quality check that points to the project's own quality list, and the security check. The skill ends with the fold steps (rule P06). No tasks table; no seam question after the read-back.
- Why: owner's go, 17 Dec 2026 (answer 29); rule P05 and answer 7.
- Files: `skills/to-spec/SKILL.md`, new `skills/to-spec/CHANGE-IN-PROGRESS.md`, `RULEBOOK.md` (P05 In force; its work-in-progress line removed), answer 29 with 4 Doubt lines.

## The archive lock: reading the archive needs the owner's yes, 17 Dec 2026

- What: the rule guard (`scripts/guard-rules.mjs`) now also runs on Read, Grep and Glob (`hooks/hooks.json`). It blocks any read of `docs/ARCHIVE.md` (Read, Grep, Glob, and Bash commands that name it, for example `cat`, `grep`, `sed`, `head`, `git show`) unless the owner's latest message says "open the archive". It blocks every edit or rewrite of an existing archive; adding at the end with `>>` or `tee -a`, `git add` and `git commit` still work. The safety lock starter asks before a read: `Read(/docs/ARCHIVE.md)` in `templates/project-settings.json`. Rule I08 names both layers.
- Why: owner, 17 Dec 2026 IST, by voice: "Let's add it to the lock" (answer 27, in pull request 27).
- Files: `scripts/guard-rules.mjs`, `hooks/hooks.json`, `templates/project-settings.json`, `scripts/sandbox/attack-hooks.mjs` (16 attacks and 9 honest cases, Windows paths included; runs on Linux and Windows in CI), `RULEBOOK.md` (I08), `docs/tests/archive-lock-pass-list.md`.
- Doubt: a Bash search of a whole folder (for example `grep -r KB docs`) does not name the archive, so the guard does not see it; the label at the top of the archive and the "OLD:" marks cover this gap.
- Doubt: the guard matches any file named `ARCHIVE.md` in any folder, not only `docs/ARCHIVE.md`, so a moved archive stays locked too.
- Doubt: the yes counts only in the owner's latest message, so each new message closes the archive again.
- Doubt: heredoc lines are read as commands, so an append whose text names `ARCHIVE.md` is blocked; write the entry to a file first, then `>>` it.

## Decision record: the M01 cost test is dropped, 17 Dec 2026

- Record only (`docs/questions/rule-book-fix-answers.md`, answer 30): the owner drops the M01 cost test; Sonnet builders stay (rule M01, answer 5). The "Still open" list under answer 16 is now empty.

## The decision file holds only today's answers; old ones go to a closed archive, 17 Dec 2026

- What: `docs/DECISIONS.md` holds only the decisions that are true today, each numbered `D-NNNN` with a "By:" line, a "Search words:" line and a reason, rewritten in place when it changes. The whole old entry moves word for word to `docs/ARCHIVE.md` with "OLD:" in front. The archive starter has a closed label and three sections (old decisions, old design principles, old rules) and is made only when the first decision changes. This replaces the "Replaced by ADR-NNNN" way in this same pull request.
- Why: owner, 17 Dec 2026 (answer 27); an old answer left in the searched file can be found and followed.
- Files: `skills/domain-modeling/ADR-FORMAT.md`, `skills/setup-matt-pocock-skills/domain.md`, `templates/project/docs/DECISIONS.md`, new `templates/project/docs/ARCHIVE.md`, `templates/CLAUDE-lines.md` (decision-home line and archive map line); rules F05, N08 and P29; answer 27 and 3 Doubt lines (Doubt 3 of answer 26 removed).

## Five skills save in the right place, 17 Dec 2026

- What: five skills that saved outside the project map now save where the rule book says: `/handoff` and `/claude-handoff` in `docs/STATE.md` (F12), `/domain-modeling` and `/grill-with-docs` in `docs/DECISIONS.md` (N08), `/to-spec` in the Change in progress box on `docs/features/<feature>.md` (P05, P06), `/research` in `docs/notes/` (P27), `/to-questionnaire` in `docs/questions/` (A02, P26). `/setup-project` now checks git's user name and email and says "Do not commit yet" with the two commands when one is missing.
- Why: owner's yes, 17 Dec 2026 (answer 26); the build 5 PC test commit failed on a computer with no git user name or email.
- Files: the skills above plus `skills/domain-modeling/ADR-FORMAT.md`, `skills/improve-codebase-architecture/SKILL.md`, `skills/setup-matt-pocock-skills/` (`SKILL.md`, `domain.md`, `issue-tracker-local.md`); `templates/CLAUDE-lines.md` (map lines for later folders); `scripts/setup-project.mjs` and 3 new tests; In force lines of F12, N08, P05, P26, P27, P29; answer 26 and 4 Doubt lines; PC pass list addition.

## Decision record: build 5 PC test, 17 Dec 2026

- Record only (`docs/questions/rule-book-fix-answers.md`, answer 25): build 5 (rule P29, `/setup-project`) passed every item of the owner's PC pass list on Windows; pull request 25 is merged.

## Rule P29 built: the seven default files and `/setup-project`, 17 Dec 2026 (build 5)

- What: every project starts with seven default files; `/my-workflow:setup-project` adds only the missing ones, following the owner's rules a) to f) (answer 22). Every other file gets one map line in `CLAUDE.md`.
- Why: a plugin install runs no code, so the default files need a skill (answers 10, 15 and 22).
- Files:
  - Rule P29 in `RULEBOOK.md` (S4, after P28), on step 0 of the map; inventory row P29 (counts 59/46/0, total 105); `/setup-project` on the work-skills menu (49); README counts and install steps.
  - `skills/setup-project/SKILL.md`, `scripts/setup-project.mjs` and its tests (LF and CRLF, a linked folder, a second run, the command line), the starters in `templates/project/`, and a map plus blank quality list and tool picks in `templates/CLAUDE-lines.md`.
  - The Windows CI job runs the script with a backslash path; PC pass list `docs/tests/setup-project-pass-list.md`.

## Decision record: build 4 test and the project name, 17 Dec 2026

- Record only (`docs/questions/rule-book-fix-answers.md`, answers 23 and 24): build 4 (rule P28) passed the owner's PC test on Windows; the project name stays "my-workflow".

## Rule P28 built: "Working in <name>" at the start of every chat, 17 Dec 2026 (build 4)

- Owner's answers 13 and 14 of 16 Dec (`docs/questions/rule-book-fix-answers.md`: one GitHub repository per project, the repository is the project, a `Project: <name>` line in `CLAUDE.md`, every chat starts "Working in <name>", no project = a scratch session that saves nothing) and the owner's go for build 4 (17 Dec, about 02:36 IST). Why: a chat that does not know its project can save work in the wrong repository. What:
  - `scripts/step-map.mjs` (the SessionStart hook of rule P27) reads `Project:` from `CLAUDE.md` or `.claude/CLAUDE.md` (plain, bold or list form; CRLF safe; the template blank `<name>` does not count) and opens with "Working in <name>", then the step map. With no git folder, or no Project line, it prints only the scratch line: "Scratch session: save nothing", no commit, push or kept file, and no step map. A chat started above its repositories (a cloud session) looks one folder down: one project is used; with several it names them and asks Claude to say which.
  - Rule P28 in `RULEBOOK.md` (S4, after P27), on step 0 of the map; inventory row P28 (counts 58/46/0, total 104); README count.
  - Rule P23: "stays quiet outside a git folder" becomes "outside a git folder it says only that the chat is a scratch session (rule P28)"; the rest of P23 stays not built.
  - `templates/CLAUDE-lines.md`: the `Project: <name>` line and a Project line for every project's `CLAUDE.md`. The demo project `docs/tests/step-map-demo/` gets `Project: Demo notes page`. my-workflow gets its own short `CLAUDE.md` with `Project: my-workflow`, so work on the rule book is not a scratch session.
  - Tests: `scripts/step-map.test.mjs` (13; the three cases, the line forms, CRLF, `.claude/CLAUDE.md`, a subfolder path, a chat above its repositories). The Windows CI job checks the "Working in" and scratch lines with backslash paths. Owner's PC test: `docs/tests/project-line-pass-list.md`.
- Doubt: my-workflow's project name is "my-workflow" (the repository name), not "Universal Management Rulebook" (the chat project's name). One word to change.
- Doubt: an existing project with no Project line yet (Learning Notes, the video editor) now opens as a scratch session until the line is added; adding it is part of moving a project onto the plugin (build 5, `/setup-project`).
- Doubt: in a scratch session the step map is not shown, because the map is for project work.
- Not done on purpose: build 5 (`/setup-project`, the seven-file layout) and the five skills that save files elsewhere.

## Decision record: the owner's note of 17 Dec 2026

- Record only, nothing built (`docs/questions/rule-book-fix-answers.md`, answers 20 to 22 and one Doubt line). What: the rule book 1.1 PC re-test passed on Windows; the Obsidian repository is pushed; the auto-setup rules (a) to (f) for `/setup-project` (build 5); a Doubt line for the look back (the first reply proposed skipping several steps at once, not one at a time as rule P27 says).

## Rule book 1.1, 16 Dec 2026 (merged by the owner 16 Dec 20:39 UTC, PR 15)

- Rule P27 and the step map (owner's answers: 15 Dec, page "Rule book fix: three questions", answer 2 "a written rule now; a guard only if the test shows a code edit while exploring" and answer 3 "test in a small throwaway project with a pass list, then merge as version 1.1"; 16 Dec, "grill first"). Why: in the ARIA planning test Claude skipped explore and went to the spec without the grill; the book held the steps but no order and no "where are we". What: `RULEBOOK.md` section "The steps in order" (15 steps, one line each, with the rules to open) and rule P27 (a `Current step:` line in the live state file; one step's rules at a time; notes only while exploring or researching; the grill comes before the spec; changes go back to explore as one batch); inventory row P27 (counts 57/46/0, total 103); `scripts/step-map.mjs`, a SessionStart hook that shows the map, the current step and only that step's rules (about 450 to 3,300 words instead of the whole book), quiet outside git, with `scripts/step-map.test.mjs`; the Steps line in `templates/CLAUDE-lines.md`; the test project `docs/tests/step-map-demo/` and its pass list `docs/tests/step-map-pass-list.md`. Not done on purpose: the notes-only guard (answer 2), the rest of rule P23 (repo-state check, short core).
- The route map (owner's yes, 16 Dec, by voice; `docs/questions/rule-book-fix-answers.md`, answer 4). Why: the owner wants one map that leads the work, names the skill for each step so nobody has to remember skills, and stays a guide, not a cage. What: each line of "The steps in order" gets a "Skill:" word ("none" where no skill fits; locked flow skills say the owner types them); the map's opening lines say how a skill is started; rule P27 gets the skip question and the better-path line; inventory row P27. Rule K01 is unchanged.
- One main Claude (owner's answer, 16 Dec, by voice; `docs/questions/rule-book-fix-answers.md`, answer 5). Why: the owner wants one Opus manager that uses its own judgement on helpers, not a fixed builder count. What: rule P24's builder limit ("starts at three") becomes advice for the Opus manager with no set count or levels; the main Opus is the product manager; under it, Opus managers run their own Sonnet builders, each layer sends up a short result, work goes down as a job card, and extra layers only for big jobs (owner's correction and roles, same day); draft role briefs (answer 6): the product manager in rule P24, `agents/area-manager.md` and `agents/builder.md`, README; rule M01 keeps Sonnet builders and points to that advice instead of fixing when a helper starts; inventory row P24. Checks are unchanged.
- Windows fix (owner's PC test, 17 Dec, run 1 FAILED: no map at chat start; owner's "fix it", by voice). Why: `step-map.mjs` and `decision-check.mjs` checked "am I the main script?" with a string compare of `import.meta.url` and `file://` plus `process.argv[1]`, which never matches a Windows path (`file:///C:/...` against `C:\...`), so both hooks printed nothing on Windows; `check-rulebook.mjs` used a stricter compare. What: one shared `isMain` in `scripts/lib.mjs`, used by all three; `scripts/lib.test.mjs` with Windows paths (red on the old compare, green now) and a check that no script uses the old compare; a `windows` job in `.github/workflows/guards.yml` (node tests, attack test, and both hooks started with a backslash path); the CLAUDE.md template line "If no step map appears at the start of a chat, say so … never invent a step name"; run 2 in the pass list, with a pre-check.
- The owner's other answers of 16 Dec (record only, nothing built; `docs/questions/rule-book-fix-answers.md`, answers 7 to 16): rule P05's shared box and tasks table, pull request 17 closed, doubts during a build, folder layout Picks 1 and 2, no answer book and no reply-holding stop check, the Obsidian app notes move to the Obsidian project, one repository per project, the Obsidian repository (answer 16). Why: some of these answers lived only in chat (rule A02 says copy the same day). Answer E, the settings file (answer 15): one list per project in `.claude/settings.json`, called "the safety lock (the settings file)", copied once from the template, no second list in `~/.claude/settings.json`; the default set is seven files. What: rule I08 and `README.md` lines 22 and 48; rule F02 unchanged.

## Principle: best recommendation in every reply, 16 Dec 2026

- Owner's yes, 16 Dec 2026, by voice ("the most helpful thing learned this year"). What: one line in `PRINCIPLES.md` ("How Claude talks with the owner"); `scripts/decision-check.mjs` now adds a short every-reply line to every owner message (simple replies included), and step 4 of the decision check points to it instead of applying only to decisions. No other step was cut. Tests: `scripts/decision-check.test.mjs`.

## Rule P04 built: tickets saved as files, 16 Dec 2026

- Built from "Work in progress" (owner, 16 Dec: "all picks" plus "only the link check for now"). Why: a ticket file lives with the code and travels with its branch, and pointers keep one true version of each picture and spec. What:
  - `skills/to-tickets/SKILL.md`: always local files at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, never GitHub issues (the tracker choice and the issue template are gone from our copy). The card gets `Picture:`, `Source:`, `Files:` (filled in by the manager at hand-out, rule P03), "The result you see", and pstack's three proof boxes (unit, live, perf). Never delete a ticket.
  - `skills/setup-matt-pocock-skills/issue-tracker-local.md`: build tickets go `ready-for-agent` → `claimed` → `resolved` and are never deleted; the frontier skips resolved tickets.
  - `skills/implement-spec/SKILL.md`: runs the link check first and at each hand-out, fills `Files:` and sets `claimed` at hand-out, and sets `resolved` when a ticket's work merges.
  - `scripts/check-tickets.mjs`: the link check. For each open ticket it fails on a missing or broken `Picture:` or `Source:` path (`Picture: none (no screen change)` is allowed) and on a claimed ticket whose `Files:` is not filled in. Tests: `scripts/check-tickets.test.mjs` (9).
- Doubt: tickets written before this change have no Picture or Source line, so the check fails on them until they get the lines or are resolved.
- Doubt: a ticket's proof boxes are ticked by hand; nothing yet refuses "resolved" with an empty box. The owner chose to add that lock only if a test shows a false "done" (16 Dec).
- Doubt: Matt's step "Quiz the user" on the breakdown stays as it is.

## Rules P13 and P17 built: the stop check, 16 Dec 2026

- Built from "Work in progress" (owner's message, 16 Dec: "go one by one and complete them"). Why: no ticket may end without green tests and quoted output, and a builder may not quietly change the code that sends data to the server. What: `scripts/stop-check.mjs` on Stop and SubagentStop. It checks only a builder (an `agent_type` with "build" in it), and only when code changed against `origin/main` (or `main`), docs and `.scratch/` left out. The project's `.claude/stop-check.json` may give `"test"` (a command that must pass; its last 40 lines are shown on a failure, so the real build error is seen), `"watched"` (the server folders, for Learning Notes `src/sync/` and `supabase/`) and `"base"`. The builder's last message must quote test output in a code block with a pass line and no failure; a change in a watched folder must be named in that message or in a changed ticket file under `.scratch/<feature>/issues/`. Tests: `scripts/stop-check.test.mjs` (13).
- Doubt: the check holds a builder once. When `stop_hook_active` is true it lets the builder stop, so a test that cannot pass never loops; the manager reads the reason in the builder's report.
- Doubt: a project with no `"test"` in `.claude/stop-check.json` gets only the quoted-output check; each project adds its own command (rule P13: the related-tests run).

## Rules G12 and G11 built: the reviewer's tests are locked, 16 Dec 2026

- Built from "Work in progress" (owner's message, 16 Dec: "go one by one and complete them"). Why: a builder who can rewrite the exam can make a wrong result pass, and a test with its name kept and its inside emptied checks nothing. What:
  - `scripts/reviewed-tests.mjs`: the register `.claude/reviewed-tests.json` (file, test name, a hash of the body with white space removed, so a reformat is no change) and the reviewer's command `approve <test file>...`.
  - `scripts/guard-reviewed-tests.mjs` on Bash, Edit, Write and MultiEdit: outside a reviewer agent, it blocks a removed or renamed reviewed test, a changed body (G11), an edit of the register and a run of `approve`. Claude Code gives a hook the `agent_type` of the subagent it runs in (https://code.claude.com/docs/en/hooks, "Common input fields"); an `agent_type` with "review" in it is the reviewer. There is no reason comment: the way through is the reviewer's new look.
  - The CI replay runs the new guard too (rule G11 prefers a clean checkout) and prints a NOTE line when a pull request changes the register.
  - Tests: `scripts/guard-reviewed-tests.test.mjs` (10) and two replay cases.
- Doubt: the main chat has no `agent_type`, so it counts as the builder; the owner re-approves by hand in a terminal, where hooks do not run. A Bash edit of a reviewed test with a `test-guard-reason:` comment is not caught live; the CI replay still catches it.
- Doubt: in the CI replay a register change is shown, not blocked, because the replay cannot tell who made it.

## Rule G14 built: the skip note split in two, 16 Dec 2026

- Built from "Work in progress" (owner's message, 16 Dec: "go one by one and complete them"). Why: one `push-guard-skip:` line both let an approved guard change through the replay and made a project's pre-push hook skip the tests. What: `scripts/replay-guards.mjs` now accepts only a `guard-change-approved: <reason, 5+ words>` line in the head commit for a rule-guard block; the old line no longer counts there (new test). `scripts/push-guard-noverify.mjs` names both markers in its message. README: a project's `.githooks/pre-push` reads only `push-guard-skip:`. Rule G13 now names both markers (it follows from G14, rule F08).
- Doubt: a pull request that is open today with a `push-guard-skip:` line for a guard change fails the replay after this merge; it needs the new line.

## Work in progress: five small items built, 16 Dec 2026

- Built from the "Work in progress" list of `RULEBOOK.md` (owner's message, 16 Dec: "What are pending tasks? Let's do them first"). Each was decided earlier; the owner's merge of the book is the yes that starts it. Why: these five are small and live in this repository. What:
  - P09: the local line in `skills/tdd/SKILL.md`, under "Test only at pre-agreed seams".
  - P16: both thermos inspector agent files get `effort: medium` and `disallowedTools: Edit, Write, NotebookEdit`; Bash stays; both rubrics stay whole; the report comes back as the reply; "default base `main`" is replaced by "the base is the line the task names".
  - P11: the pointer line in `codebase-design`, `improve-codebase-architecture`, `principle-minimize-reader-load` and `principle-laziness-protocol`. The code comments are made in each project, so P11 stays in "Work in progress" for them.
  - G04: the template's deny list adds the other spellings of `rm -rf` and the cloud tool names (`mcp__Gmail` next to `mcp__claude_ai_Gmail`, and so on).
  - G05: Adobe moves from deny to ask; every ask entry is listed in both name forms.
- Doubt: rule G04 gives `rm -r` as an example spelling to deny, but the attack test keeps `rm -r .scratch-out/e2e` as an honest command, so plain `rm -r *` is not on the deny list. The rule guard still blocks `rm -r` with a force flag in every spelling (attack test, 195 of 195).

## Rule I05 settled, 15 Dec 2026

- Rule I05 is decided: both skill-name forms work for the owner; new text says the long name, `/my-workflow:tdd`; existing bare names stay (owner's yes, 15 Dec, by voice). Why: the owner's live test (15 Dec, signed-in Claude Code on the owner's computer, reported by voice) found that typing `/tdd` shows `my-workflow:tdd` and Enter runs it; Claude's own skill list has only the long names (read-only cloud check, ARIA test log line 18, where nobody typed `/tdd`). Changing the existing bare names would fix nothing and would make copied skills such as `ask-matt` drift from their source. What: `RULEBOOK.md` rule I05 rewritten (rule, reason, plain words, "In force" line) and removed from "Still open" in "Work in progress", the S11 pointer no longer says "open"; `docs/RULEBOOK-INVENTORY.md` row I05, the counts (Decided 56, Open 0) and the open-items list. No skill, agent or hook is changed.

## Prompt-audit fixes, 15 Dec 2026

- The owner's yes to each fix, 15 Dec 2026, by voice, one finding at a time (ARIA test, `docs/TEST-LOG.md` line 29 in the aria repository). Why: Claude Code's `/doctor prompt-audit .` on this repository found references to files and skills that the plugin does not ship, emphasis that current models over-apply, a reporting filter that lowers recall, and a delegation line that contradicts rule M01. What:
  - Broken links: the "On Codex / GitHub Copilot / Muse / Antigravity / OpenCode 2, read the platform mapping" lines are removed from `why`, `how`, `architect`, `thermos` and `typescript-best-practices`; the `poteto-mode` folder they point to is not in this plugin, and the owner uses only Claude Code.
  - `arena` and `swarm`: copied from `michael-denyer/pstack-claude` at commit `843f044` (MIT, see `skills/_licenses/pstack/`), so the lines in `architect`, `blast-radius` and `thermo-nuclear-code-quality-review` that name them now resolve. Local changes: the platform-mapping lines and the other-runtime effort sentences are removed; the pointers to `poteto-mode`, `models.json`, `tools/generate.mjs` and `/setup-pstack` are reworded, because those are not in this plugin. `swarm` gets one line: for reviews and research, not for building (rule P24). Both are on the work-skills menu (rule K01, now 48 skills); the plugin has 93 skills.
  - Rule M03: one exception, `arena` may use Fable (owner's override, logged in the rule).
  - Volume: in `thermo-nuclear-review` the capitals and the empty boosters are lowered to normal words and the repeated closing booster line is removed; every check and every reason keeps its wording. The same small change in `thermo-nuclear-code-quality-review` (one line), the nine `speckit-*` skills ("You must consider the user input") and the two "hallucinate" lines of `speckit-analyze` and `speckit-checklist`.
  - Intended changes: `thermo-nuclear-review` now lists an intended high-risk change once, at low priority, under "Intended changes", instead of not reporting it.
  - `implement-spec`: its delegation line now follows rule M01 (a planned ticket goes to its own subagent; the manager makes a change smaller than a ticket; a helper only for big reading with a small answer, or work side by side).
- Not changed (owner, 15 Dec): the audit's low-confidence flags on `ask-matt` (a context-size guess) and `chief-of-staff` (delegation is its purpose). The prompt-writing fix waits for the next version, after a test and a new audit.

## Plugin version unpinned, 15 Dec 2026

- `"version"` removed from `.claude-plugin/plugin.json` (owner's yes, 15 Dec, by voice: "let's fix it too"; first test of rule book version 1, ARIA project, test log line 22). Why: an install gets a new copy only when the plugin's computed version changes, and that version comes from `plugin.json` first, so a fixed "0.1.0" would keep every install on today's copy; with no version, installs track the commits ("Omit `version`: users track your commits instead", https://code.claude.com/docs/en/plugins/host-marketplace#release-a-new-version). `.claude-plugin/marketplace.json` sets no version for the entry, as the docs ask. No other field and no rule is changed.

## Rule book version 1 changes (draft), 15 Dec 2026

- The owner's approved answers of 15 Dec (owner's message, 15 Dec, by voice: "So yes, just do it"; page "Rule book version 1 answers"). Why: the book is frozen as version 1 before testing starts. What: `RULEBOOK.md` rules A02 (short question cards, the "Explain this" fold, plain words, the Sketchbook look), F01 and P23 (`PRINCIPLES.md` and a short core in every new chat), F09 (each rule gives its reason), M01 (tiny fixes and helpers), F04 (read an outside skill first; Version 3's skill method), P02, P03, F21 and N10 (time guides, room in a brief, the task log, length numbers as guides), F12 (six handoff parts), a "What we dropped and why" section and the "Work in progress" lines; a "Reason:" line on 83 rules (13 of them guessed, in their own commit); the new `PRINCIPLES.md` (the principles layout, the Toyota habits, seven talking habits, the six picture rules plus "the picture shows every option"); `docs/approved/question-card-sample.html`, the lasting copy of the approved sample card, kept out of prettier. No checker, skill, hook or inventory row is changed.

## 0.1.0 (draft), 14 Dec 2026

- The one rule book, as a draft that waits for the owner's yes (owner's message, 14 Dec). Why: every decided item was spread over many files; `docs/RULEBOOK-INVENTORY.md` listed the 102 items the book must carry. What: `RULEBOOK.md` at the repository root (no other place was named): each inventory row once, in its first-listed section S1 to S13, as an STE line for Claude and a plain explanation with an example, with a pointer line in the second section (21 rows) and I05 as Open; `scripts/check-rulebook.mjs` and its test, which prove each ID is a rule exactly once. No skill, hook or inventory row is changed.
- Licences and the inventory follow-up (owner's message, 14 Dec). Why: the 17 Open rows of `docs/RULEBOOK-INVENTORY.md` were checked against their sources, and the copied skills' licences asked for their notices to be kept. What: root `LICENSE` (MIT, owner's yes 14 Dec); the upstream licence files, byte-identical, in `skills/_licenses/` (Matt Pocock, pstack's three plus `NOTICE-skills.md`, Spec Kit), `skills/pr/LICENSE-humanlayer` and `agents/LICENSE-thermos`; `.prettierignore` so they are never reformatted; `license` in `plugin.json`; a credits list in the README; 16 inventory rows settled (P04 on the owner's 14 Dec answer: ticket files in `.scratch/`), I05 left Open with the reason.
- Guard replay (item 6 of `docs/VIDEO-EDITOR-LEARNINGS.md`, settled by lesson 2 and Point 6), from video editor branch `workflow-setup`. Why: hooks are not live in every session, so the guards are replayed on every pull request. What: `scripts/replay-guards.mjs` (test guard and rule guard, deleted and renamed files too, against a clean copy of the base), `scripts/replay-guards.test.mjs`, the replay step in `.github/workflows/guards.yml`, and `.github/workflows/replay-guards.yml` for projects to call. The test guard now also sees a time limit taken from a constant in another file (an imported constant, or a raised shared constant that a test uses); the test-file pattern moved to `lib.mjs`.
- Video editor guards ported (owner's yes, 14 Dec, items 1 to 5 of `docs/VIDEO-EDITOR-LEARNINGS.md`), from video editor branch `workflow-setup`. Why: the plugin had the weaker Learning Notes copies. What: `scripts/guard-tests.mjs` (plus two fixes: `fit (` inside a title is not a focused test; a time limit raised through a named constant is caught), `scripts/lib.mjs`, `scripts/push-guard-noverify.mjs` (no hard-coded `C:/Users/pc` path), `scripts/guard-rules.mjs` (no `inbox/` rule; locks the plugin's own guards), `scripts/sandbox/attack-hooks.mjs` (119 attacks, 61 honest commands, 7 checks), `.github/workflows/guards.yml`, `hooks/hooks.json` (test guard on Bash, rule guard on Bash, Edit, Write, MultiEdit). The secret scan takes the video editor's one-line fix for a first push of a new branch, which its attack case needs.
- Owner's yes (14 Dec) to the video editor learnings 1 to 5 and lesson 6, recorded in `docs/VIDEO-EDITOR-LEARNINGS.md`. Lesson 6 fix: the decision check hook and the "Already decided?" line now treat "later, on the owner's yes" as decided (timing open) and re-check an earlier questionnaire page before it is shown.
- Decision check hook (owner's yes, 14 Dec): a UserPromptSubmit hook (`scripts/decision-check.mjs`) adds one reminder to each owner message: before a question or proposal, search the decision home, compare our way, Matt's, pstack's and Anthropic's, give the pick and the case against, and say how the owner can help. Simple replies (four words or fewer, no question mark) get nothing. During a build it only logs a "Doubt:" line. Tests in `scripts/decision-check.test.mjs`.
- `templates/CLAUDE-lines.md`: the "Already decided?" and "Decision home" lines (owner's yes, 14 Dec), copied into each project's `CLAUDE.md`.
- First draft: the newest Learning Notes skill set (branch `claude/handoff-split-s05-s12-fquvve`, commit `21ac4c2`) as a plugin: 91 skills, the two thermo-nuclear reviewer agents, and the test guard, push guard and secret scan wired as Learning Notes wires them.
- The video editor's own improvements are listed in `docs/VIDEO-EDITOR-LEARNINGS.md` for the owner's yes, not copied in.
