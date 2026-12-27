# Archive

**Closed. Do not read or use this file unless the owner asks to check old decisions.** Nothing here is true today. Today's decisions are in `docs/DECISIONS.md`; today's rules are in the rule book and `CLAUDE.md`. Add to the end of a section only; never edit or delete an entry. Start every entry with `OLD:`.

## Old decisions

### OLD: Rule book fix: the owner's answers (the whole old answers file `docs/questions/rule-book-fix-answers.md`, moved here on 18 Dec 2026, final plan question 14; its still-true answers are D-0001 to D-0023 in `docs/DECISIONS.md`)

OLD: Page: `docs/questions/rule-book-fix-questions.html` (artifact: https://claude.ai/artifact/CdEtgBixScJpNjk8Fzb3hE). Copied the same day (rule A02).

OLD: Owner, 15 Dec 2026, 23:15 UTC, pasted from the page:

OLD: 1. Step order: "Something else (see my words)". Owner, 15 Dec, 23:18 UTC: the first map was wrong (no planning first, not our path); asked for a fact-checked map with depth, one line per step and the skills between steps. New map: `docs/questions/step-map.html`. Waiting for the answer on it.

OLD: 2. Explore: "A written rule now; a guard only if the test shows a code edit while exploring".

OLD: 3. Test: "Yes: test in a small throwaway project with a pass list, then merge as version 1.1".

OLD: 4. Route map (owner, 16 Dec 2026, 16:17 UTC, by voice, thread "Design one route map for the workflow"): add three small things to this pull request: one "Skill:" word on each step line of "The steps in order"; in rule P27 "If a step may not fit the project, ask 'Next step is X, do we need it?', skip it on a no, and log the skip"; in rule P27 "If a better path shows up, suggest it in one line; otherwise follow the map". Keep rule K01's lock on the 8 flow skills only. Do not merge. Still open: whether "one main Claude" means the guide only or also no helper builders in the build step (rule P24); the owner answers separately.

OLD: 5. One main Claude (owner, 16 Dec 2026, 16:23 and 16:24 UTC, by voice, same thread; answers the open point of answer 4): one Opus manager decides, plans and runs everything; it is the owner's single chat and the guide on the route map. It decides job by job whether to do a piece itself or hand it to helpers, with a clear brief (the job card). Helpers do hands-on building that needs less judgement; work tangled across many parts the manager keeps. For a big task the manager may hand whole parts to Opus sub-managers; each runs its own Sonnet builders and sends back only a short result, so the main chat's context stays small (its smart zone). Builders stay Sonnet by default, almost always (correction, owner, 16 Dec 2026, 18:38 UTC, by voice: "multiple Opus" meant sub-managers, not Opus builders). Roles (owner's yes, 16 Dec 2026, 18:39 UTC, by voice): the main Opus is the product manager: it talks with the owner, plans and decides, and keeps its own context as small as possible. Under it, Opus managers each run their own Sonnet builders (and may split further for a very big job). Each layer sends up only a short result. Advice: every handoff can lose a detail, so extra layers only for big jobs; each manager hands work down as a clear job card, not a loose chat message. Speed and great results matter more than token cost. Checks stay as already decided. Write this as advice for the Opus manager, not a fixed rule: no set numbers or levels; the manager uses its own judgement each time. Reword rule P24 ("starts at three") with the fewest words. Rule M01 is reworded only where it fixed when a helper starts ("A planned ticket still goes to a builder", "Start a helper only when ..."); "Builders are Sonnet" stays. Add to pull request 15. Do not merge.

OLD: 6. Role briefs (owner's yes, 16 Dec 2026, 18:46 UTC, by voice): add three short role briefs as a draft (advice, not fixed rules; nothing merged), merged into what exists. Product manager (Opus, the main chat), area manager (Opus, one per area) and builder (Sonnet), in the owner's words; "These are the basics; you may go beyond them whenever it gives the owner a better result" (a builder only within its card). The product manager picks only the roles a project needs. Where: the product manager brief in rule P24; the other two in `agents/area-manager.md` and `agents/builder.md`, which rule P24 points to.

#### OLD: Test run 1 (owner, on the PC, 17 Dec 2026, 00:33 IST): FAILED

OLD: No step map at chat start; Claude built the button straight away and wrote a made-up step name. Root cause: the hooks' "am I the main script?" check never matched a Windows path, so the step-map hook printed nothing. Owner, by voice: "fix it", check every script for the same fault, add a test with a Windows path, do not merge.

#### OLD: Other answers of 16 Dec 2026 (record only; nothing is built)

OLD: These answers do not belong to pull request 15, but this file is the only decision record in `my-workflow` today, so they are copied here the same day (rule A02). Answers 7 to 9 were given earlier on 16 Dec and were found only in chat; answers 10 to 14 come from the owner's message of 16 Dec, 18:36 UTC, by voice.

OLD: 7. Rule P05, the shared box (owner, 16 Dec, thread "Discuss rule P05 own to-spec"): one blank "Change in progress" form lives once in the plugin, with few headings. Each project keeps its own quality list in its own folder; the form only points to it. Adds to rule N07; no clash. Second answer, same thread: drop the tasks table (tickets are the only job list); scenarios keep their names and words and move into the "Change in progress" box as proof lines; the "3 to 5 scenarios, one goes wrong" rule moves into the box. Not built.

OLD: 8. Pull request 17, the dashboard (owner, 16 Dec, question 3): close it unmerged. The dashboard was for a separate Claude Duet project, not this repository. No rule change, nothing moved; ignore it from now on.

OLD: 9. Doubts during a build (owner, 16 Dec, 14:39 and 14:40 UTC, question 4): no weekly reminder. `/retro` stays, and only the owner starts it (correction, owner's addendum, 16 Dec, 19:09 UTC). In planning, Claude asks the owner directly. In building, Claude decides freely inside the specs and the rules and keeps going; the owner does not need to see those decisions. Claude never contradicts an owner decision. Every everyday build decision is still logged in "Decisions to review", for a later retro that the owner starts; these lines are not shown at check-in. Only a doubt that goes against a rule, or that the rules cannot settle, waits for the owner's approval; on the owner's return Claude shows only those waiting doubts. This replaces D19's "take the safest option, log it and carry on" for such doubts. Still to change, each on the owner's yes: rule F07, rule A01 ("There are no other stops") and `PRINCIPLES.md` line 41.

OLD: 10. Folder layout, Pick 1 (owner, 16 Dec, 15:08 UTC): yes, with six default files in every project: `CLAUDE.md` (the project name and the map), `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/IDEAS.md` and `docs/STATE.md`. `.claude/settings.json` is not a default file: it is made only when needed, with one map line. Not built.

OLD: 11. (A) Why the decision check missed (owner, 16 Dec, 18:36 UTC): no to a new answer book that logs every answer (finalised decisions are already recorded; logging everything would mean thousands of lines), and no to a stop check that holds back replies. The owner points out contradictions. Nothing is built.

OLD: 12. (B) Open question 5, the Obsidian app notes: yes, move the 9 Obsidian app notes out of the Version 3 doc's "App behaviour" tab into the Obsidian project's own files (feature pages, `docs/DECISIONS.md` or `docs/IDEAS.md`). No rule book change.

OLD: 13. (C) Folder layout, Pick 2, kept light: every project has its own GitHub repository, and the repository is the project, so there is no separate "select a project" step. `CLAUDE.md` has a `Project: <name>` line, and every chat, in cloud sessions and on the PC, starts by saying which project it is in (for example "Working in ARIA"). With no project repository chosen, a chat is a scratch session that saves nothing anywhere. Not built.

OLD: 14. (D) One repository per project: every project, Obsidian included, gets its own GitHub repository. Not built.

OLD: 15. (E) The settings file (owner, 16 Dec, 18:54 UTC, by voice, after discussion): not the per-computer version. One safety list per project, and only one. Each project repository has its own `.claude/settings.json`, copied once from the plugin's starter template when the project starts; after that, the project's own file is the only list that counts. No hidden master list in `~/.claude/settings.json`, because two lists that can disagree are confusing and the owner cannot see a hidden one. So `.claude/settings.json` goes back into the default set: seven files, not six (changes answer 10). Keep the file name (Claude Code needs it), but in the rules and the setup guide call it "the safety lock (the settings file)". Downside accepted: improving the list later means updating each project. Done in this pull request: rule I08 and `README.md` (lines 22 and 48); rule F02 already matched and is unchanged.

OLD: 16. Obsidian repository (owner's handoff, 17 Dec 2026 IST, 16 Dec 19:08 UTC, by voice): the public repository `github.com/priyanahubadhana/obsidian` is created and empty; the owner pushes it from `C:\claude\obsidian` on the PC. No secret scan before that push (owner's choice). The 9 app notes of answer 12 go there.

OLD: Still open (owner's addendum, 16 Dec 2026, 19:09 UTC): nothing. The one item left here, the M01 cost test, is dropped by answer 30.

OLD: **Answer 30. The M01 cost test is dropped** (owner, 17 Dec 2026, about 06:28 IST, by voice, via the control panel). It is not an open question. In the owner's words: his earlier tests showed no quality difference between Opus and Sonnet builders when the instructions are right; Sonnet builders do not fail at building; Anthropic recommends this too; an Opus manager that delegates well to Sonnet builders is more effective in total. This matches rule M01 (Sonnet builders) and answer 5. Lesson (owner): fact-check a pending item against the decided answers before proposing it. Written here, in place of the open item, so that it does not clash with answer 29 (pull request 30); it is numbered after answer 29.

OLD: 17. Role-brief extras (owner, 16 Dec, 19:11 UTC, by voice): keep both lines Claude added to the draft role briefs, "tests first" in `agents/builder.md` and "The reviewer's check (rules P15 and M01) still runs" in `agents/area-manager.md`, because they come from rules already decided.

OLD: 18. Not an owner decision (owner, 16 Dec, 19:11 UTC, by voice): the line "after the freeze, a new rule comes only from a test that went wrong" is not the owner's. Claude wrote it in the goal line of the 15 Dec brief. It is not a decision; do not cite it as the owner's.

OLD: 19. Learning Notes repository description (owner, 16 Dec, 19:14 UTC, "fix it"): done on GitHub. The description now reads "Learning Notes App"; "(private)" is removed, and the repository stays public on purpose.

OLD: 20. Rule book 1.1 PC re-test (owner, 17 Dec 2026, about 02:35 IST, control-panel note): passed on Windows. The step map printed with "Current step: not set"; Claude started at step 0, kept `STATE.md` current, ran "Already decided" twice and reached the grill offer. Export: `C:\Users\pc\Downloads\step-map-demo2\2026-12-17-020743-*.txt` (on the owner's PC). Pull requests 15 and 20 are merged; old branches are kept.

OLD: 21. Obsidian repository pushed (same note): `master` from `C:\claude\obsidian` to `github.com/priyanahubadhana/obsidian` (1,990 commits); the five side branches stay local. Owner: there were no private notes, because the app was new.

OLD: 22. Build 5, `/setup-project` (owner's decision, same note): it runs on auto only, with no "do it yourself" question. Auto setup rules, owner's yes: (a) only add missing files, never overwrite; (b) only the seven default files plus the `Project:` line; (c) stay inside one project folder; (d) copy the safety lock from the plugin starter, never link it; (e) project-only things (the quality list, tool picks) stay blank for the owner; (f) end with one list: created, and skipped because it already existed. Not built.

OLD: Doubt (for the look back the owner starts): in the PC re-test, Claude's first reply proposed skipping several steps at once, instead of asking about one step at a time ("Next step is X, do we need it?") with a one-line better path, as rule P27 says. Reviewed at the 17 Dec look back: kept.

OLD: 23. Build 4, rule P28, passed the PC test on Windows (owner, 17 Dec 2026, about 03:07 IST, control-panel note): the node line printed "Working in Demo notes page"; in `project-demo3` the first reply to "hi" opened "Working in Demo notes page"; in an empty folder (`scratch-test3`) it opened "Scratch session: save nothing." Pull requests 22 and 23 each had a CHANGELOG clash; the owner fixed both in the GitHub editor, keeping both sections. Pull request 23 is merged.

OLD: 24. Project name (owner's yes, same note): keep "my-workflow" as this repository's project name (one repository per project). This settles the build 4 Doubt line in `CHANGELOG.md` about the name.

OLD: Doubts from build 5 (17 Dec 2026; decided by Claude inside the rules, for the look back the owner starts):

- OLD: Doubt: `/setup-project` adds the `Project:` line to an existing `CLAUDE.md` that has none (under its first heading, keeping the file's line endings). Rule b) names the line; rule a) forbids overwriting. Read as: adding one line is not an overwrite. Nothing else in an existing file changes. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: a folder with no `.git` gets no files, because rule P28 says a chat outside a project repository saves nothing. The owner runs `git init` or clones first. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the new `docs/STATE.md` starts at "Current step: 0 Project heading", because the step map says new work starts at step 0. P29 is listed on step 0's rules; the step's "Skill:" word stays "none". Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: `my-workflow` itself has only four of the seven files (no `docs/DECISIONS.md`, `docs/IDEAS.md` or `docs/STATE.md`; its decisions live in this file). Not changed in build 5; running `/setup-project` here is the owner's call.
- OLD: Doubt: on the owner's PC the skill tried to commit where git had no user name or email, and the commit failed (PC test, 17 Dec 2026, about 03:55 IST). The skill could check `git config user.name` and `user.email` first and tell the owner. No new rule. Done in answer 26. Done (marked at the 17 Dec look back, final plan question 17).

OLD: 25. Build 5, rule P29 and `/setup-project`, passed the PC test on Windows (owner, 17 Dec 2026, about 03:55 IST, control-panel check): every item in `docs/tests/setup-project-pass-list.md` passed. The chat did not ask before running the skill; it created the 6 missing files and skipped `README.md`, which still said "my own readme"; nothing outside the test folder changed; the safety lock is a real copy, not a link; the second run created nothing and the chat opened "Working in setup-test"; the quality list and tool picks were blank. The test folders are deleted. The project chat fixed the 2 merge clashes in pull request 25, keeping both sides. Pull request 25 is merged by the owner (`main` 74c1b4f, about 04:14 IST).

OLD: 26. Five skills save in the right place (owner's yes, 17 Dec 2026, about 04:29 IST, by voice, via the control panel; list in the project files, `five-skills/LIST.md`): `/handoff` and `/claude-handoff` rewrite `docs/STATE.md` (rule F12); `/domain-modeling` and `/grill-with-docs` write decision notes into `docs/DECISIONS.md` (rule N08); `/to-spec` writes the Change in progress box on `docs/features/<feature>.md` (rules P05, P06); `/research` saves in `docs/notes/` (rule P27); `/to-questionnaire` saves in `docs/questions/`, with a map line (owner's pick of the folder). Also the git user.name and user.email check in `/setup-project`. Not in this build: the M01 cost test; the full P05 copy of `/to-spec`; the A02 card format for `/to-questionnaire`.

- OLD: Doubt: `/claude-handoff` now seeds the background agent with the whole `docs/STATE.md`, not a separate summary; a long state file makes a long first prompt. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: `/improve-codebase-architecture` and `/setup-matt-pocock-skills` (`SKILL.md`, `domain.md`) also pointed at `docs/adr/`; they now point at `docs/DECISIONS.md` so that no skill looks for a folder that no longer gets made.
- OLD: Doubt: `/to-questionnaire` still writes Matt's Markdown form; for questions to the owner the skill now says the page is HTML in the same folder (rules A02, P26), but it does not make the card page yet. Closed by answer 36 (17 Dec 2026).

OLD: 27. The decision file holds only today's answers; old ones go to a closed archive (owner, 17 Dec 2026, about 05:50 to 06:03 IST, by voice, via the control panel; "Do it", about 06:02 IST). (1) `docs/DECISIONS.md` holds only the decisions that are true today. Each has a number, a date, a "By:" line (the owner's own words, or "Claude's pick"), a "Search words:" line and a one-line reason. A changed decision is fully replaced there, in place. The decision check searches only this file. (2) One archive, like a trash can that is never touched unless the owner asks, with three sections: old decisions, old design principles, old rules. Add only; never edit; nothing is thrown away. (3) A label at the top of the archive: do not read or use it unless the owner asks to check old decisions. "OLD:" at the start of every archived item. One map line in `CLAUDE.md` saying the archive stays closed unless the owner asks. (4) "Let's add it to the lock": reading the archive needs the owner's permission, in the safety lock and in the existing guard hooks (a separate pull request). (5) No splitting decisions by topic. (6) Scope: only the plugin and new projects. Old projects (Learning Notes, video editor, Obsidian, Skill Lab, ARIA) are not touched or audited. (7) This replaces the "Replaced by ADR-NNNN" way of answer 26 (its Doubt line is removed). It does not sit next to it. Why the change from the 26 Oct plan (DECISIONS as a never-edited history, with "which entry it replaces"): in October `CLAUDE.md` was the file of today's rules and DECISIONS was the history. Since the 14 Dec decision check, DECISIONS is the file that Claude searches. An old answer left there can be found and followed. Both October goals stay: the old version is never lost (the archive and git), and Claude reads only today's answers.

- OLD: Doubt: every entry in `docs/DECISIONS.md` is numbered `D-0001`, and `/domain-modeling` writes its ADRs in the same shape, so the file has one numbering, not two (ADR- and D-). Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the archive starter is `templates/project/docs/ARCHIVE.md`. `/setup-project` does not copy it (rule P29 keeps seven files); `/domain-modeling` makes it when the first decision changes. No skill yet moves old design principles or old rules into it; Claude does that by rule F05 when the owner changes one. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: a `CHANGELOG.md` line "D-NNNN changed; the old version is in `docs/ARCHIVE.md`" records each move, so the change has a date in the log without a copy of the old words. Reviewed at the 17 Dec look back: kept.

OLD: 28. Pull requests 27 and 28 merged (owner's yes, 17 Dec 2026): pull request 27 at about 06:17 IST (`main` 8ee4ef2), pull request 28 at about 06:19 IST (`main` 5bfcc20).

- OLD: Doubt: pull request 28 (the archive lock) was merged without the PC test in `docs/tests/archive-lock-pass-list.md`, because the owner was not available. The owner's choice, relying on the 220 attack cases and the green Windows check. A cloud test was not possible: a cloud chat loads the plugin only when the project's settings file declares it, and my-workflow does not. If the lock blocks a normal file read, revert pull request 28. No new rule. Done (marked at the 17 Dec look back, final plan question 17).

OLD: 29. Our own `/to-spec` (owner's go, 17 Dec 2026, about 06:22 IST, by voice, "Let's move ahead"; rule P05). Built from rules P05, P06, P07, P08, N07 and answer 7: one blank Change in progress form in the plugin (`skills/to-spec/CHANGE-IN-PROGRESS.md`) with Matt's sections, Builds on, the door line, proof lines (3 to 5 named scenarios, one goes wrong, each with how it is proven), the Design and quality check that points to the project's own list, and the security check; the fold steps at the end of the skill.

- OLD: Doubt: our old template (Learning Notes `docs/features/_TEMPLATE.md`) was not read again, because the owner put old projects out of scope; the headings come from the rule book lines that name what the template gave (P05, P07, answer 7).
- OLD: Doubt: Matt's "check with the user that these seams match" is dropped; the read-back is the owner's yes (rule P07: two planning stops only), and the seams are written in the box for the reviewer.
- OLD: Doubt: Matt's "Further notes" and our "On the iPad later" line: "Further notes" stays; "On the iPad later" is a Learning Notes line and is not in the universal form.
- OLD: Doubt: the archive lock (answer 27) blocked one of Claude's own shell commands in this build, because the command's text named the archive file. As logged in the CHANGELOG, write such text with the file tools, not a shell heredoc. Reviewed at the 17 Dec look back: fixed by fix E.

OLD: 31. Our own `/to-spec` (pull request 30) stays as it is (owner, 17 Dec 2026, about 10:25 IST, by voice, via the control panel). The owner first said the go of answer 29 was given by mistake; after the design was explained with an example, he said "I like it the way it is". The undo (pull request 32) was closed without a merge. The Change in progress box gets no status line: progress stays on the job cards ("Status: resolved") and in the live state file, so the same fact is not kept in two places.

OLD: 32. The "Already decided?" check searches by meaning and opens cited sources (owner, 17 Dec 2026, about 10:41 IST, by voice, via the control panel). Edit the existing rule, no new rule: in rule F05 and in the plugin's "Decision check" reminder (`scripts/decision-check.mjs`), search by meaning, not only by rule ID or exact words, and open every source that the rules cite (the earlier answers and audits they point to); a small missing detail is Claude's call and is logged; only a choice that no rule or answer settles goes to the owner. Reason, in the owner's words: it has happened many times (decided questions were asked again on 14, 15, 16 and 17 Dec; the last one: the build skill design listed four open choices that rules P03, P15, P24, A01 and their sources AUD:131 and AUD:160 already settle).

- OLD: Doubt: "Search only the decision file, this rule book and the sources they cite" now lets the check open other projects' audits that a rule cites (for example Learning Notes' conflicts README). Reading them is allowed; the standing scope rule still forbids changing or auditing old projects. Reviewed at the 17 Dec look back: kept.

OLD: 33. `/setup-project` run on my-workflow itself (owner's go, 17 Dec 2026, about 10:45 IST, by voice, via the control panel: "create them right now"; rule P29). The plugin repository now follows its own rule. The script created the 4 missing default files: `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json` (the safety lock, a copy of the plugin starter). It skipped `CLAUDE.md`, `README.md` and `CHANGELOG.md`, because they already existed; `CLAUDE.md` already had "Project: my-workflow", so nothing was added to it. No existing file was changed by the script.

- OLD: Doubt: this repository's decisions still live in `RULEBOOK.md` and this answers file; the new `docs/DECISIONS.md` is the empty starter. Rule F05 says the check searches the decision file, so a chat here could find nothing in it. Nothing was moved, because the script never edits and moving answers is a separate job for the owner's yes.
- OLD: Doubt: the safety lock declares the plugin (`enabledPlugins`), so cloud and PC chats in my-workflow now load the plugin from `main`, with its hooks and the archive lock of answer 27. This also makes the skipped cloud test of the archive lock (answer 28) possible. If the lock or a guard blocks normal work in this repository, remove `.claude/settings.json` in one commit. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: `docs/STATE.md` starts at "Current step: 0 Project heading", the starter's default; the real step of the rule book work was not filled in.

OLD: 34. The other work skills get no lock (owner, 17 Dec 2026, about 10:45 IST, by voice, via the control panel): "We don't need to lock it." Claude suggests one of the work skills from the step map's Skill: line or the work-skills menu (rule K01 part 5, answer 4), and the owner says yes; no extra mechanism. This closes K01's open item: the mechanism is "none: the written menu rule". The mechanism research stops. No new rule; K01's In force line and its text are updated, and its "Work in progress" line is removed because nothing is left to build.

OLD: Now 7, since pull request 36 (final plan question 53).

- OLD: What the files do today (checked on `main`, 17 Dec 2026): 27 skills carry `disable-model-invocation: true`. 8 are the flow skills of K01 part 1; the other 19 are menu work skills that kept the flag from upstream: `ask-matt`, `claude-handoff`, `grill-me`, `handoff`, `improve-codebase-architecture`, `loop-me`, `setup-matt-pocock-skills`, `setup-ts-deep-modules`, `software-factory`, `speckit-constitution`, `speckit-converge`, `speckit-implement`, `teach`, `to-questionnaire`, `wait-what`, `wayfinder`, `writing-beats`, `writing-fragments`, `writing-shape`. Claude cannot start a flagged skill even after the owner's yes, so for these the owner types `/name`. K01 part 5 now says so. No flag is added or removed.
- OLD: Doubt: the build skill build (thread "Design the build skill") removes `/implement` and `/implement-spec` and adds the new build skill, so the list of 8 in K01 part 1 changes there, not here. Done (marked at the 17 Dec look back, final plan question 17).

OLD: 35. The build skill, rule P24 (owner, 17 Dec 2026, about 10:42 IST, by voice, via the control panel: "Yes. Go, yes to all."). Built as designed (design: project files, `build-skill/DESIGN.md`, section 5 as corrected after the deep check): `/my-workflow:build` (`skills/build/SKILL.md`) works the ticket graph with pstack's four questions first, a Sonnet builder per ticket in its own worktree made from the integration branch, and the Opus reviewer (`agents/reviewer.md`) on every ticket; one pull request at the end. (A) The owner looks at screen changes once, in the pull request, with one screenshot per screen ticket (AUD:160, rules A01, P07). (B) `/implement` and `/implement-spec` are removed in the same build; rule K01 now locks 7 flow skills; `/speckit-implement` stays off under rule P01. (C) The reviewer brief is in the plugin (AUD:131). (D) Each project's "Known mistakes" section of its quality list, read by builders, one line deleted when its check is built (night-test lesson 4, rule N01). Also: `scripts/check-tickets.mjs` fails a ticket picture that is not on `docs/design/approved-pictures.txt` (gap 3).

- OLD: Doubt: the skill makes each worktree itself (`git worktree add -b ... build/<feature>`) instead of `isolation: worktree`, because Claude Code starts that copy from the default branch; Matt's "reset onto the integration branch" needed `git reset --hard`, which the rule guard blocks. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the picture check copies the rule guard's glob matching (a few lines) instead of sharing it through `lib.mjs`, because moving it would change a guard file, which needs its own approved pull request (rule G13). Like the guard, a list line written with backslashes matches nothing.
- OLD: Doubt: a ticket with a picture now fails the link check in a project with no `docs/design/approved-pictures.txt`; `/setup-project` does not make that file (rule P29 keeps seven files). The message names the fix. Reviewed at the 17 Dec look back: fixed by the starters item.
- OLD: Doubt: when `.claude/stop-check.json` is missing, the skill writes it with the project's test command and logs it, rather than stopping, so that the Stop hook can hold builders. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the product manager adds a line to the project's "Known mistakes" section when the reviewer marks a finding `repeat`; the rest of the quality list stays the owner's. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the plugin's reviewer is `my-workflow:reviewer`; a project with its own `reviewer` agent (Learning Notes) keeps it, and the two names do not clash. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the three-layer nesting limit (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`) is from the Claude Code subagents page as read on 17 Dec 2026; if it changes, area managers may need to send reviews up to the product manager. Reviewed at the 17 Dec look back: kept.
- OLD: Doubt: the skill has not run end to end on a real project yet; the PC test is `docs/tests/build-skill-pass-list.md`.
- OLD: Doubt: pull request 36 is merged without the 20-minute PC test in `docs/tests/build-skill-pass-list.md` (owner, 17 Dec 2026, about 10:54 IST, by voice: "Complete whatever pending task is here and merge whatever that is built"). The owner's choice, like pull request 28 (answer 28); the pass list stays for later, and a worktree or guard problem on Windows shows only then. This answer was first numbered 33 and is renumbered 35, because pull request 35 used answers 33 and 34.

OLD: 36. Picture-first question cards in `/my-workflow:to-questionnaire`, rule A02 (owner, 17 Dec 2026, about 22:40 to 23:02 IST, by voice, via the control panel; thread "Build picture-first question cards"). First a read-only report of what the skill did and a fact-check of each part against this book (all parts already decided by rules A02, F05, F06, F08, F09, A04 and `PRINCIPLES.md`, except the Markdown form for other people, which the owner's brief settled). Then the owner's go ("Yeah") for: (1) the owner's card page, an HTML page in `docs/questions/` made from `skills/to-questionnaire/card-page.html`, in the approved sample card's look (Sketchbook, Day only), the card order of rule A02; (2) Matt's two setup questions stay and are asked each time; for the owner, his own answers are shown as Claude's ticked recommended answers, and he confirms or changes them (owner, 23:01 IST: "not silent defaults"). Who it is for: "I am a beginner. I do not understand a lot of stuff and I need guidance from Claude. But I am confident in my reasoning: my brain will make the best decision if given the right facts." What he needs back: "Questions that fulfil the objective. Each question has a purpose and a meaning behind it; none is asked just to add questions or to collect information. And each question is fact-checked first, so it is not a repeat and not already answered." The skill writes these with a pointer to each rule, not a copy; (3) a hidden purpose line and an "Already decided" line on every card; (4) a decided question comes back only when a real problem shows the old answer causes trouble or contradicts how we work, as a "decided before" card that says what was decided, where, and the real problem (owner, 22:57 IST: "It depends on the scenario; we cannot have a fixed rule for it"; covered by rules F05 and F08, no new rule); (5) Matt's Markdown form stays for questionnaires sent to other people; (6) the check before a page is shown is built: `scripts/check-question-page.mjs` with 20 tests. The grill skills (`grilling`, `grill-with-docs`) stay unchanged: owner chose to test the new question skill first; the reason against was that the grill step keeps asking in chat until then. Built by rule F04's method: three tests in `skills/to-questionnaire/evals/evals.json`, one run without the skill (its page failed the check; the setup message showed guesses, not the owner's answers; rule codes showed in the part he reads), one run with it (the check passed: `ok, 2 card(s); words to read: q1 137, q2 146`; sample in `docs/tests/question-page-sample/`).

- OLD: Doubt: the word limit is 150 words a card, Claude's call from the sample card's "about 130"; the drawing's own labels and the folds are not counted.
- OLD: Doubt: the two setup questions are asked in one short chat message, not on a card page, because the page is built from their answers.
- OLD: Doubt: the check reads the markers of the skill's own template (`data-card`, `data-colour`, `data-purpose` and the others), not any HTML page; a page not made from the template fails with "no question card".
- OLD: Doubt: "one meaning per colour" is checked from the legends: each fill used in a picture with two or more fills is named in its legend, and one colour has one meaning on the whole page. Colours outside the legends (the red problem mark, the blue pick) are not checked.
- OLD: Doubt: the card keeps the sample card's second fold, "Details for Claude (you can skip this)", for the purpose line, the "Already decided" line, "in your own words" and the four sources; "Explain this" holds the simple story and the exact line, as rule A02 says.
- OLD: Doubt: in the run with the skill the Matt, pstack and Anthropic lines said "no rule found" without reading those sources; the skill now says to read them in the chat first. Not run again.
- OLD: Doubt: the hand-drawn pictures vary in quality; the second sample picture has a floating label. The check cannot judge a drawing; the owner judges it on the page.

## Old design principles

## Old rules

### OLD: A05 The size gate (removed from the rule book on 18 Dec 2026, final plan question 29; one line stays in "What we dropped and why")

OLD: **Rule (STE):** For a job over about 30,000 tokens, give the owner a rough size and wait for the owner's yes.

OLD: **In plain words:** Before a big job, Claude tells you roughly how big it is and waits for your yes. Example: this rule book was sized at about 100,000 to 130,000 tokens and started only after your yes.

OLD: _In force: now, until rule A06 replaces it at the merge of this rule book. Source: project goal; HO eighth-chat note._

### OLD: K03 Video editor hand lines that are not carried (removed from the rule book on 18 Dec 2026, final plan question 54; one line stays in "What we dropped and why")

OLD: **Rule (STE):** Four things that the video editor added by hand are not carried into the plugin: (1) `disable-model-invocation: true` on about 20 helper skills (rule K01 settles it: only the flow skills are locked); (2) "one question at a time in chat" in the grilling skill (rule A02 replaced it); (3) the pre-push hook that tests only the newest commit in a temporary worktree (the video editor keeps it as its own piece); (4) `docs/DECISIONS.md` in place of `docs/adr/`, the to-spec "Builds on" line and the `inbox/` rule (choices of one project each).

OLD: **Reason:** approved answers (rules K01 and A02) already settle three of them, and the fourth belongs only to the video editor.

OLD: **In plain words:** The video editor changed a few things by hand. An approved answer says otherwise for some, and the others belong only to the video editor, so the plugin does not take them. Example: the video editor had locked about 20 helper skills; the rule is that only the 8 big-button skills are locked.

OLD: _In force: now. Source: VEL 9-12._

## OLD: D-0008 Doubts during a build (2026-12-16)

By: owner, 16 Dec 2026, 14:39 and 14:40 UTC, question 4; correction, 19:09 UTC: `/retro` stays, and only the owner starts it.
Search words: doubt, Decisions to review, build stop, check-in, safest option, waiting doubts, retro
In planning, Claude asks the owner directly. In building, Claude decides freely inside the specs and the rules and keeps going, and never contradicts an owner decision; every everyday build decision is logged in "Decisions to review" for a look back that the owner starts, and these lines are not shown at check-in. Only a doubt that goes against a rule, or that the rules cannot settle, waits for the owner's approval; on the owner's return Claude shows only those waiting doubts. This replaced "take the safest option, log it and carry on" for such doubts (rules A01, F07). Was answer 9.

## OLD: D-0015 /setup-project runs on auto, by six setup rules (2026-12-17)

By: owner, 17 Dec 2026, about 02:35 IST, control-panel note (retold in the old answer): it runs on auto only, with no "do it yourself" question.
Search words: setup-project, auto setup, missing files, never overwrite, created and skipped
(a) Only add missing files, never overwrite; (b) only the seven default files plus the `Project:` line; (c) stay inside one project folder; (d) copy the safety lock from the plugin starter, never link it; (e) the quality list and the tool picks stay blank for the owner; (f) end with one list: created, and skipped because it already existed (rule P29). Was answer 22.

## OLD: D-0021 The other work skills get no lock (2026-12-17)

By: owner, 17 Dec 2026, about 10:45 IST, by voice: "We don't need to lock it."
Search words: work skills, lock, disable-model-invocation, work-skills menu, flow skills
Claude suggests a work skill from the step map's Skill: line or the work-skills menu, and runs it after the owner's yes; no extra mechanism. Only the flow skills are locked: 7 since pull request 36 (rule K01). Was answer 34.

## OLD: D-0013 The two extra lines in the role briefs stay (2026-12-16)

By: owner, 16 Dec 2026, 19:11 UTC, by voice: keep both lines.
Search words: role-brief extras, tests first, reviewer's check
"Tests first" in `agents/builder.md` and "The reviewer's check (rules P15 and M01) still runs" in `agents/area-manager.md` stay, because they come from rules already decided. Was answer 17.

## OLD: D-0004 One main Claude: the product manager, Opus managers, Sonnet builders (2026-12-16)

By: owner, 16 Dec 2026, 16:23 to 18:39 UTC, by voice (retold in the old answer); correction, 18:38 UTC: "multiple Opus" meant sub-managers, not Opus builders.
Search words: one main Claude, product manager, area manager, sub-managers, Sonnet builders, roles, helpers
The main Opus chat is the product manager: it talks with the owner, plans and decides, and keeps its own context small; for a big job it hands whole parts to Opus managers, each with its own Sonnet builders, and each layer sends up only a short result. This is advice for the manager, with no set numbers or levels; speed and good results come before token cost (rules P24, M01). Was answer 5.

## OLD: D-0012 The M01 cost test is dropped (2026-12-17)

By: owner, 17 Dec 2026, about 06:28 IST, by voice: his earlier tests showed no quality difference between Opus and Sonnet builders when the instructions are right.
Search words: cost test, Opus builders, Sonnet builders, M01
Builders stay Sonnet; an Opus manager that delegates well to Sonnet builders is more effective in total (rule M01, D-0004). Lesson: fact-check a pending item against the decided answers before proposing it. Was answer 30.
