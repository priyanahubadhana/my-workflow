# Decisions

Next number: D-0038

The project's decision home: only the decisions that are true today. Before Claude asks the owner a question, it searches here first, and only here (rule F05).

How an entry looks: `## D-0001 Title (date)`, then a `By:` line (the owner's own words in quotes, or "Claude's pick"), a `Search words:` line and a one-line reason. A new entry takes the number on the `Next number:` line above, and that line goes up by one in the same commit. When a decision changes, rewrite it here in place with the same number, and copy the old entry word for word to `docs/ARCHIVE.md` with `OLD:` in front.

The entries D-0001 to D-0023 are the answers of the old answers file (`docs/questions/rule-book-fix-answers.md`) that are still true on 18 Dec 2026; each names its old answer number, so an older citation such as "answer 27" still leads here. The old file's whole text is in the archive (final plan, question 14).

## Decisions

## D-0001 Step order: talk, grill, read-back, then the spec (2026-12-16)

By: owner, 16 Dec 2026, step map page, question 1: "grill first".
Search words: step order, step map, grill before spec, planning order
The book's order holds: talk the plan through, then the grill, then the read-back, then `/my-workflow:to-spec` (rules P05, P07, P27). Version 3's spec-first cycle of 9 Dec is replaced. Was answer 1.

## D-0002 Explore: a written rule, a guard only after a failed test (2026-12-15)

By: owner, 15 Dec 2026, page "Rule book fix: three questions": "A written rule now; a guard only if the test shows a code edit while exploring".
Search words: explore, notes only, notes-only guard, research step
While exploring, Claude writes only notes (rule P27). A notes-only guard is built only if a test shows a file change outside the notes folder while exploring. Was answer 2.

## D-0003 The route map: a Skill word, the skip question and the better path (2026-12-16)

By: owner, 16 Dec 2026, 16:17 UTC, by voice (retold in the old answer): one "Skill:" word on each step line; "Next step is X, do we need it?"; "If a better path shows up, suggest it in one line; otherwise follow the map".
Search words: route map, step map, Skill word, skip a step, better path
Each step line of "The steps in order" names its skill; a step that may not fit is asked about and skipped on a no, with the skip logged; a better path is suggested in one line (rule P27). Rule K01's lock stays on the flow skills only (7 since pull request 36). Was answer 4.

## D-0004 One main Claude: the product manager, Opus managers, and builders (2026-12-27)

By: owner, 16 Dec 2026, 16:23 to 18:39 UTC, by voice (retold in the old answer); correction, 18:38 UTC: "multiple Opus" meant sub-managers, not Opus builders. Changed by the owner on 27 Dec 2026 for one kind of builder (D-0012).
Search words: one main Claude, product manager, area manager, sub-managers, Sonnet builders, roles, helpers
The main Opus chat is the product manager: it talks with the owner, plans and decides, and keeps its own context small; for a big job it hands whole parts to Opus managers, each with its own builders (which model builds: D-0012), and each layer sends up only a short result. This is advice for the manager, with no set numbers or levels; speed and good results come before token cost (rules P24, M01). Was answer 5.

## D-0005 Three role briefs, as advice (2026-12-16)

By: owner, 16 Dec 2026, 18:46 UTC, by voice: "These are the basics; you may go beyond them whenever it gives the owner a better result".
Search words: role briefs, product manager brief, area manager brief, builder brief
Three short role briefs, advice and not fixed rules: the product manager (the main chat; its brief is in `skills/build/SKILL.md`), the area manager (`agents/area-manager.md`) and the builder (`agents/builder.md`; a builder goes beyond its brief only within its card). The product manager picks only the roles a project needs. Was answer 6.

## D-0006 Rule P05: one blank Change in progress form (2026-12-16)

By: owner, 16 Dec 2026, thread "Discuss rule P05 own to-spec" (retold in the old answer).
Search words: change in progress, spec form, to-spec, quality list, scenarios, proof lines, tasks table
One blank "Change in progress" form lives once in the plugin, with few headings; each project keeps its own quality list and the form only points to it. There is no tasks table (tickets are the only job list); scenarios keep their names and words and become proof lines in the box, with the "3 to 5 scenarios, one goes wrong" rule. Was answer 7.

## D-0007 Pull request 17 (the dashboard) is not for this repository (2026-12-16)

By: owner, 16 Dec 2026, question 3: close it unmerged.
Search words: pull request 17, dashboard, Claude Duet
The dashboard was for a separate Claude Duet project. No rule change; ignore it. Was answer 8.

## D-0008 Doubts during a build (2026-12-16)

By: owner, 16 Dec 2026, 14:39 and 14:40 UTC, question 4; correction, 19:09 UTC: `/retro` stays, and only the owner starts it.
Search words: doubt, Decisions to review, build stop, check-in, safest option, waiting doubts, retro
In planning, Claude asks the owner directly; the one exception (owner, 19 Dec 2026, final plan card 11): where a planning step (steps 0 to 4) says "the owner corrects it", Claude writes its proposal, marks it "not corrected by the owner yet" in the state file and goes on, and the read-back lists each such line, so the owner's yes to the read-back covers it (rule A03). In building, Claude decides freely inside the specs and the rules and keeps going, and never contradicts an owner decision; every everyday build decision is logged in "Decisions to review" for a look back that the owner starts, and these lines are not shown at check-in. Only a doubt that goes against a rule, or that the rules cannot settle, waits for the owner's approval; on the owner's return Claude shows only those waiting doubts. This replaced "take the safest option, log it and carry on" for such doubts (rules A01, F07). Was answer 9.

## D-0009 No log of every answer, and no stop check that holds back replies (2026-12-16)

By: owner, 16 Dec 2026, 18:36 UTC: no to a new answer book that logs every answer ("logging everything would mean thousands of lines").
Search words: answer log, decision check missed, stop check on replies, contradictions
Finalised decisions are already recorded, so no book logs every answer, and no stop check holds back replies; the owner points out contradictions. Was answer 11.

## D-0010 One repository is one project (2026-12-16)

By: owner, 16 Dec 2026, 15:08 UTC and after, folder layout Picks 2 and D (retold in the old answer).
Search words: one repository per project, Project line, Working in, scratch session
Every project has its own GitHub repository, and the repository is the project; `CLAUDE.md` has a `Project: <name>` line, and every chat starts by saying where it works ("Working in <name>"). With no project repository, a chat is a scratch session that saves nothing (rule P28). Was answers 13 and 14.

## D-0011 Seven default files; one safety lock per project (2026-12-16)

By: owner, 16 Dec 2026, 18:54 UTC, by voice, after discussion: one safety list per project, and only one.
Search words: default files, seven files, safety lock, settings file, settings.json, user settings, hidden list
Every project starts with seven default files: `CLAUDE.md`, `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json`, "the safety lock (the settings file)", copied once from the plugin's starter; no second list in `~/.claude/settings.json`, because two lists can disagree and the owner cannot see a hidden one. Downside accepted: a better list later means updating each project (rules P29, I08). Was answers 10 and 15.

## D-0012 Opus at high effort builds the screens with an approved picture; Sonnet builds the rest (2026-12-27)

By: owner, 27 Dec 2026, 15:07 IST: "Yes to all five", to a list that showed each change as "today" and "after" and said that this one replaces the choice of 17 Dec 2026 and uses more of the usage limit.
Search words: cost test, Opus builders, Sonnet builders, screen, approved picture, design work, high effort, usage limit, M01
A ticket whose `Picture:` line names an approved picture goes to an Opus builder at high effort; every other ticket goes to a Sonnet builder at medium effort (rules M01, M02, P24). Reason: the owner wants the stronger model for design work. Case against: it uses more of the owner's limit, and the owner's earlier tests showed no quality difference when the instructions are right. The M01 cost test stays dropped. Was answer 30.

## D-0013 The two extra lines in the role briefs stay (2026-12-16)

By: owner, 16 Dec 2026, 19:11 UTC, by voice: keep both lines.
Search words: role-brief extras, tests first, reviewer's check
"For code, tests first" in `agents/builder.md` ("for code" since 23 Dec 2026, D-0030) and "The reviewer's check (rules P15 and M01) still runs" in `agents/area-manager.md` stay, because they come from rules already decided. Was answer 17.

## D-0014 "After the freeze, a new rule comes only from a test that went wrong" is not the owner's (2026-12-16)

By: owner, 16 Dec 2026, 19:11 UTC, by voice.
Search words: freeze, new rule from a test, 15 Dec brief, goal line
Claude wrote that line in the goal line of the 15 Dec brief. It is not a decision; never cite it as the owner's. Was answer 18.

## D-0015 /setup-project runs on auto, by six setup rules (2026-12-17)

By: owner, 17 Dec 2026, about 02:35 IST, control-panel note (retold in the old answer): it runs on auto only, with no "do it yourself" question.
Search words: setup-project, auto setup, missing files, never overwrite, created and skipped
(a) Only add missing files, never overwrite; (b) only the seven default files plus the `Project:` line; (c) stay inside one project folder; (d) copy the safety lock from the plugin starter, never link it; (e) the quality list, the tool picks and the checks before a pull request stay blank for the owner; Claude proposes each on a question card, and a line stays blank until the owner says yes or corrects it (owner, 19 Dec 2026, final plan card 24); (f) end with one list: created, and skipped because it already existed (rule P29). Was answer 22.

## D-0016 This repository's project name is "my-workflow" (2026-12-17)

By: owner, 17 Dec 2026, about 03:07 IST, control-panel note: keep "my-workflow".
Search words: project name, my-workflow, Working in my-workflow
One repository is one project (D-0010), and this one is "my-workflow". Was answer 24.

## D-0017 Five skills save in the right place (2026-12-17)

By: owner, 17 Dec 2026, about 04:29 IST, by voice, via the control panel: yes.
Search words: handoff, claude-handoff, domain-modeling, grill-with-docs, to-spec, research, to-questionnaire, where skills save, git user name
`/handoff` and `/claude-handoff` rewrite `docs/STATE.md` (rule F12); `/domain-modeling` and `/grill-with-docs` write decision notes into `docs/DECISIONS.md` (rule N08); `/to-spec` writes the Change in progress box on `docs/features/<feature>.md` (rules P05, P06); `/research` saves in `docs/notes/` (rule P27); `/to-questionnaire` saves in `docs/questions/`, with a map line. `/setup-project` checks git's user name and email before it commits. Was answer 26.

## D-0018 The decision file holds only today's answers; old ones go to a closed archive (2026-12-17)

By: owner, 17 Dec 2026, about 05:50 to 06:03 IST, by voice: "Do it"; "Let's add it to the lock".
Search words: decision file, today's answers, archive, OLD, closed archive, archive lock, decision format
`docs/DECISIONS.md` holds only the decisions that are true today, each with a number, a date, a "By:" line, a "Search words:" line and a one-line reason; a changed decision is replaced in place, and the old one goes word for word, with "OLD:", into one closed archive (old decisions, old design principles, old rules) that is read only when the owner asks. The archive lock is in the safety lock and the guard hooks. No splitting by topic; scope: only the plugin and new projects, and old projects are not touched (rules F05, N08, I08). Was answer 27.

## D-0019 Our own /to-spec, as built (2026-12-17)

By: owner, 17 Dec 2026, about 06:22 IST, by voice: "Let's move ahead"; about 10:25 IST: "I like it the way it is".
Search words: to-spec, Change in progress form, fold steps, status line in the box
`/my-workflow:to-spec` writes the Change in progress box from the one blank form `skills/to-spec/CHANGE-IN-PROGRESS.md` (Matt's sections, Builds on, the door line, proof lines, the Design and quality check, the security check) and ends with the fold steps. The box gets no status line: progress stays on the tickets and in the live state file (rules P05, P06). Was answers 29 and 31.

## D-0020 The "Already decided?" check searches by meaning and opens cited sources (2026-12-17)

By: owner, 17 Dec 2026, about 10:41 IST, by voice: it has happened many times (decided questions were asked again on 14, 15, 16 and 17 Dec).
Search words: already decided, decision check, search by meaning, cited sources, small detail
Search by meaning, not only by rule ID or exact words, and open every source that the rules cite; a small missing detail is Claude's call and is logged; only a choice that no rule or answer settles goes to the owner (rule F05, `scripts/decision-check.mjs`). Was answer 32.

## D-0021 The other work skills get no lock (2026-12-17)

By: owner, 17 Dec 2026, about 10:45 IST, by voice: "We don't need to lock it."
Search words: work skills, lock, disable-model-invocation, work-skills menu, flow skills
Claude suggests a work skill from the step map's Skill: line or the work-skills menu, and runs it after the owner's yes; no extra mechanism. Only the flow skills are locked: 7 since pull request 36 (rule K01). Was answer 34. Since 19 Dec 2026 (owner, final plan card 25, by voice: more freedom for a beginner) the question-page skill `to-questionnaire` has no lock either: the grill skill starts it (rule K01).

## D-0022 The build skill (2026-12-17)

By: owner, 17 Dec 2026, about 10:42 IST, by voice: "Yes. Go, yes to all."
Search words: build skill, ticket graph, frontier, worktree, reviewer on every ticket, screenshot per screen ticket, known mistakes
`/my-workflow:build` works the ticket graph with pstack's four questions first, a Sonnet builder per ticket in its own worktree made from the integration branch, and the Opus reviewer on every ticket; one pull request at the end. The owner looks at screen changes once, in the pull request, with one screenshot per screen ticket; `/implement` and `/implement-spec` are removed; each project's "Known mistakes" section is read by builders (rules P24, K01, N01). Was answer 35.

## D-0023 Picture-first question cards in /to-questionnaire (2026-12-17)

By: owner, 17 Dec 2026, about 22:40 to 23:02 IST, by voice: "Yeah"; "not silent defaults"; "I am confident in my reasoning: my brain will make the best decision if given the right facts."
Search words: question cards, to-questionnaire, card page, picture first, setup questions, purpose line
`/my-workflow:to-questionnaire` makes the owner's card page from `skills/to-questionnaire/card-page.html` in the approved sample card's look; Matt's two setup questions are asked each time, with the owner's own answers shown as ticked recommended answers; each card has a purpose line and an "Already decided" line, and the check `scripts/check-question-page.mjs` runs before a page is shown (rule A02). Was answer 36.

## D-0024 Lesson G: question cards (2026-12-18)

By: owner, 18 Dec 2026, via the control panel: on the card format, "Yes, I like it" (questions 64 and 65, about 14:25 IST); on options, "Yes, I agree" (up to three, about 14:24 IST); on the compare section, "they are very important too for us and for Claude, to get work done"; on 89, "Using references like old advice, old text, original text does not make sense because it does not describe it"; on 100, "Whenever you use a reference, put the meaning behind it too"; questions 66 to 75 and 107: yes, with his changes on 67 (a repeated picture only if it fully fits both cards; the check never fails a page for it), 69 (search earlier decisions by meaning too) and 72 (build the skill in two or three layers).
Search words: question cards, card order, word list, go card, setup card, up to three options, what we would lose, no word limit, Compare the ways, Feynman, real names, made-up names, count with its list, question number, to-questionnaire, HOW-TO-ASK
`/my-workflow:to-questionnaire` makes each card in the order picture, word list, "decided before" box (go and reopen cards), the problem, today, after, question, up to three options (pick first and ticked, each with what we would lose), answer box, "Explain this", "Compare the ways", details for Claude; the question's own number on every block; decided items become go cards ("Yes, do it", "Not now"); setup cards show the skill's default next to his answer; no word limit. The how lives in `skills/to-questionnaire/SKILL.md` and `HOW-TO-ASK.md`; rule A02 keeps the what; `scripts/check-question-page.mjs` enforces the shape. Reason: the owner decides best with the facts in front of him, in real names, and slow or repeated questions cost him days.

## D-0025 Skills sweep (2026-12-18)

By: owner, 18 Dec 2026, about 14:20 IST, by voice, via the control panel, on the part 3 version 2 page: "I have answered each and every question. I agree with all." Earlier, about 06:30 IST, question 77: "Yes: one note under the menu, plus a warning line inside setup-pre-commit and git-guardrails-claude-code"; question 80: "Yes: mark the two guides 'not included, skip'". Then the owner's go for the final plan, pull request 5 (questions 76 to 102).
Search words: skills sweep, not for the build workflow, local line, Spec Kit, chief-of-staff, wayfinder, Next number, decision number, read-back skill, skill descriptions
Skills say what our rule book says: a "Not for the build workflow" note under the K01 menu names 19 skills (no lock, D-0021); the two kept Spec Kit skills use no scripts and list findings only (rule P01); chief-of-staff keeps its notes in `docs/notes/`, decisions in this file and tickets as files; wayfinder stays as a file; a new decision takes its number from the "Next number:" line at the top of this file, never from the archive; `/my-workflow:in-your-own-words` does the read-back (rule P07); the five near-twin skills are not merged now.

## D-0026 Rule book improvement plan of 18 Dec, Parts 1 to 7 (2026-12-18)

By: owner, 18 Dec 2026, about 20:15 IST, in the thread "Improve the rule book from the plan": "This message is my go to build it." Limits: "Every part of my workflow stays: tickets, proof boxes, the review of each ticket and my stops. Add no new rule unless nothing existing can hold the fix. If the plan and a past decision disagree, the decision wins."
Search words: improvement plan, practical test, audit, reviewed-tests fingerprint, stop check worktree, five stops in every step, helper files, build branch, register commit, guard messages, git clean look, archive exclude, step 13 bug, README heading, changelog at merge
Built as one pull request, one commit per part; the ten questions of Part 8 wait on a question page and are not built. Reason: the practical test and the audit of 18 Dec showed two holes that let wrong work pass and the five stops missing from 13 of 15 start notes.

## D-0027 The ten questions of the rule book plan, Part 8 (2026-12-18)

By: owner, 18 Dec 2026, about 21:15 IST, in the project chat, right after the page `docs/questions/rule-book-plan-18-dec.html` was posted: "All yes". Read as yes to Claude's pick on all ten cards. Not yet the go to build them.
Search words: short core, helper start hook, SubagentStart, first sentence, notes only map line, first main, README, guard replay in build, folder-wide archive search, step map skill sentence, two non-negotiables, What I heard, per-ticket lines Evidence, merge checks CLAUDE.md, git clean dry run
(1) The start note carries the whole short core (rules A01, G01, G03, G04, G05, F13, G06, G07, A06), and a SubagentStart hook gives each helper the same card; the short core is marked built. (2) The first sentence of rules A09, F16, G14, I08, K02 and P27 is reworded so that it says what to do; the owner reads each new sentence. (3) The map line for a new notes folder is part of saving the note while exploring. (4) A new repository gets main from the owner, who creates it on GitHub with a README; the setup skill says so; the push guard stays closed. (5) The build skill's start checks copy the guard replay starter when a project lacks it. (6) A folder-wide search stays allowed; the careful search with `--exclude` is the way. (7) The step map sentence on who starts a skill is reworded to match D-0021. (8) The two non-negotiables are the owner's "done" examples (saw, then expected) and "must never happen" lines; "What I heard" has five lines: the goal, the problem, what changes, what stays, what is still open; each is written once where first used. (9) The per-ticket lines go under Evidence; rule A08's merge checks are the list in the project's `CLAUDE.md`. (10) Every `git clean` stays blocked; the message names the look commands. Reason: the owner accepted each pick with its case against it.

## D-0028 The final plan of 19 Dec (outside audit): all 25 picks (2026-12-19)

By: owner, 19 Dec 2026, about 09:16 IST, by voice, on the page `docs/questions/final-plan-19-dec.html`: "Take your pick on all 25. Then once it's done, merge them. No need to ask me separately for merge for this particular case."
Search words: final plan, outside audit, 19 Dec, PLAN.md, RULE-EDITS, short core for helpers, README Goal heading, ideas list taken, research done not skipped, time guide, architect sketch, proposed done examples, deep review before merge, new wish ideas list, GitHub rulesets free plan, approved picture guard, not corrected by the owner yet, Doubt line, look-back-cards, read-back states, state file true after merge, continue on branch, outside auditors when the owner has them, release-review, must-fix, Size line, Time guide line, Shape line, Must never happen line, stage, phase, blank CLAUDE.md lines proposed, to-questionnaire lock
The audit's patch goes in whole: the 40 rule-book edits of its RULE-EDITS.md (cards 1 to 18) and the four new lines of the spec form (Size, Time guide, Shape, Must never happen; cards 19 to 22). Card 23: a phase is one pass through steps 1 to 14 for one feature or change; a stage is a group of phases that ends with something the owner can use (the "Words" line of "How to read this book"). Card 24: Claude proposes the blank `CLAUDE.md` lines; they stay blank until the owner's yes (D-0015 (e), rule P29). Card 25: the question-page skill has no lock (D-0021, rule K01). Card 11 narrows D-0008 for marked planning proposals. Reason: the audit found 31 problems that stop a beginner, open safety holes or cost rounds, each now guarded by a check; Claude's pick on every card.

## D-0029 The start-of-work check and the stop after three failed reviews (2026-12-22)

By: owner, 22 Dec 2026, 15:45 UTC, by voice, on the two questions of the photo-cleaner look back (`docs/questions/look-back-22dec.html` in photo-cleaner): "Allow them."
Search words: start check, old copy, stale copy, red tests, GitHub Actions, SessionStart, failed reviews, review rounds, rethink, premise, three tries
(1) A script at the start of each chat says when git cannot read the folder or a link in it (a branch, a tag) is broken, when the folder is older than its GitHub copy, and when the tests on GitHub are red (rule P23). It only looks. (2) `check-tickets.mjs` fails after three failed reviews in a row until the ticket says what was wrong with the idea (rule M02). No new rule. Reason: the owner's PC held an old copy of photo-cleaner after a release, its tests were red on GitHub for almost two days, and ticket 10 failed six reviews on one idea.

## D-0030 The fact-checked changes of the four audits (2026-12-23)

By: owner, 23 Dec 2026, 01:46 IST, on the page "Your final list: 22 questions", questions 1 to 10: (1) "Yes, my word starts it, typed or spoken." (2) "Yes: tests first for code, a real proof for texts." (3) "Yes, let an added entry pass." (4) "Yes, add the way out." (5) "Yes, mark it and go on." (6) "Yes, “node --test”." (7) "Yes, make it shorter." (8) "Yes, correct all three." (9) "Yes, the line goes and the rule stays." (10) "Yes, the sorted page is enough."
Search words: four audits, final list, 22 questions, fact check, locked skill, type the name, spoken word, tests first for code, proof that can fail, must never happen, owner's proof open, test command, node --test, archive append, end of the archive, guard message, start note, Stop hook once, count line, plan changes, review summary, README
The numbers are those of the questions. (1) The owner's word, typed or spoken, starts a locked flow skill: the owner names the step, or says yes to Claude's ask for that one skill. When the tool refuses that word, Claude reads its `SKILL.md` and follows it. The 18 menu skills that carry the same lock from upstream get the same way after the owner's yes; the page spoke only of the seven flow skills. The locks themselves stay (rule K01; D-0003 and D-0021 stand). (2) "Tests first" is for code (step 9 and `agents/builder.md`, D-0013); each "must never happen" line gets a proof that can fail (rule A04 and the spec form of D-0019). (3) The guard replay lets an entry added at the end of the archive pass. (4) Two guard messages name the way out. (5) A ticket whose last proof only the owner can give is marked `resolved (owner's proof open: <box>)` until the result is in the box; a proof that a tool could do still holds the ticket. (6) The starter's test command is `node --test`. (7) The start note leaves out the lines about the map itself. (8) The skill on testing behaviour points to rules G01 and G02, the build skill says that the Stop hook holds a builder once, and the README says what is true today. (9) The count line "Plan changes since the last plan" is gone; rule F20 stays (question 34 of the plan of 18 Dec). (10) After a deep review the lead keeps a sorted summary, not the word-for-word reports (rule P16; card 18 of D-0028). Reason: each change answers something that happened in the first two projects built with this rule book, or in this repository. The four audits and their fact check dropped or put off every other idea; no rule was added or removed.

## D-0031 The four audits of 22 December count as the look back (2026-12-23)

By: owner, 23 Dec 2026, 01:46 IST, on the page "Your final list: 22 questions", question 21 ("Does this audit count as the look back of the rule book?"): "Yes, it counts."
Search words: look back, retro, step 14, four audits, Doubt lines, open lines, closed lines, kept, done, replaced
The four audits of 22 Dec 2026 count as the look back of this repository (step 14 of the map). 37 of the 42 "Doubt:" lines of that day are closed below, each with its reason: 28 stay as they were decided, and 9 were overtaken by later changes. One more was settled by pull request 48 (the archive guard). Four stay open, each until its own event: the next build on the owner's PC (which folder the Stop hook tests; the copied five stops), the first triage of a real bug (the two headings in a bug ticket), and the `/explain` skill of rule K02 (the two small skills that would move into it). Only the owner starts a look back, as before (D-0008). Reason: the audits read the two projects built with this rule book, with their tests and results, so a look back of its own would read the same work once more; what we may lose is a lesson that stands only in a chat.

## D-0032 The check on builder reports reads the test output of newer Node versions (2026-12-23)

By: owner, 23 Dec 2026, 02:39 IST, on the decision card "Teach the check on builder reports to read the test results of your PC?": "Yes, build and merge it"; and by voice: "I agreed both. Next."
Search words: stop check, Stop hook, builder report, quoted test output, sent back once, Node 22, Node 23, Node 26, spec reporter, ℹ pass, ℹ fail, cancelled, ran out of time, green line, red line
`scripts/stop-check.mjs` (rule P13) now reads the summary of Node's own test runner with its sign in front of it: "# pass 21" (Node 22), "ℹ pass 21" (Node 23 and newer, as on the owner's PC), or that sign garbled or lost by Windows. It learned the green and the red lines together, so a red report is still sent back, and so is "pass 0", a run that found no test. No rule changes. Reason: on a computer with a newer Node, such as the owner's PC, the check did not know the green line, so it would send an honest report back once, on each ticket. Case against: one more pattern in a safety script, only to save one round for each ticket.

## D-0033 A test goes when the owner approved its removal, and leaves its own line (2026-12-23)

By: owner, 23 Dec 2026, 02:39 IST, on the decision card "Let a test go when you have said yes to its removal?": "Yes, build and merge it"; and by voice: "I agreed both. Next."
Search words: test guard, remove a test, delete a test, removed test, removed-tests list, test-guard-reason, approved removal, word test, reviewed test, register, reviewer's new look, replay, NOTE, G01, G02, G12
Rules G01 and G02 already let a test go on the owner's yes; now the guards have the way for it (`scripts/removed-tests.mjs`). In one edit the test goes and its own new line comes into the same file: `// test-guard-reason: removed test "<its title>": <who agreed, and why>`, with a reason of at least 5 words. That line excuses this one test and nothing else: every test that stays keeps its number of checks, counted test by test, and so does the code around the tests. The file itself stays: a test file that main already has never goes whole, also not by a command with a reason. An approved test (rule G12) goes the same way, in an edit that does nothing else, and the merge waits until the reviewer has approved the file again. The replay shows each removal as a NOTE, and `git grep 'removed test "'` shows the whole list of rule G02. No rule changes. Reason: a removal that the owner had approved could not be merged, for example of tests that only search a text for words. Case against: a helper can write the line without the owner's yes; the line, the NOTE and the reviewer make that visible, but no program can prove a yes.

## D-0034 The top of each message names the step and what the owner does next; set-up ends with "Your next step" (2026-12-23)

By: owner, 23 Dec 2026, 04:29 IST, in the thread "Explain the steps after project setup": "Build lesson 1&2" (lessons 1 and 2 of the report `/mnt/project-files/next-steps/AFTER-SETUP.md`, 19 Dec 2026).
Search words: status line, Step:, you next, next step, what do I do now, after set-up, setup-project, Your next step, owner lost, step map for the owner, keep moving, continue
Rule F10 now has four items: `Status:`, `Step:` (the step of the map and what the owner does next, for example `Step: 5 of 14 (Grill), you next: type /my-workflow:grill-with-docs or say yes`), `Time left:` and `Needs you:`. Work that is no step of the map (a photo to judge, a change of the rule book) has no `Step:` item. `/my-workflow:setup-project` now ends its reply with the heading "Your next step:" and three fixed lines from `scripts/setup-project.mjs`: merge the pull request, open a new chat and say in one sentence what to build (with an example), and that Claude then leads through the 15 steps, with the main question page at step 5 (in both projects so far a first page came at step 0). Reason: in the first real test project (photo-cleaner, 19 Dec 2026) the owner finished the set-up and did not know what came next: the step map reached only Claude, and the set-up's closing line came after the pull request text with nothing about the road after it. The other three lessons of the report (a starter for step 0, a step for the set-up question cards, a "you say" table in the README) are not built.

## D-0035 Three copied skill lines are fixed after the prompt audit; the rest of its findings stay (2026-12-23)

By: owner, 23 Dec 2026, 05:56 IST, on the decision card "Fix the three checked skill lines now?": "Yes, fix the three".
Search words: prompt audit, doctor prompt-audit, readonly, read-only helper, Explore, how skill, delete old tests, DEEPENING, codebase-design, wizard, .env, secrets file, grilling, sub-agent for a fact, boosters, be thorough
`/doctor prompt-audit .` gave 16 findings; each was checked against the rules, the decisions and the place the line came from. Fixed: (1) `/how` starts the Explore helper and says "do not edit files"; the old setting `readonly: true` belongs to Cursor, and in a try in Claude Code the helper still had Edit and Write. (2) `skills/codebase-design/DEEPENING.md` keeps Matt Pocock's line on old tests and points to rules G01 and G02. (3) `/wizard` never opens a real `.env` file; its finished script looks there itself. Left as they are, among others: the helper that `grilling` starts for a fact (Matt's choice, so that a question round does not wait), Simplified Technical English everywhere (rule F09), the length numbers as guides (rule N10), and no lock on the unused Spec Kit skills (D-0021, D-0025). No rule changes. Case against: no harm from the three lines is on record, and the Explore helper starts without the project's `CLAUDE.md`.

## D-0036 A finished feature is done only at 9.5 out of 10 from the owner, Claude, Gemini and ChatGPT (2026-12-27)

By: owner, 27 Dec 2026, 03:43 IST: "AI, when it judges its own code work, it always uh, fails to do so. So we will always have a rating system in the end that will test our performance. It will be done by two things: AIs and me. AIs include you, Gemini, and ChatGPT." and "from 10, at least 9.5 is what needed to consider it done." And 27 Dec 2026, 03:46 IST, on the decision card "Must all four raters give 9.5, or is the average enough?": "All four, and merge it".
Search words: final rating, rating system, score, out of 10, 9.5, done, finished, Gemini, ChatGPT, second opinion, outside AI, own work, self-review, rating sheet, performance
Rule P15 holds the final rating, and step 13 of the step map names it. The owner set the raters, the scale, the 9.5, that it comes at the end, and that each of the four scores must reach 9.5, not the average. The rest is Claude's pick and stands under "Decisions to review". Reason: with an average, three kind scores can hide one real fault. Case against: scores of AIs jump from one try to the next, so one strict rater can hold up a good feature; that is why each low score must name what is missing, and the owner decides after two new ratings.

## D-0037 Before a release: a phone try, a backup and a way back; wider guards; the Design book (2026-12-27)

By: owner, 27 Dec 2026, 15:07 IST: "Yes to all five", to a list that showed each change as "today" and "after"; one of the five is not for this repository, and who builds a screen is D-0012.
Search words: release, preview, phone, private preview, backup, back up, undo, way back, roll back, live site, delete guard, rmdir, rd, del, Remove-Item, PowerShell, Windows, archive lock, script reads the archive, Design book, design-engine, everything-we-learned, Version 3 doc
(1) Step 12 of the step map: before visitors can see the site or app, the owner tries a private preview on their own phone; before every release Claude makes a backup and writes down how to undo it, and checks the live site right after. (2) The rule guard also stops `rmdir /s /q`, `rd /s /q`, `del /s /q` and `Remove-Item -Recurse -Force`, and every guard that reads shell commands reads Claude's PowerShell tool too (rule G04). (3) The archive lock reads the script that a command runs (rule F05). (4) Rule A02 names the Design book as the Design home. Reason: a fault is cheapest to find before visitors see it, a site with real customers needs a way back, and the owner works on Windows. Case against: a release takes a few minutes more, and a lock that reads scripts can stop a harmless one.

## Decisions to review

Doubts and everyday build decisions, one "Doubt:" line each, for a look back that the owner starts. The open lines come first. A closed line keeps its old words and ends with its reason: "Kept" means that the choice stays, "Done" that the work is finished, "Replaced" that a later text or change took its place.

### Open

Left open by the look back of 23 Dec 2026 (D-0031):

- Doubt: question 76 changes no file: `claude-handoff`, `grill-me`, `setup-matt-pocock-skills`, `teach` and `wait-what` stay on the menu; `teach` and `wait-what` fold into `/explain` when rule K02 is built. (D-0025)
- Doubt: change 1.2 makes the Stop hook test the builder's own worktree and rewrites the sentence of rule P13 that final plan question 47 ("the stop rule promises more than the hook does") had made true to the old hook. Question 47 asked for a true sentence, and the new one is true to the new hook; the owner's merge decides it. Not checked with a live helper: whether Claude Code names the worktree as the helper's `cwd`; if it names the main folder, the hook works as before. (D-0026)
- Doubt: change 6.7 writes the triage brief as an "Agent Brief" section of the ticket; `skills/setup-matt-pocock-skills/issue-tracker-local.md` still says comments go under a "Comments" heading. Both can live in one file; left as is. (D-0026)
- Doubt: answer 1 keeps the copied five-stops line in `agents/builder.md` and `agents/area-manager.md` for now: the helper-start hook is proved only in a real build; the lines can go once a build shows the hook's text reaching a helper. (D-0027)

The two checks of the photo-cleaner look back (D-0029), 22 Dec 2026:

- Doubt: the start check asks GitHub with `git ls-remote` and fetches nothing, so it says that a copy is old, not by how many commits. (D-0029)
- Doubt: it reads the test results with the tool `gh`. A computer without a signed-in `gh` gets one line that says the results were not read, in every new chat of a project that has GitHub tests. Case against: that line can become noise. (D-0029)
- Doubt: a commit with no test run on GitHub gives no line, because a branch without a pull request has none. So silence does not mean green. Main and this branch are always asked about; of other branches only red runs of the last week among the newest 100 runs are named. (D-0029)
- Doubt: the stop after three failed reviews works when the link check runs; the build skill now runs it before each new try. Nothing forces a chat that skips the build skill. (D-0029)

The fact-checked changes of the four audits (D-0030), 23 Dec 2026:

- Doubt: rule P07 and the plain words of rules P24 and P27 also said "type" for a flow skill, against the new words of rule K01; one word in each now says "start". Left as they are, because typing stays one of the ways: rule F12 ("each command to type"), the example of rule K01, `README.md`, `docs/tests/step-map-pass-list.md` and `docs/RULEBOOK-INVENTORY.md`. (D-0030)
- Doubt: the owner's page said that `node --test` "does not see" the tests of another tool "and stays green"; the build skill says it more exactly. Tried on Node 22.24 with vitest 5.1.2: it misses `c.spec.ts` and `d.test.tsx` and stays green, and it fails on `a.test.ts` and `b.test.js`, which are good tests. (D-0030)
- Doubt: the decision skill and the starter of the archive now say "the end of the file", as rule F05 and the guards do. The three headings of the archive stay, because rule F05 names them, so a new entry stands under the last heading. (D-0030)
- Doubt: the question page behind D-0030 is not in `docs/questions/`, where rule P26 wants it, because it also asks about other projects, which do not belong in this repository. The owner's words on this repository stand in D-0030. (D-0030)

The look back (D-0031), 23 Dec 2026:

- Doubt: this look back has no card (rule F21). The rule asks for the numbers that exist, and this repository has no tickets, review rounds or escalations to count; the numbers of the two projects belong to their own look backs. (D-0031)

The stop check (D-0032), 23 Dec 2026:

- Doubt: the red lines also hold the word "cancelled" (Claude's pick; the owner's card named only the green and the red line). Node counts a test that ran out of time there, with "fail 0" beside it, so without that word such a red run would pass as green. On Node 22 it did until now. (D-0032)

The way for an approved removal (D-0033), 23 Dec 2026, four picks of Claude:

- Doubt: a command that deletes a whole test file of main is now blocked at once, also with a reason. Before, the live guard let it pass and the replay blocked it at the merge. A file whose tests all went keeps their lines; vitest and jest call a file with no test an error (tried with vitest and jest on 23 Dec 2026), so it takes one `test.todo`, and the guard says so. (D-0033)
- Doubt: an approved test (rule G12) can leave a file before the reviewer's new look, in an edit that does nothing else, because the reviewer can only approve a file as it is. The replay keeps the pull request closed until then, and the next edit of that file waits for the reviewer. (D-0033)
- Doubt: a test is read by its brackets, and its lines must also be indented in the usual way. Where the two do not agree, its removal stays blocked: code that is not indented in the usual way, more code behind the end of the test in the same line, a test that holds another test, or a text in backticks inside which the test could already end. Tried with one test in each of 1,448 test files of open projects and our own: 34 removals stayed blocked, all in the tests of a test tool (vitest), 28 of them tests that hold another test or the text of one. (D-0033)
- Doubt: a test with no `expect` or `assert` of its own (its checks stand in a helper function) can still go without a line, as before: the guard counts checks, not tests. The register of the reviewer sees it, once the reviewer has approved the file. (D-0033)

The step in the top line (D-0034), 23 Dec 2026:

- Doubt: `Step:` and `Needs you:` can say the same thing (for example at step 5: "you next: type /my-workflow:grill-with-docs or say yes" and "Needs you: yes, start the grill"). Both stay: `Step:` is the road, `Needs you:` is what blocks the work now; one may be merged into the other at a look back if the top lines feel long. (D-0034)
- Doubt: the example sentence in the set-up's closing lines is a photo app (the test project of 19 Dec), the same in every project; it shows the size of one sentence, not what to build. (D-0034)

The final rating (D-0036), 27 Dec 2026, picks of Claude:

- Doubt: only a finished feature is rated, at the end of step 13; work of bug tickets only, or smaller than a ticket, is not, because the owner has to carry the sheet to Gemini and ChatGPT by hand each time. (D-0036)
- Doubt: after two new ratings below 9.5 the owner decides, as rule P16 does for the deep review, so that a feature cannot go round for ever. (D-0036)
- Doubt: no program checks the scores; the saved sheet is the proof. (D-0036)

The release steps, the guards and the builder of a screen (D-0037, D-0012), 27 Dec 2026, picks of Claude:

- Doubt: a ticket that Opus builds from the start gets 3 tries at high effort, then the owner. The owner did not name the number; 3 is the number of tries after which the link check asks for a new idea (D-0029). (D-0012)
- Doubt: the archive lock sees the archive when the script names it as a file. It does not see a name that the script puts together, a script that opens every file of a folder, a list in another file or an imported file. In a script that git already holds, only the lines that are new since the last commit count, so that a project's own check on the archive still runs. (D-0037)
- Doubt: the starter's deny list gets no PowerShell line. Anthropic's tools page says that on Windows with Git Bash a scoped Bash deny rule turns the PowerShell tool off, and that a scoped PowerShell rule keeps it on; so such a line could switch on a tool that is off today. The guard covers the tool where it is on. (D-0037)
- Doubt: rule A02 is in a public repository and names two private ones; a reader without access sees only their names. (D-0037)

### Closed

The questions on the guards that waited for the owner, 23 Dec 2026:

- Done (23 Dec 2026, D-0032): the stop check does not know the output of newer Node versions. Tried with Node 24.24: `node --test` ends with "ℹ pass 1", and `scripts/stop-check.mjs` says that the report "does not quote green test output", so on such a computer it holds a builder once for nothing. The owner's PC is one: the first build there quoted "ℹ pass 21" (photo-cleaner `.scratch/photo-coach/issues/03-coach-remembers-lessons.md:26`). Pick: teach it that line, and the line "ℹ fail" with it, so that a red report cannot pass, in a guard pull request of its own. (D-0030) Reason: built as picked, in a guard pull request of its own (`scripts/stop-check.mjs`, `scripts/stop-check.test.mjs`).
- Done (23 Dec 2026, D-0033): rules G01 and G02 let a test go on the owner's yes, with a `test-guard-reason:` line, but the test guard has no such way. Tried: a test taken out, with a reason of nine words in its place, is blocked ("removes assertions"). A whole test file deleted with the reason in the command passes the live guard, but the replay on the pull request blocks it ("empties a test file"). So a removal that the owner approved cannot be merged. Pick: let a test go only when a line with its title and a reason stands in its place, and every test that stays keeps all its checks; in a guard pull request of its own. (G02) Reason: built as picked, in a guard pull request of its own (`scripts/removed-tests.mjs`, used by `scripts/guard-tests.mjs`, `scripts/guard-reviewed-tests.mjs` and `scripts/replay-guards.mjs`).

At the look back of 23 Dec 2026 (D-0031), 37 lines. "Both projects" are the two projects built with this rule book so far; photo-cleaner is one of them, and a path after its name is a path in that project. A line number is the one of that day (here commit 1e89cc6, photo-cleaner commit 181c49c).

- Kept (23 Dec 2026, D-0031): `/improve-codebase-architecture` and `/setup-matt-pocock-skills` (`SKILL.md`, `domain.md`) also pointed at `docs/adr/`; they now point at `docs/DECISIONS.md` so that no skill looks for a folder that no longer gets made. (D-0017) Reason: both projects keep every decision in `docs/DECISIONS.md` (photo-cleaner `docs/DECISIONS.md:3`: next is D-0031), and neither has a `docs/adr/` folder. The skills point there: `skills/improve-codebase-architecture/SKILL.md:15`, `skills/setup-matt-pocock-skills/domain.md:9`.
- Kept (23 Dec 2026, D-0031): our old template (Learning Notes `docs/features/_TEMPLATE.md`) was not read again, because the owner put old projects out of scope; the headings of the Change in progress form come from the rule book lines that name what the template gave (P05, P07, D-0006). (D-0019) Reason: both projects filled the form with these headings (photo-cleaner `docs/features/photo-coach.md:11` to `:92`).
- Kept (23 Dec 2026, D-0031): Matt's "check with the user that these seams match" is dropped; the read-back is the owner's yes (rule P07: two planning stops only), and the seams are written in the box for the reviewer. (D-0019) Reason: both specs name their test seam in the box (photo-cleaner `docs/features/photo-coach.md:56`), and the owner started the spec after the read-back (the same file, `:3`).
- Kept (23 Dec 2026, D-0031): Matt's "Further notes" and our "On the iPad later" line: "Further notes" stays; "On the iPad later" is a Learning Notes line and is not in the universal form. (D-0019) Reason: still true: the iPad line belongs to one parked project (rule N06), and both specs had "Further notes" (photo-cleaner `docs/features/photo-coach.md:92`).
- Done (23 Dec 2026, D-0031): the build skill has not run end to end on a real project yet; the PC test is `docs/tests/build-skill-pass-list.md`. (D-0022) Reason: it has run on two real projects, 17 tickets in all (photo-cleaner pull request 5: the ten tickets in `.scratch/photo-coach/issues/`).
- Done (23 Dec 2026, D-0031): pull request 36 was merged without the 20-minute PC test in `docs/tests/build-skill-pass-list.md` (owner, 17 Dec 2026, about 10:54 IST, by voice: "Complete whatever pending task is here and merge whatever that is built"); a worktree or guard problem on Windows shows only then. (D-0022) Reason: six of photo-cleaner's ten tickets were built and merged on the owner's Windows PC on 20 Dec 2026 (its pull request 5), three of them at the same time on their own branches (tickets 02 to 04), and no worktree problem is on record. The one Windows fault that showed, the line ends, is repaired with tests (pull request 46).
- Replaced (23 Dec 2026, D-0031): setup cards are exempt from the problem, today and after; they show the skill's own default and the owner's answer side by side instead. Go and reopen cards keep the problem, today and after, as the approved 18 Dec sample's go card does. (D-0024) Reason: the text of D-0024 says it now (`docs/DECISIONS.md:155`).
- Replaced (23 Dec 2026, D-0031): the reopen card stays as a fourth kind (a decided question brought back by a real problem, rule F05) beside choice, go and setup; it carries the "decided before" box like a go card, but offers a real choice. (D-0024) Reason: the text of D-0024 names the reopen card now (`docs/DECISIONS.md:155`).
- Kept (23 Dec 2026, D-0031): the "Something else. Say it below." option is gone; the answer box takes another answer, so the three option places hold only real ways. (D-0024) Reason: where no option fitted, the owner answered in free words (photo-cleaner `docs/DECISIONS.md:176`: question 7 was answered that way, `:105`).
- Kept (23 Dec 2026, D-0031): a card needs at least two options; the check fails one option or more than three. (D-0024) Reason: the check passes all 36 cards on the five question pages of the two projects (photo-cleaner `docs/questions/`: three pages, 18 cards; run again on 23 Dec 2026 with `scripts/check-question-page.mjs`).
- Kept (23 Dec 2026, D-0031): a word-list term counts as real when it is a file or folder in the project or the plugin, a skill folder, or a word written in the plugin's `RULEBOOK.md`, `PRINCIPLES.md` or `README.md`, or the project's `GLOSSARY.md`, `docs/GLOSSARY.md`, `CLAUDE.md` or `README.md`. A real everyday word that none of these hold (for example "thread") fails; write the real file or skill instead. (D-0024) Reason: the same five pages pass (`scripts/check-question-page.mjs`, run again on 23 Dec 2026); no real word was refused on record.
- Kept (23 Dec 2026, D-0031): the bare-count and old-text warnings are simple word patterns; they miss some cases and flag a few fine ones. They warn only and never fail a page. (D-0024) Reason: they only warn (`scripts/check-question-page.mjs:17`), and they held no page back: photo-cleaner `docs/questions/look-back-22dec.html` has two warnings and passes.
- Kept (23 Dec 2026, D-0031): Claude's pick (the go list): the real-names line and the Feynman line live in `PRINCIPLES.md`, and rules A02, P07 and K02 point to them; the case against: one more file to open. (D-0024) Reason: the note at the start of each chat names `PRINCIPLES.md` (`scripts/step-map.mjs:194`), and no new complaint about made-up names or hard words is on record.
- Kept (23 Dec 2026, D-0031): this entry is D-0025, not D-0024, because pull request 4 (lesson G) already uses D-0024; the "Next number:" line says D-0026. (D-0025) Reason: a record; the numbers have run on without a clash (D-0025 to D-0031 in this file).
- Kept (23 Dec 2026, D-0031): the work-skills menu still lists the skills of the "Not for the build workflow" note, because the menu script lists every work skill; the note under the menu wins. Making the script leave them out would change its test, so it is a later change. (D-0025) Reason: on record, none of these skills was suggested to the owner in either project; the note under the menu was enough (`RULEBOOK.md:882`). One page names two of them, only in a comparison (photo-cleaner `docs/questions/look-back-22dec.html`).
- Kept (23 Dec 2026, D-0031): `perfect-docs` is an advice skill that loads by itself when its description fits; with no lock (D-0021) the note cannot stop that, it only stops Claude from suggesting it. (D-0025) Reason: it started in neither project on record, and D-0021 settles that these skills get no lock (`docs/DECISIONS.md:133`).
- Kept (23 Dec 2026, D-0031): the full text of the three principle skills (question 89) comes from Lauren Tan's pstack at `cursor/plugins` commit 7314f72, the newest commit that `skills/_licenses/pstack/NOTICE-skills.md` cites; today both `michael-denyer/pstack-claude` and `cursor/plugins` main carry the cut text. Our front matter (`user-invocable: false`) stays. (D-0025) Reason: a record of where the text comes from (`skills/_licenses/pstack/NOTICE-skills.md:9`).
- Kept (23 Dec 2026, D-0031): in the build skill the rule titles are one list under "Words", not beside every rule number, so the steps stay short; `agents/reviewer.md` puts the title beside the first mention of each rule. (D-0025) Reason: the skill ran in both projects, and no mixed-up rule number is on record (the list: `skills/build/SKILL.md:24`).
- Kept (23 Dec 2026, D-0031): step 6 of the step map now names `/my-workflow:in-your-own-words` (its read-back mode), as question 86's example says. (D-0025) Reason: both projects made the read-back at this step (photo-cleaner `docs/notes/photo-coach-read-back.md:1`), and the owner went on to the spec after it (`docs/features/photo-coach.md:3`).
- Kept (23 Dec 2026, D-0031): the project starter `templates/project/docs/DECISIONS.md` also gets "Next number: D-0001", so a new project has the line from the start. (D-0025) Reason: both projects number their decisions in order, and no number is used twice (photo-cleaner `docs/DECISIONS.md`: D-0001 to D-0030).
- Kept (23 Dec 2026, D-0031): the to-spec fill guide (question 97) gets lines for Problem and Solution (one line), Security check and Out of scope; "Further notes" gets none. (D-0025) Reason: both specs had these parts (photo-cleaner `docs/features/photo-coach.md:11`, `:15`, `:82`, `:86`).
- Kept (23 Dec 2026, D-0031): the ticket template keeps `Status: ready-for-agent` (question 98): it is a status word that the build pass list uses, not a tracker link. (D-0025) Reason: all 17 tickets of the two projects started with this status or with `claimed`, the next one, and ended as `resolved` (photo-cleaner `.scratch/photo-coach/issues/`, line 3 of each file).
- Kept (23 Dec 2026, D-0031): the seven skills of question 99 with a new description (`blast-radius`, `how`, `principle-build-the-lever`, `principle-sequence-verifiable-units`, `wizard`, `unslop`, `principle-model-the-domain`) are changed in place, because a description cannot carry a "local line" mark; the other four (`research`, `grilling`, `prototype`, `codebase-design`) get a local line. (D-0025) Reason: a record (pull request 42); the audits found no harm from the skill descriptions on record.
- Kept (23 Dec 2026, D-0031): change 1.1 keeps a comment in the fingerprint (without its white space), as before, so a changed comment in a reviewed test still counts as a change; a regex literal with a quote inside can still mis-pair quotes, the same weakness as the bracket finder. (D-0026) Reason: photo-cleaner holds 279 approved tests (`.claude/reviewed-tests.json`), some of them with such lines (`tests/checker-gaps.test.mjs:34`), and its guard replay is green (its pull request 5). The one fault that showed, the line ends, is repaired (pull request 46).
- Replaced (23 Dec 2026, D-0031): change 2.2 writes rule A01's five stops in four places (rule A01, the build skill, `agents/builder.md`, `agents/area-manager.md`); the copies can drift. A hook at a helper's start would be stronger, but it is a new mechanism and was not checked against Claude Code's hook documents. (D-0026) Reason: the hook at a helper's start was built the same day (pull request 44, `scripts/helper-start.mjs`); the copied lines have their own open line above.
- Kept (23 Dec 2026, D-0031): change 6.2 puts the project heading at the top of `README.md`; no answer names the file (Claude's pick, from the plan and step 6 of `/my-workflow:setup-project`). (D-0026) Reason: both projects have it there (photo-cleaner `README.md:5`, `:28`), and step 0 of the map names the file now (`RULEBOOK.md:24`).
- Kept (23 Dec 2026, D-0031): change 7.3 also explains `<my-workflow>` in `skills/setup-matt-pocock-skills/issue-tracker-local.md`, which used it the same way; the plan named only `to-tickets`. (D-0026) Reason: a record (`skills/setup-matt-pocock-skills/issue-tracker-local.md:13`); no trouble from it.
- Kept (23 Dec 2026, D-0031): change 4.2 got four extra attack cases that must stay blocked (`sed -i -e`, `sed -i` on a ticket and a test together, `perl -pi -e`, `sed -i -f`), and change 5.2 one (a grep that excludes the archive and also names it as a file). (D-0026) Reason: the cases stand in `scripts/sandbox/attack-hooks.mjs:201` to `:220` and `:964`; they caused no wrong block in the two projects on record.
- Kept (23 Dec 2026, D-0031): the dated `CHANGELOG.md` entry, `docs/STATE.md` and these lines are in the Part 7 commit, not spread over each part's commit. (D-0026) Reason: a record (pull request 43); nothing rides on it.
- Kept (23 Dec 2026, D-0031): the question page `docs/questions/rule-book-plan-18-dec.html` was made by following the question skill's steps by hand (it is the owner's own ask in this thread); its two setup questions were not asked again, because the owner's message named who the page is for and what he needs back (the ten questions of Part 8). (D-0026) Reason: a record (pull request 43); it happened once.
- Done (23 Dec 2026, D-0031): question 1 offers a hook at a helper's start (Claude Code's SubagentStart, read on code.claude.com/docs/en/hooks on 18 Dec) as Claude's pick; the plan did not know this hook. Not built. (D-0026) Reason: the owner said yes, and the hook was built the same day (pull request 44, `scripts/helper-start.mjs`).
- Kept (23 Dec 2026, D-0031): question 8's suggested meanings come from the older project instruction text that this chat saw at its start ("done" examples and "must never happen" lines); the closed archive and the old projects were not read. (D-0026) Reason: a record of a source (`docs/questions/rule-book-plan-18-dec.html`, question 8).
- Kept (23 Dec 2026, D-0031): `CLAUDE.md` gets the map line for `docs/questions/`, which existed without one (rule P29). (D-0026) Reason: both projects carry the same map line (photo-cleaner `CLAUDE.md:36`; here `CLAUDE.md:15`).
- Done (23 Dec 2026, D-0031): answer 2's six new first sentences are Claude's words; the owner reads them in the pull request, and the merge is his yes. (D-0027) Reason: pull request 44 is merged.
- Replaced (23 Dec 2026, D-0031): answer 4: after the owner creates the repository with a README, the work branch starts from `origin/main` and the local setup commit is brought over with `git cherry-pick`, because GitHub cannot open a pull request between two unrelated histories. (D-0027) Reason: since 19 Dec 2026 the owner's repository comes first and the set-up follows, so nothing is moved with `git cherry-pick` (pull request 45); a test holds the new order (`scripts/docs.test.mjs:100`).
- Replaced (23 Dec 2026, D-0031): answer 5: the build skill's final report asks the owner to make "replay / replay" a required check; Claude cannot change a ruleset. (D-0027) Reason: since 19 Dec 2026 the build skill asks for it only where GitHub offers rulesets for the repository (`skills/build/SKILL.md:62`, pull request 45).
- Kept (23 Dec 2026, D-0031): answers 6 and 10 need no change: folder-wide searches stay allowed, and every `git clean` stays blocked with the message from pull request 43. (D-0027) Reason: neither project needed `git clean`: it stands only in the deny list of the settings file (photo-cleaner `.claude/settings.json:43`).

Before that:

- Replaced (18 Dec 2026, D-0024): the word limit is 150 words a card, Claude's call from the sample card's "about 130"; the drawing's own labels and the folds are not counted. (D-0023) Reason: the owner removed the cap (question 66); the check only reports the count.
- Kept (18 Dec 2026, D-0024): the two setup questions are asked in one short chat message, not on a card page, because the page is built from their answers. (D-0023) Reason: still true; each now shows the skill's own default next to the owner's answer (question 70), and a setup card on a page has its own shape.
- Kept (18 Dec 2026, D-0024): the check reads the markers of the skill's own template (`data-card`, `data-colour`, `data-purpose` and the others), not any HTML page; a page not made from the template fails with "no question card". (D-0023) Reason: still how the check works; lesson G added markers (`data-words`, `data-lose`, `data-ways`, `data-format`, `data-ask`).
- Kept (18 Dec 2026, D-0024): "one meaning per colour" is checked from the legends: each fill used in a picture with two or more fills is named in its legend, and one colour has one meaning on the whole page. Colours outside the legends (the red problem mark, the blue pick) are not checked. (D-0023) Reason: no answer changed it.
- Replaced (18 Dec 2026, D-0024): the card keeps the sample card's second fold, "Details for Claude (you can skip this)", for the purpose line, the "Already decided" line, "in your own words" and the four sources; "Explain this" holds the simple story and the exact line, as rule A02 says. (D-0023) Reason: the sources moved to their own closed fold, "Compare the ways" (owner, 14:24); the details fold keeps the purpose, the "Already decided" line and "in your own words".
- Done (18 Dec 2026, D-0024): in the run with the skill the Matt, pstack and Anthropic lines said "no rule found" without reading those sources; the skill now says to read them in the chat first. Not run again. (D-0023) Reason: question 71; each "Compare the ways" row must name what was read or say "not read, because ...", and the check fails it otherwise. The skill itself has not been run again end to end.
- Kept (18 Dec 2026, D-0024): the hand-drawn pictures vary in quality; the second sample picture has a floating label. The check cannot judge a drawing; the owner judges it on the page. (D-0023) Reason: still true; a repeated picture is Claude's call too (question 67), never a check failure.
- Done (23 Dec 2026, D-0030): the guard replay reads every changed file as one whole Write, so it blocks even a pure append to the archive that rule F05 asks for. The owner chose to approve only this one change (decision card, 19 Dec 2026, 10:00 UTC): the newest commit of pull request 45 carries the "guard-change-approved:" line of rule G14. The same block comes back at the next changed decision, until the replay learns an append. (D-0028) Reason: the replay has learned it (pull request 48): an entry added at the end passes, and every other change of the archive stays blocked.
