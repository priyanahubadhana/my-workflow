# The one rule book

**What this is:** the one rule book for every project of the owner (Learning Notes, the video editor, the Skill Lab, the Obsidian project). It lives in `my-workflow`, the plugin that every project installs. The one rule book becomes version 1.0 of the plugin, and every project updates from it (AUD:190).

**Where it comes from:** `docs/RULEBOOK-INVENTORY.md` lists 105 items. Each item is one rule here, with the same ID. Nothing else is in this book. `node scripts/check-rulebook.mjs` proves it: every ID is here exactly once.

## How to read this book

- **The tag** in square brackets in front of each rule (for example F05) is the item's ID in the inventory.
- **Rule (STE):** the exact rule, written for Claude in Simplified Technical English.
- **In plain words:** the same rule in simple words, with an example from one of the owner's projects.
- **In force:** says from when the rule holds. "Now" means today. "From the merge of this rule book" means: the owner decided it earlier, only its timing was open, and the owner's merge of this book is the yes that starts it. Where a tool (a hook, a setting, a skill edit, a skill or a project ticket) must still be built, the line says "not built yet", and the rule is listed under "Work in progress" below. A project follows this book from the day it takes the book (rule F03).
- **Source:** the short names of `docs/RULEBOOK-INVENTORY.md` (AUD, HO, CM, PH, DEC, NT, VE1, VEL, MW, OWN) and, where the inventory names them, the project goal, the README, the upstream licence files and project memory. The source holds the owner's words, the date and the case against each pick.
- **"See" lines:** a rule that belongs to two sections is written once, in its first section. The other section has one line that points to it.
- **Words:** "the owner" is the person who owns the project. "Ticket" is one small piece of work; older sources say "part" or "task", and tickets replace both (rule P03). "The decision home" is the one place where a project keeps its decisions (rule F05). Tool names in a universal rule are examples; each project picks its own tools.

## The steps in order

This map is the order of work for every feature and every change. Each line names one step, says what it does, names the skill that fits it, and names the rules to open for it. "Skill:" names the skill for the step: Claude starts an open skill itself; for a locked flow skill (rule K01) Claude says "type /name now" in one line; "none" means the step needs no skill. The map is a guide: a step that does not fit the project can be skipped on the owner's no, and Claude may suggest a better path (rule P27). Claude reads the map first, finds the current step in the project's live state file (rule P27), and opens only that step's rules. The start hook shows all three at the start of each chat. Rules that hold in every step: F10 (status line), F11 (state file), F12 (handoff), F05 (already decided?), A02 (questions on a page), F08 (honesty).

0. **Project heading.** Name the project, its one goal, and its stages and phases. Skill: none. Rules: P28, P29, F22, F20, M03.
1. **Goal.** Retell the owner's goal in your own words before any idea; the owner corrects it. Skill: `/my-workflow:in-your-own-words`. Rules: P27, P07.
2. **Explore.** Look at the app, ideas, reference pictures and documents; write notes only. Skill: none. Rules: P27, F18.
3. **Research.** Read outside sources only when the project cannot give the facts; save a cited notes file. Skill: `/my-workflow:research`. Rules: P27, K01.
4. **Planning talk.** Talk the plan through with the owner, with a five-line "What I heard" after each round; set the size and the doors. Skill: none. Rules: A02, P02, P08, F18.
5. **Grill.** Ask every open question on a question page until each one has an answer; the owner starts the grill skill. Skill: `/my-workflow:grill-with-docs` (the owner types it). Rules: K01, A02, F05, F06, P06, P10.
6. **Read-back.** Read the settled change back once, in three layers; the owner's yes is the go. Skill: none. Rules: P07, N07, A04, P18, P08.
7. **Spec.** The owner starts `/my-workflow:to-spec`; it writes the Change in progress box with its plan. Skill: `/my-workflow:to-spec` (the owner types it). Rules: P05, P06, P02, P09, N07, P01.
8. **Tickets.** The owner starts `/my-workflow:to-tickets`; it cuts the spec into small slices. Skill: `/my-workflow:to-tickets` (the owner types it). Rules: P03, P04, A06.
9. **Build.** The owner starts the build skill; builders make each ticket, tests first. Skill: `/my-workflow:build` (the owner types it). Rules: P24, M01, M02, F17, F07, F11, F22, A01, P12, P13.
10. **Review.** Check each ticket against its spec before it goes in. Skill: `/my-workflow:mp-code-review`. Rules: P15, P21, P12, P17, P03.
11. **Owner's merge.** Run the merge checks, then the owner merges. Skill: `/my-workflow:pr`. Rules: A08, F13, G10, F19.
12. **Release.** One deep review of the whole release; the owner switches it on. Skill: `/my-workflow:thermos`. Rules: P15, P16, P18, A01.
13. **Owner's test and feedback.** The owner tests and sends the changes back as one batch, to step 2. Skill: `/my-workflow:triage` (the owner types it), then `/my-workflow:diagnosing-bugs` for a hard bug. Rules: A04, P14.
14. **Look back.** The owner starts `/my-workflow:retro`; lessons become checks and rule changes on the owner's yes. Skill: `/my-workflow:retro` (the owner types it). Rules: P25, N01, G02, F21.

## Work in progress: tested once the book is live

These parts of the book are written but not working yet. They are checked once the book is live. This section holds no new rules; each line points to a rule and says what proves it done.

**Decided, but a tool still has to be built:**

- [F01] Skills point to this book, and a program makes the short core. Done when: each skill that repeats a book rule carries a pointer line instead of the copy, and a program makes the short core of this book.
- [G03] One test per feature. Done when: each row of a project's feature register has its test.
- [P06] The Change in progress box. Done when: the analyze check finds a spec by the box heading.
- [P11] Seams kept on purpose. Done when: each project's listed seam has its code comment (the four skills carry the pointer line since 16 Dec).
- [P23] The start-of-work check. Done when: a SessionStart hook in the plugin catches a broken repo state and loads the short core into every new chat.
- [N01] Repeated findings become checks. Done when: the Learning Notes lint and count checks run and count down.
- [K02] `/explain`. Done when: the skill is in the plugin and on the work-skills menu.
- [I02] Project guards loaded by the plugin. Done when: the plugin runs a project's `.claude/guards/*.mjs` and a broken one fails loudly.
- [I03] The attack test takes project cases. Done when: a project's extra cases run in the plugin's attack test.
- [I04] Hand-edited skills shown at install. Done when: the install step diffs the skills and shows the hand-edited lines.
- [I06] A setup script per project. Done when: each project's script rebuilds its environment and Claude has proved it.
- [N02] The Learning Notes table register. Done when: the app does not build when a table is missing from the register.
- [N03] The real build error in Playwright. Done when: `stdout: 'pipe'` is set and a build error prints its file and line.
- [N05] Learning Notes rail icons and the Night theme. Done when: the rail uses the Lucide icons and the Night theme ships.

## Opening: the one book

### [F01] One rule book

**Rule (STE):** Only one rule book exists. No older book wins by default: each point where the older books disagreed was settled alone, on its merits. This book holds the best of the three older books (the project `CLAUDE.md`, the 26 Nov answers, V3) and of the skills. A skill points to this book. A skill does not copy a rule from this book. The principles live in `PRINCIPLES.md` at the repository root: one section per topic, each principle written once. A principle holds in every chat and every project (how the owner wants answers, how the owner wants planning, how work gets done). A short core loads in every new chat: the five always-ask stops (rule A01), the hard limits (section S1), "no token gate" (rule A06), and pointers to this book and to `PRINCIPLES.md`. A program makes the core from this book.

**Reason:** when two books disagree, Claude must guess which one wins, and a wrong guess can break an approved decision.

**In plain words:** Before, three books gave rules, and sometimes they said different things. Now there is one book, so Claude never has to guess which book is right. Example: V3 said "ask before a job over about 30,000 tokens" and a later answer said something else; this book says in one place which one holds and from when (rules A05 and A06). Since 15 Dec the habits that hold everywhere (how Claude talks to you, how pictures look) are in one more file, `PRINCIPLES.md`, and a short core of this book opens by itself in every new chat. Example: a new video editor chat knows the five always-ask stops before you type anything.

_In force: now. The pointer lines in the skills are not built yet (no skill is changed with this book). The program that makes the short core is not built yet. Source: AUD:118 (R1); owner, 15 Dec 2026, page "Rule book version 1 answers", card 3 (one principles file, and a short card that loads by itself)._

## S1 Never-ever rules

### [G01] Never throw away or weaken a test

**Rule (STE):** Do not delete, empty, skip or weaken a test. The test guard blocks these changes. The guard also sees a delete made with a shell command (the Bash matcher), a raised retry count and a raised time limit, also when the limit is raised through a constant in another file. The guard lets such a change through only for an owner-approved exception, with a written reason (`test-guard-reason:`, at least 5 words), which the reviewer checks. Rule G02 is such an exception.

**Reason:** a weakened test hides a real break, and the owner then trusts a green result that is false.

**In plain words:** A test is an alarm. Nobody may switch the alarm off to stop the noise. Example: in the video editor, a builder may not raise a test's time limit so that a slow test passes. The guard stops it, even when the number sits in another file.

_In force: now (the guard is built, MW #6 and #7). Source: AUD:119 (R2 rule 1); HO:122 item 3; VEL 1, 2; MW #6, #7._

### [G03] Never take away a feature

**Rule (STE):** Do not remove a feature. A redesign keeps every feature: simple by default, advanced behind ▾. Check each redesign against the spec and the feature list. Later, each feature in the project's feature register gets one test, so that rule G01 protects the feature.

**In plain words:** When a screen gets a new look, every button that worked before must still work after. Example: Learning Notes keeps its features in `docs/FEATURES.md`; later each row there gets one test, and nobody may delete that test.

_In force: the rule, now. The one test per feature: from the merge of this rule book (not built yet; planned with the owner). Source: AUD:120 (R2 rule 2); CM:43._

### [G04] Never lose notes or data

**Rule (STE):** Do not lose the user's notes or data. Deny rules block the commands that destroy data. Widen the deny rules to the other spellings of a command (for example `rm -r`, `rm -fr`). Widen them to the tool names of every surface: the tool that one surface calls `mcp__claude_ai_Gmail` is `mcp__Gmail` in a cloud session, so the lists carry both names.

**Reason:** the user's notes are the most valuable thing in the app, and a lost note cannot be brought back; a deny rule that misses one spelling or one tool name is no lock.

**In plain words:** The user's notes are the most valuable thing in the app. A lock must hold however the dangerous command is spelled. Example: in the video editor trial, the deny list named a tool the long way, and the cloud session called the same tool by a short name, so the lock did not match. Both names will go on the list.

_In force: the rule, now. The wider deny rules: from the merge of this rule book; the template's lists carry them (16 Dec 2026). Source: AUD:121 (R2 rule 3); VE1 B3; VE1 L3._

### [G05] Never spend money or use logins without asking

**Rule (STE):** Do not spend money. Do not use a login or a password. Ask the owner first. Guideline: a test account (rule A09) is Claude's own account, not the owner's login, so Claude can sign in with it without a question. This covers only signing in to a test account; everything else in this rule still needs the owner. The ask list matches the tool names of every surface. A paid tool or a tool that needs a login (for example Adobe) goes on the ask list. It does not go on the universal deny list.

**Reason:** money and logins act outside the repo and cannot be undone by Claude; a paid tool on the deny list would block work that the owner may want.

**In plain words:** Claude never pays for anything and never signs in anywhere by itself. It asks first. Example: the video editor's rule says "ask before Adobe", but the template had Adobe on the "never" list; the trial moved it to the "ask" list. Claude's own test account is the one exception: it can sign in there without asking you.

_In force: the rule, now. The ask list that matches every surface: from the merge of this rule book; the template's lists carry it (16 Dec 2026). Source: AUD:122 (R2 rule 4); VE1 B4; VE1 L3; the test account guideline: owner, 15 Dec 2026, by voice._

### [F13] Never push to main

**Rule (STE):** Do not push to main. Work on a new branch. Open a pull request. Nothing merges into main without the owner's yes: the owner merges. The GitHub ruleset "Lock main" enforces this rule: it requires a pull request (0 approvals, no bypass) and it blocks a deletion and a force push of main.

**Reason:** main is the clean copy that every project and every user takes, so only the owner decides what goes into it.

**In plain words:** Main is the clean copy. Claude writes on a side copy and shows it to you; only your yes puts it into main. Example: this rule book came as a pull request in `my-workflow` and waited for your yes.

_In force: now. Source: AUD:123 (R2 rule 5); project goal._

### [G06] Never change an approved picture without asking

**Rule (STE):** Do not change an approved picture without the owner's yes. Each project moves its approved pictures into one "approved" folder. A guard blocks every change in that folder that the owner did not approve.

**Reason:** an approved picture is the owner's promise of how a screen looks; a quiet redraw breaks that promise without the owner knowing.

**In plain words:** When you approve a picture of a screen, that picture is the promise of how the screen will look. Nobody may quietly redraw it. Example: the approved side-bar picture of Learning Notes changes only when you say so (rule N05).

_In force: the rule, now; the guard is built (MW #6) and protects the paths listed in the project's `docs/design/approved-pictures.txt`. The move of the pictures into one folder: from the merge of this rule book, project by project. Source: AUD:124 (R2 rule 6); VEL 4._

### [G07] Never sneak around a safety check

**Rule (STE):** Do not go around a safety check. Do not use `--no-verify`. Do not change the hooks path. Do not edit a guard file to make a check pass. The guard files are locked: Claude cannot change them alone.

**Reason:** a check that is switched off hides the fault that it exists to catch; fixing the cause keeps the check honest.

**In plain words:** If a check says "stop", Claude fixes the cause. It never switches the check off. Example: in the video editor trial, the move onto the plugin needed a skip line; Claude did not add it and left that choice to you.

_In force: now (the lock is built, MW #6). Source: AUD:125 (R2 rule 7); VEL 3, 4; MW #6._

## S2 Asking the owner

### [F08] Honesty

**Rule (STE):** On a real decision, give each pick with the case against it, in one line. Change a position only for a named new reason (new evidence or a new argument), and say which reason. When the owner overrides a pick, log it in the decision home as: owner chose X because Z (the owner's reason, in the owner's words); the reason against was Y. If the owner gives no reason, write 'because: owner's preference'; never invent a reason. Purpose: a later reader, Claude or the owner, learns why the choice was made and what risk it carries. Contradict with a reason, never for its own sake. Never agree for comfort. Do not praise the owner's idea, do not flip at once, and do not say "works" without proof.

**In plain words:** Claude tells you the downside of its own suggestion, and it does not change its mind only to please you. When you choose differently from Claude, the note keeps both sides, your reason and the risk, like a recipe card that says "we use less sugar because customers asked for it, but it may taste less sweet."

_In force: now (the log format as changed on 14 Dec). Source: CM:34 (owner, 21 Nov), changed by the owner, 14 Dec, by voice; Anthropic prompting best practices (explain why an instruction matters); pstack /why._

### [F09] The owner is a beginner

**Rule (STE):** Write to the owner in plain words: what the thing is, what it does, why it matters. Write Simplified Technical English everywhere, and add a beginner reply for the owner. Take each estimate from the measured pace. Each rule in this book gives its reason, because Claude follows a rule better when it knows why.

**Reason:** the owner is new to coding and decides from these explanations; jargon can lead to a yes that the owner did not understand.

**In plain words:** Claude explains things to you like to someone new to coding, with no jargon. Example: this book gives every rule twice, once exact for Claude and once in simple words for you. Each rule also says why it exists, in a "Reason:" line.

_In force: now. Source: CM:33; AUD:212 (D24, clash 12); owner, 15 Dec 2026, page "Rule book version 1 answers", card 5 (reasons)._

### [F10] The status line

**Rule (STE):** Start each message to the owner with three items: `Status:`, `Time left:` (for this phase and for the whole project, each marked measured, estimate or not known yet) and `Needs you: no` or `Needs you: yes, <what>`.

**Reason:** the owner is busy and may read only the top of a message; these three lines tell the owner at once whether to act.

**In plain words:** The top of every message tells you in three short lines where the work stands, how long is left, and whether Claude needs something from you. Example: "Status: ticket 3 of 5 built. Time left: phase 2 days (estimate), project not known yet. Needs you: no."

_In force: now. Source: CM:41._

### [A01] The one always-ask list

**Rule (STE):** Always ask the owner before these five things: (1) money or usage credits; (2) logins and secrets (Learning Notes: also Supabase); (3) switching a part ON in the live app; (4) anything that could lose data; (5) dropping a feature or changing an approved picture. Guideline: signing in to a test account (rule A09) is not on this list, because a test account is not the owner's login; the rest of item (2) stays. Also stop for a one-way door (rule P08). There are no other stops. A stop holds only that ticket and every ticket that depends on it, directly or indirectly (its Blocked by chain); the build goes on with every other ready ticket (rule P24). Everything that can be undone goes ahead and is logged. Routine work (editing, tests, a push to a work branch, a pull request, docs) goes ahead; no "never ask" list is written. Ask all questions at the start, in planning; building is only execution. For a product question that comes up during a build, take the safest option and log it. Four old Learning Notes `CLAUDE.md` lines go: (1) in "Do it yourself", "a test on a real device" and "a real product decision"; (2) in the escalation line, "for a fault that only the real iPad shows: no new try without a new trace from the owner"; (3) "after each small group of fixes, ask for a 5-minute iPad check"; (4) the "we will prove" list as a separate stop (it moves into the read-back, rule P07). Lines (3) and (4) were already changed on 14 Dec (DEC); lines (1) and (2) go at the merge. A stack switch and a rule change need no extra line: they are settled in planning, and a surprise during a build is a one-way door, which the door rule already stops for.

**Reason:** these five things cost money, touch secrets, reach real users or cannot be undone; everything else can be undone and is logged, so a stop for it only slows the build.

**In plain words:** There are five things Claude always asks you about, plus anything that cannot be undone. For everything else Claude just works and writes down what it did. Example: Claude asks before it switches a new feature on in the live Learning Notes app, but it does not ask before it fixes a spelling mistake on a branch. A stop never stops the whole project. Example: if ticket 3 of the Learning Notes tags feature needs a login, ticket 3 waits, and so does ticket 5 if it says "Blocked by: 3"; tickets 1, 2 and 4 keep going, even while you are away. This should happen rarely, because planning goes deep and tickets are separate slices. Claude's own test account is the one exception: it can sign in there without asking you.

_In force: from the merge of this rule book. Source: AUD:145 (D19); AUD:160 (Point 5); CM:44; owner, 14 Dec, by voice (the stop holds only the ticket and its Blocked by chain); P24 frontier; principle-never-block-on-the-human; the test account guideline: owner, 15 Dec 2026, by voice._

### [A02] Questions come on a questionnaire page

**Rule (STE):** Put questions for the owner on a questionnaire page (an HTML page, rule P26), not one at a time in chat. First discuss the plan with the owner; then make the page from it. A question card is short and picture first, in this order: (1) one picture that shows what the question is for and what each choice means; (2) one plain question; (3) 2 to 4 options, with Claude's pick first and ticked, and the one downside of Claude's pick; (4) the answer box, which the owner fills by typing or by voice. Put the explanation of each question in a fold with the label "Explain this". Keep the fold closed by default. The fold has two parts: the first-grader explanation with an example from the project, and the exact line. Write the exact line in full Simplified Technical English. The other parts stay, but folded: "in your own words" (the owner's goal and the problem behind the question, retold); and what our current way (when there is one), Matt, pstack and Anthropic say, each with what it means for us, an example, the cost in tokens and the worry; say when a source has no rule. On a question card, write the part that the owner reads in plain words. Do not use a rule number, a decision number, a skill name or a short name as if the owner knows it. Say in a few words what the thing is. Explain only these project words. Do not explain an ordinary sentence. Do not show the method or the full reasons for a decision unless the owner asks. A question page follows the owner's Design principles and the owner's hand-drawn Sketchbook look, Day look only, with no Night option. These pages are also the real-life test of the owner's Design principles. The Design home stays where it is today: the Design tabs of the Version 3 doc (https://claude.ai/artifact/HZhWJg57UkqbGy3bcsh3mo#4fcca16c-ebff). Do not move or copy the design rules. The two approved examples are the sample card (lasting copy, rule P26: `docs/approved/question-card-sample.html`; artifact: https://claude.ai/artifact/KjjVf9c1XNqYmV75QPtFH7) and the page https://claude.ai/artifact/5ydbHjUqzopqU7KF2RxMxB. Before the owner sees a page, a check runs: the word count, the pick first, a caption under each picture, one meaning per colour. Take the facts in the options from sources read in that chat. Never ask a fact: look it up. Use chat beside the page only when the owner has a doubt. A question that depends on an open answer waits for the next page. Copy each answer into the repo the same day; the repo copy wins. When the owner is on voice only, a short chat question is the fallback. Draw a diagram with a diagram tool (for example Archify) only when the question has a shape (steps, states, where data goes, what the app is made of), at most one per page; for any other question use a small hand-drawn picture or a real labelled screenshot. This rule replaces "2 to 5 questions at once" and "one question at a time in chat".

**Reason:** questions one at a time in chat proved far too slow for the owner (Dec 2026); one page lets the owner answer all questions at once, with Claude's pick ready.

**In plain words:** Instead of asking you one thing after another in chat, Claude makes one page with all the questions. Each question has a simple story, a picture, the choices and Claude's pick already ticked, and a box where you speak or type your answer. Example: the two "last questions" of the audit came on one page, `last-two-questions.html`, and your answers were copied into the repo the same day. Since 15 Dec each card is short: a hand-drawn picture first, one plain question, two to four choices with Claude's pick first, and a closed "Explain this" fold for the simple story and the exact line. Example: the approved sample card (who fixes a one-letter typo such as "Exprot" on the Export button) has about 130 words to read instead of 300 to 440.

_In force: from the merge of this rule book. Since 17 Dec 2026 `/my-workflow:to-questionnaire` makes the card page from `skills/to-questionnaire/card-page.html`, asks its two setup questions with the owner's answers as the recommended answers, and runs the check before a page is shown (`scripts/check-question-page.mjs`: the word count, the pick first, a caption under each picture, one meaning per colour, plus a purpose line, an "Already decided" line and, for a question asked again, the real problem) (owner, 17 Dec 2026, answer 36). Source: AUD:165-167 (Point 10); CM:48; VEL 10; owner, 15 Dec 2026, page "Rule book version 1 answers", card 2 (short cards, picture first) and by voice (plain words on a card; the "Explain this" fold; the Sketchbook look, Day only)._

### [A03] When the owner is away or says "you decide"

**Rule (STE):** When the owner is away, or when the owner says "you decide", take the recommended answer and log it. This rule is written once, here. It is not repeated in each skill.

**Reason:** a build must not stall while the owner is away, and the log lets the owner change the answer later.

**In plain words:** If you are not there, Claude does not wait. It takes the answer it would have recommended and writes that down so you can change it later. Example: the video editor had added this line by hand to four skills; now it lives in one place.

_In force: from the merge of this rule book. Source: VEL 8; AUD:160 (Point 5)._

### [A04] Claude tests, the owner judges

**Rule (STE):** Run every check that Claude can run itself, and prove it. Give the owner only what no tool can do, with the reason. This holds in building mode, in checking mode and when sorting what is left. A check that needs no approval from the owner (rule A01) and is not forbidden runs without a stop, and Claude fixes what it finds. Before handing anything to the owner, look for a way to automate it. This rule names no tool: the tools are each project's choice and change over time. Keep each check so that it can run again. Put its proof (real output, pictures) in the report. Never skip the checks: the owner is still building trust in the agent, so the proof is shown in every report until the owner says the trust is there. In building mode the build skill runs the checks on every ticket by itself; nobody types them. In planning, the owner gives "done" examples (saw → expected, 2 to 4 lines) and "must never happen" lines; each becomes a test. Frame each question so that the owner's answer gives the most room to build well. If a message skips or contradicts this way of working, remind the owner kindly how it works. End each questionnaire and each report with a short "How you can help" line (one or two asks) and any questions that would let the build go better.

**In plain words:** Claude does all the testing it can do by itself and shows you the proof. You only get what truly needs a human, like how the real Apple Pencil feels on the glass. Example: in the night test, Claude handed you timing checks and screen checks that a browser tool (Playwright) could run; that was the mistake this rule prevents.

_In force: now. Source: AUD:172; CM:50; DEC 14 Dec; NT 1._

### [A05] The size gate

**Rule (STE):** For a job over about 30,000 tokens, give the owner a rough size and wait for the owner's yes.

**In plain words:** Before a big job, Claude tells you roughly how big it is and waits for your yes. Example: this rule book was sized at about 100,000 to 130,000 tokens and started only after your yes.

_In force: now, until rule A06 replaces it at the merge of this rule book. Source: project goal; HO eighth-chat note._

### [A06] No token gate on work the plan approved

**Rule (STE):** No per-job token gate exists. A ticket that the approved plan holds runs without a question. Ask first only for an unplanned job that is larger than one normal ticket (size scale: rule P02): give a rough size and wait for the owner's yes. Do not check or report the 80% usage line: the owner watches the week's usage. This rule replaces rule A05 and removes the owner setting "Weekly quota: 80% is a reference, not a cap".

**Reason:** the owner already approved the plan and its size in planning, so a size question for each planned ticket only slows the work.

**In plain words:** You are there when the plan is made, and you approve it. So Claude does not ask again for each piece of that plan. It asks only when a new big job shows up that was not in the plan. Example: the three Tags tickets you approved in planning run without a size question; a surprise rewrite of the sync code does not.

_In force: from the merge of this rule book; until then rule A05 holds. Source: AUD:144 (D18); NT 2._

### [A09] The owner's references, test data and test accounts

**Rule (STE):** Words: a test account is an account that only Claude uses for tests; it is not the owner's account. Test data is the notes and other content that Claude makes in a test account or in the test files. For a reference (a design or an example that the owner wants copied), look in the repo, search the web, or ask the owner. Ask as often as needed. For test data, look in the repo first. If no test data fits, make it yourself in a test account or in the test files. Do not ask the owner for it. Test only in a test account, never in the owner's account. Make a test account yourself, without a question to the owner, when its sign-up needs no real email inbox and no live server (for example, the pretend server of the tests). For checks on the live app, the owner makes one test account once, because its sign-up needs an email code. Then use only that test account. A test account is not the owner's login, so its use needs no question. Keep the password of a test account out of the repo, like any secret. Never add, change or delete anything in the owner's account.

**Reason:** test data and test accounts are small jobs that touch none of the owner's real work, and they make the tests better; a question about them only slows the work, and the owner's account stays clean.

**In plain words:** Claude has its own test account, like a spare notebook that only it writes in. To check that search works in Learning Notes, it makes a few test pages there itself, without asking you. Your real notebooks never see them. For a design you want copied, it still asks you.

_In force: from the merge of this rule book. Source: CM:40; owner, 15 Dec 2026, by voice (test data and test accounts, after the check of the guessed reasons)._

### [P08] The door rule

**Rule (STE):** Before a change, decide which door it is. A two-way door is easy to undo: go ahead, and write a dated line in the Change in progress box that names the rule and points to this rule: `Went ahead, <date>. Rule: two-way door, see <this rule>.` A one-way door is hard to undo: wait for the owner's "yes, add to file", then write `Owner said yes, <date>` in the box. The analyze check accepts either line and checks that the page the line points to exists.

**Reason:** an easy-to-undo change costs little if it is wrong, so it goes ahead; a hard-to-undo change can lock in a mistake, so it needs the owner.

**In plain words:** Some doors swing both ways: you can walk back. Some close behind you. Claude walks through the first kind and leaves a note; it waits for your yes at the second kind. Example: a spelling fix on the Tags page is a two-way door. Deciding what happens to notes when a tag is deleted is a one-way door.

_In force: from the merge of this rule book (until now the rule was only in the `pr` skill, line 168). Source: AUD:155, 156 (Point 4c, gap 1)._

### [P26] Artifacts only for what the owner looks at and answers

**Rule (STE):** Use an artifact only for a thing that the owner looks at and answers: a mock-up, a picker, a questionnaire, an HTML try-out. Specs, state and reports stay on the repo site. The lasting copy is an HTML file in the repo; the artifact shows the same page; the repo copy wins. Copy each answer that the owner gives in an artifact into the repo the same day. This rule replaces "No Claude artifacts for the owner's reading".

**Reason:** the repo is the lasting home that every session and every project reads; an artifact only shows a page and can drift from the repo.

**In plain words:** A page you click and answer on may be shown as an artifact. Everything you only read stays in the repo. If the two ever differ, the repo is right. Example: a questionnaire page is an artifact, and its saved copy sits in the repo next to your answers.

_In force: from the merge of this rule book. Since 17 Dec 2026 `/my-workflow:to-questionnaire` saves in `docs/questions/` (owner, 17 Dec 2026, answer 26). Source: AUD:142 (D15); CM:66._

## S3 Decisions and lessons

### [F03] Rule changes happen only in my-workflow

**Rule (STE):** Make each rule-book change only in `my-workflow`. Each project takes the finished book in one step. Learning flows freely from the book to the projects. A lesson from a project goes back into the book only on the owner's yes.

**Reason:** a rule kept in four places drifts apart, so one home means one fix; the owner's yes stops a trial's lesson from changing the book by accident.

**In plain words:** The rules are fixed in one house only, so nothing has to be fixed four times. Example: the video editor learned to make its guards stronger; those guards came into this plugin only after your "I like them, add them".

_In force: now. Source: AUD:191; PH; project goal._

### [F04] Check first

**Rule (STE):** Before changing or adding anything in the workflow (rules, skills, checks, hooks, templates, the way we build; not everyday app work inside a ticket), check deeply what pstack, Matt and Anthropic say and what our own goals, guidelines and approved answers already settle. Bring to the owner only a change that is still needed after this check. Mark a lesson that an approved answer already covers as "covered", with the answer it rests on. The decision check hook gives this reminder. Before an outside skill is installed, read the skill and its allowed tools: security scanners flag some community skills as risky, so check what a skill does first. Build each new skill by Version 3's skill method, written below as Version 3 has it: three tests first; run the task once without the skill, then with it.

**Reason:** most workflow questions are already answered, so this check stops the owner from being asked twice and stops duplicate rules.

Version 3's skill method, as written there (Workflow tab, "Skill: how we build one"):

> Every new skill is built with /skill-creator and follows the format of Anthropic's published skills ([anthropics/skills](https://github.com/anthropics/skills)). A skill is treated like a spec: it is done when its tests prove it works.
>
> **The format.** A skill is a folder. Only SKILL.md is required. SKILL.md starts with a header (name and description), then the instructions.
>
> ```
> ---
> name: skill-name
> description: What the skill does and when to use it.
> ---
>
> Instructions go here.
> ```
>
> **Rules for writing one**
>
> - **name:** lowercase, with hyphens for spaces.
> - **description** decides when the skill is used, so every "when to use" goes here, not in the body. Make it a little pushy: Claude tends to use skills less often than it should.
> - **Three loading levels.** The name and description are always visible to Claude. The body loads only when the skill is used. Files in scripts/, references/ and assets/ load only when the body points to them.
> - **Keep SKILL.md under about 500 lines.** Move longer material into references/ and say in the body when to read each file.
> - **Explain why, not just what.** Plain reasons work better than all-caps MUST rules. Add examples, and give the exact output template when the format matters.
> - **No surprises.** A skill does only what its description says.
>
> **Steps with /skill-creator**
>
> 1. **Capture the intent:** what the skill should do, when it should trigger, what it outputs, and whether it needs tests.
> 2. **Interview for edge cases:** inputs, outputs, example files, what counts as success.
> 3. **Draft SKILL.md** in the format above.
> 4. **Write 2–3 realistic test prompts** in an evals/ folder, the way a real user would ask.
> 5. **Run each test with and without the skill,** then compare and review the results.
> 6. **Rewrite from the feedback** and repeat until the results are right.
> 7. **Tune the description** so the skill triggers at the right moments.
>
> **Update, tests first (added 8 Dec).** Before step 3, run the task once without the skill and note where Claude struggles. Then write 3 tests for those gaps, and only then draft SKILL.md. This follows Anthropic's skill guide ("build evaluations first") and the Design Rulebook.
>
> Worked examples: /in-your-own-words is the smallest possible skill, one instruction. /skill-creator is a full one, with scripts, references and a test setup.

**In plain words:** Most things are already decided. So before Claude suggests a new rule, it reads what the experts and your own answers say, and it brings you only what is really still open. Example: on 13 Dec most of the day's questions turned out to be answered already; this rule stops that. Since 15 Dec this also covers skills: Claude reads a borrowed skill, and the tools it may use, before it is installed; and a new skill of our own is built the Version 3 way, with three tests written first. Example: `/explain` (rule K02) is built this way: first Claude explains a Learning Notes topic without the skill, then three tests catch where it struggled, then the skill is written and tested with and without it.

_In force: now (the hook is built, MW #4). The skill method and the read before an install: from the merge of this rule book. Source: AUD:189; MW #4; owner, 15 Dec 2026, page "Rule book version 1 answers", card 9 (skill method; Workflow items 9 and 11, Principles item 9)._

### [F05] Already decided?

**Rule (STE):** Before any question to the owner, search the project's decision home. Search by meaning, not only by rule ID or exact words, and open every source that a matching rule or answer cites. Ask the owner only a choice that no rule or answer settles; a small detail that they leave out is Claude's call: decide it and log it. Put one line on each question: `Already decided: <file:line>` or `Already decided: no (searched)`. If an answer is found, do not ask: follow it, and say whether it is still the best choice now; if it is not, say why and give the better option. Each project has one decision home (its decision file and this rule book), named in its `CLAUDE.md`. This universal rule names no files. A skill that finds the reason behind a decision (for example `/why`) helps the search. Keep only the answers that are true today in the decision file. Give each decision a number, a date, a "By:" line (the owner's own words in quotes, or "Claude's pick"), one line of search words and a one-line reason. When a decision changes, write the new answer in the same place and keep its number. In the same commit, copy the whole old entry, word for word, to the end of the project's archive (`docs/ARCHIVE.md`), with "OLD:" in front. When a decision stops being true, move it to the archive the same way. Search only the decision file, this rule book and the sources they cite for answers. Do not read or use the archive unless the owner asks to check old decisions. Never edit or delete an entry in the archive. The archive has three sections: old decisions, old design principles and old rules. Make it from the plugin's starter when the first decision changes.

**In plain words:** Every project keeps one answer book. Before Claude asks you anything, it looks there first. Example: "how big may the first download be?" is already answered (320 KB), so Claude writes where it found the answer and does not ask you. Claude searches by what a question means and opens the older answers and audits a rule points to; a small detail they leave out, Claude decides and writes down. The answer book holds only today's answers. When an answer changes, the new one takes its place, and the old one goes, word for word, into a closed archive that Claude opens only when you ask. Example: the first-download limit goes from 320 KB to 400 KB; `docs/DECISIONS.md` now says 400 KB, and the archive keeps "OLD: ... 320 KB".

_In force: now (template lines MW #3, hook MW #4); the decision file shape and the archive: from the merge of this change (starters in `templates/project/docs/`). Source: CM:45-46; DEC 14 Dec; MW #3, #4; AUD:209 (D14); owner, 17 Dec 2026 IST, by voice (`docs/questions/rule-book-fix-answers.md`, answer 27); search by meaning and open cited sources: owner, 17 Dec 2026, by voice (answer 32)._

### [F06] "Later, on the owner's yes" counts as decided

**Rule (STE):** An answer marked "later, on the owner's yes" is decided. Only its timing is open. Never ask it again as a new question. Check a questionnaire page that was made earlier again before it is shown.

**Reason:** the owner already said yes; asking again wastes the owner's time and makes a settled decision look open.

**In plain words:** "Yes, but later" is still a yes. Claude does not ask the same thing twice. Example: a questionnaire page for the video editor guards was made before the decision check existed and was shown unchecked, so it asked you five things you had already answered.

_In force: now. Source: VEL lesson 6; MW #5._

### [F07] A doubt never stops a build

**Rule (STE):** During a build, do not stop for a doubt. Follow the current decision. Add a "Doubt:" line to "Decisions to review" in the decision home. Continue. Raise the doubt in planning or in the retro. The always-ask list (rule A01) still stops that ticket (rule A01). When a request conflicts with a rule: for money, data loss, secrets or a rule change, stop and ask; otherwise take the safest option, log it in "Decisions to review" and carry on.

**In plain words:** If Claude thinks an old decision may be wrong while it is building, it does not stop and wait. It follows the decision, writes "Doubt: ..." in the answer book, and you look at it later. Example: the pull request of this rule book lists its "Doubt:" lines instead of changing a row that looked wrong.

_In force: now. Source: CM:45; CM:3._

### [F16] A trial branch never overrides the approved book

**Rule (STE):** The approved answers are the book. A night-test branch or a trial branch never overrides them; we only learn from its mistakes. A lesson that follows from an approved answer is settled without a new yes: name the answer it rests on. A lesson that adds to an approved answer or changes one needs the owner's yes.

**Reason:** a trial branch exists to find mistakes, not to make decisions; only the owner changes the book.

**In plain words:** A test run can teach us, but it cannot change the rules by itself. Example: the night test showed that the build error was hidden; an approved answer ("proof quoted from real output") already covered it, so no new yes was needed.

_In force: now. Source: AUD:174._

### [F21] The weekly card

**Rule (STE):** Each Saturday evening, make the weekly card: eight computed numbers and the owner's one line. Rules change only at a phase end, from the numbers. The one exception is rule P25. The build writes one task-log line per finished ticket: the date, the model, the tokens, the review rounds and the hours. The weekly card takes its numbers from this log.

**Reason:** a rule changed in the middle of a phase makes that phase's numbers impossible to compare. It also causes confusion: work that is already planned or half built on the old rule, for example the front end and the back end of one Learning Notes feature, can end up following two different rules and get stuck in the middle. So rules change only at the end of a phase, from the numbers.

**In plain words:** Once a week you get one small card with eight numbers about how the work went, and you add one line. The rules are changed at the end of a phase, by looking at those numbers, not in the middle of the work. Example: in Learning Notes the card's numbers are computed by `scripts/weekly-card.mjs`. The numbers come from a task log with one line per finished ticket. Example: the Learning Notes log (`docs/metrics/tasks.csv`) stopped on 23 Nov while work went on to 28 Nov, so the week's numbers were wrong.

_In force: now. The task-log line: from the merge of this rule book. Source: CM:27; owner, 15 Dec 2026, page "Rule book version 1 answers", card 10 (limits and log)._

### [A07] An answer says when it takes effect

**Rule (STE):** Each approved answer says when it takes effect: in force now, or later and from when. Rule F06 and this book carry the timing: each rule here has an "In force" line.

**Reason:** an answer with no start date was once read as already in force, and the size gate was skipped (night-test lesson 2).

**In plain words:** A yes must also say "from when". Example: the 30,000-token size gate was skipped once because a later answer (rule A06) was read as already in force. Now each rule says its start.

_In force: from the merge of this rule book. Source: NT 2._

### [P25] A lesson change may be made mid-phase on the owner's yes

**Rule (STE):** A skill may propose a lesson (for example the retro skill or the chief-of-staff skill). Show each change that comes from a lesson (a new check or a rule edit) to the owner first. Make it at once on the owner's yes. Claude changes nothing by its own decision, and it waits for approval before it edits any skill. A repeated correction becomes a check, not more text. A lesson change that the owner approved may be made in the middle of a phase: this is the exception to the phase-end rule (rule F21).

**Reason:** a lesson found mid-phase is cheapest to fix now, and the same mistake repeats until it is fixed; the owner's yes keeps Claude from changing its own rules.

**In plain words:** When Claude learns something, it shows you the fix first. If you say yes, the fix is made right away, even in the middle of a phase. Example: the night test showed the same review finding again and again; Claude showed you the check that would catch it before it added anything (rule N01).

_In force: from the merge of this rule book. Source: AUD:146 (D21)._

### [N08] One decision home, no separate lessons wiki

**Rule (STE):** Each project keeps one decision home. There is no separate lessons wiki. A lesson goes into the project's decision file (for example `docs/DECISIONS.md`) and into this book. The archive of old decisions (rule F05) is not a decision home: it holds no answer that is true today.

**Reason:** two answer books can disagree, and then Claude must guess which one is right.

**In plain words:** One answer book, not two. Two books can disagree. Example: a workflow lesson from the night test goes into this rule book; a Learning Notes decision goes into its `docs/DECISIONS.md`.

_In force: now (built 17 Dec 2026: `/my-workflow:domain-modeling` and `/my-workflow:grill-with-docs` write decision notes into `docs/DECISIONS.md`, not `docs/adr/`). Source: HO:123 item 4; AUD:209 (D14); the archive line: owner, 17 Dec 2026 IST (answer 27)._

## S4 Planning (questions, spec, tickets)

- See [P08] (the door rule, written in S2): planning marks each change as a two-way door or a one-way door.

### [F18] Builds on and reuse

**Rule (STE):** A new spec names the specs and the part cards that it extends, or it says `none, checked on <date>`. The analyze check fails without this line. Write no new code for a job that a part card owns. The private-copy counter may only go down. Split a spec that outgrows one sitting; the new spec points at the old one.

**Reason:** when Claude does not look first, it builds the same thing twice, and two copies of one job drift apart.

**In plain words:** Before building something new, Claude checks what already exists and says which piece it builds on. This stops the same thing being built twice. Example: a spec for a tag colour filter in Learning Notes names the Tags spec and the Search part card that it extends.

_In force: now. Source: CM:36._

### [F20] The replan trigger

**Rule (STE):** Opus counts the meaningful changes to the live plan since the last planning: the scope of a confirmed spec changed, a feature moved between stages or phases, a ticket was added or removed, an estimate slipped by more than three days. Trivial edits do not count. At 10, or at any stage move, Opus stops adding and asks the owner to open a Fable window to replan. Opus never goes to Fable by itself for this trigger (rule M03).

**In plain words:** A plan that has been patched ten times is no longer the plan you approved. At that point the manager stops and asks you whether to plan again with the strongest model. Only you can open that window. Example: in Learning Notes, a feature that moves from one phase to another counts as one change; the tenth such change stops the adding.

_In force: now. Source: CM:25._

### [F22] Ideas go to the ideas list

**Rule (STE):** Build only what the stage plan and the confirmed specs list. Add no extras. Put a new wish on the project's ideas list with "must", "nice" or "later", for the next phase. The scope is frozen inside a phase.

**Reason:** extras added during a phase grow the scope, delay the plan that the owner approved and add work that no spec tested.

**In plain words:** A good new idea in the middle of a phase is written down, not built. It waits for the next phase. Example: in Learning Notes a new wish goes to `docs/IDEAS.md`.

_In force: now. Source: CM:65._

### [P01] Spec Kit: two skills only

**Rule (STE):** From Spec Kit, use only `/speckit-specify` and `/speckit-clarify`, and only by name. Claude uses the blind-spot list of `/speckit-clarify` as a checklist on our own two-layer spec, without its scripts. The quality checks of `/speckit-specify` run on the top (owner) layer only: they never delete or move the bottom layer; they list findings and do not rewrite. `/speckit-tasks` is not used: the work list comes from our own plan step, tests first. The rest of Spec Kit is off. The plugin still ships all 9 Spec Kit skills.

**Reason:** the other Spec Kit skills repeat our own planning steps (to-spec, to-tickets) and would make a second, clashing plan.

**In plain words:** Spec Kit is a toolbox from GitHub. We use only two of its tools, and only when you type their names. Example: `/speckit-clarify` gives a list of things a spec often forgets; Claude reads that list against our own spec and reports what is missing.

_In force: now. Source: AUD:127-129 (D5, D6, D7)._

### [P02] The three-level Plan line and one size scale

**Rule (STE):** The Plan line of a spec's bottom layer has three stacked levels. (1) Top, pstack's architect way for the whole thing: trace every system touched, sketch two shapes, pick by "one owner per piece of data, one way per job, callers know least", keep the sketch, and log each accepted change and who accepted it. (2) Middle, the "Implementation decisions" list of Matt's `/to-spec`: the parts built or changed, how they connect, the data changes, the architecture choices. (3) Below, our own detail lines: the work list, the Design and quality check, the security check and the tests. Use the top level only for big work. Work is big if one of these is true: a new screen or feature; a change to how the data is stored; it touches more than one part; it is hard to undo. All other work is small (levels 2 and 3 only). Tiny is a kind of small: no screen change, under 3 files. This book keeps this one size scale: big, small, and tiny inside small. Write the size and its reason at the top of the plan. The owner can overrule it. A small job that grows on the way switches to big. The other size words point to this scale and keep their own rules: "one or two files" (no ticket plan, rule P03) and "one normal ticket" (rules A06 and P14). Each feature gets a time guide in planning, from its size and its importance. The guide is not a hard limit: when a feature runs over, Claude goes on and tells the owner. Never skip a check to stay on time.

**Reason:** the depth of the plan must match the size of the job; a change to how data is stored needs the whole map, but a map for a new label wastes time.

**In plain words:** A big job gets a big plan: first the whole map, then the building decisions, then the small details. A small job skips the map. Example: adding Boards to Learning Notes changes how notes are stored, so it is big; a new label on a button is small; a spelling fix in two text files, with no screen change, is tiny. Each feature also gets a time guide when it is planned. Example: if the Tags feature runs past its guide, Claude keeps going, tells you, and still runs every check.

_In force: from the merge of this rule book; the spec template changes at a phase end, on the owner's OK. Went ahead, 14 Dec. Rule: two-way door, see rule P08 (the alignment of "tiny"). Source: AUD:130; HO:126; CM:29; owner, 14 Dec; owner, 15 Dec 2026, page "Rule book version 1 answers", card 10 (limits and log)._

### [P03] Tickets replace parts and tasks; part cards stay

**Rule (STE):** Cut the work with `/to-tickets` into small tickets. A ticket is a thin, complete slice that a user can try, sized for one fresh builder window. Tickets replace parts and tasks. Each ticket carries: the "blocked by" links and the acceptance checks (from Matt); the files it edits, "the result you see" and three proof boxes: unit, live on the real app with a named scenario and a pass line, and speed with the number that fails (from pstack). The scope has one name: the exact files. The manager writes them just before hand-out and gives them to the builder as its limit. Tickets with different files run together; tickets with a shared file run one after the other. Each builder works in its own copy, with a check at the merge. A ticket that changes how something behaves on screen waits for the owner's look before the merge. Settle open questions with a quick prototype before the tickets are written. A change of one or two files gets no ticket plan (size scale: rule P02). The part cards stay: one file per shared piece of the app, no new file per job. Each part card starts with a label of three short lines: (1) what the piece does, (2) where it lives in the code, (3) which screens use it. The label has no word limit, and nothing is added that is not required. A ticket reads only the labels and names the pieces it uses; open a full card only when its label says it matters. Three checks keep the label complete: a fixed shape; the analyze check (all three lines filled, the code place and the screens exist); the reviewer's look, at the end of each ticket that changes a shared piece, that the label still tells the truth (that ticket updates the label). There are no separate how-to guides: such knowledge lives in a part-card label, when the piece is a shared piece. Each builder brief states the real time and the room that the builder has.

**Reason:** a thin slice that a user can try can be built, tested and reviewed in one fresh window and proves real progress; the part card's name tag lets Claude skip what it does not need to read.

**In plain words:** Big work is cut into small cards called tickets, each one a small thing you can try. The shared building blocks of the app each keep one card with a three-line name tag on top, so Claude reads the tag and opens the whole card only when needed. Example: the Tags spec becomes three tickets (tag field, tag chip, filter by tag). In Learning Notes, "how to add a Settings section" is a line on the Settings part card (if Settings is a shared piece), not a separate guide. Each builder is also told how much time and room it really has. Example: the brief for the tag chip says how long the ticket may take and how much room the builder has.

_In force: from the merge of this rule book (the labels on the Learning Notes cards were done on 12 Dec). Source: AUD:139, 147, 148 (Point 1); AUD:177 (NT lesson 7); owner, 15 Dec 2026, page "Rule book version 1 answers", card 10 (limits and log)._

### [P04] Where tickets are saved

**Rule (STE):** (1) Save each ticket as one small file in the repo, Matt's local-files way: `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered in dependency order, with Matt's "Blocked by:" and "Status:" lines. Do not use GitHub issues for tickets. (2) Each ticket carries pstack's proof boxes (unit, live, perf). (3) Each ticket points to, and never copies: "Picture:" the approved picture in the approved folder, and "Source:" the feature's Change in progress box. A link check before the build catches a moved or renamed picture. (4) Never delete a ticket: a finished ticket gets the line "Status: resolved" and stays as history. The scan for the next ready ticket skips resolved tickets.

**Reason:** a ticket file that lives with the code travels with its branch, and pointers instead of copies keep one true version of each picture and spec.

**In plain words:** Each ticket is a small text file that lives with the code, so it always travels with the branch. It links to the picture and to the spec instead of copying them, and a finished ticket is kept, marked as done. Example: the first ticket of a tag colour filter is saved as `.scratch/tag-colour-filter/issues/01-tag-field.md`.

_In force: now (decided 14 Dec; built 16 Dec 2026: `/to-tickets` saves only to `.scratch/<feature-slug>/issues/` with the Picture, Source and Files lines and the three proof boxes; `scripts/check-tickets.mjs` is the link check, run by `/to-tickets` and `/my-workflow:build`; until a project has the Change in progress box of rule P06, Source points to wherever its spec is today). Source: HO:126; owner, 14 Dec, by voice; owner, 16 Dec 2026, "all picks" plus "only the link check for now"._

### [P05] /to-spec is our own copy

**Rule (STE):** The spec is written by `/to-spec`: Matt's skill, our own copy (a fork). It holds no interview; the questions come first. It writes the Change in progress box on the feature's page (rule P06), on our template; it does not post a GitHub issue. Check our template line by line before the skill is written, so that nothing in it is lost. Format, top down. From Matt: the problem, the solution, the long numbered user lines, the build decisions (no file paths), the test decisions with the test seams (fewest, highest), and what is out of scope. From our template: Builds on, the Design and quality check and the security check. From pstack: a proof box per step that says what you will see on the real app and how it is proven (more than passing tests). Spec Kit's "not decided" markers are not used.

**In plain words:** One skill writes the spec, always in the same shape, so every spec looks the same and nothing is forgotten. Example of a user line: "As a learner, I want to tag a page, so that I can find all my Premiere notes."

_In force: now (decided 12 Dec; built 17 Dec 2026: `skills/to-spec/SKILL.md` and the one blank form `skills/to-spec/CHANGE-IN-PROGRESS.md`, with the fold steps of rule P06). Source: AUD:153 (Point 4a); owner, 16 Dec 2026 (answer 7: one blank form, few headings, the quality list stays in each project, no tasks table, scenarios become proof lines); owner, 17 Dec 2026 IST, the go (answer 29)._

### [P06] The spec is a "Change in progress" box

**Rule (STE):** The spec for a change is a clearly headed "Change in progress" box on the feature's own page. A new feature gets its own new page. There is one box per change. The builder builds from the box. The reviewer checks against the box only. The box carries pstack's proof lines. During the questions, the word list (the glossary) and short decision notes (only for hard-to-undo choices) are written; the tests stay the lasting proof. At the end, fold the box into the page and add a dated line to the page's history at the bottom (or to the project's changelog). The fold is the last job of each change, and the reviewer checks it. The analyze check finds a spec by the "Change in progress" heading.

**Reason:** one box per change gives the builder and the reviewer the same single source to build from and to check against.

**In plain words:** While something is being changed, its page shows a box at the top that says what is changing. When the change is done, the box melts into the page and one line of history is added. Example: the tag colour filter is a box at the top of `tags.md` with the proof line "open the app, pick red, see only red-tagged pages"; at the end the history says "colour filter added, 12 Dec".

_In force: from the merge of this rule book (the change to the analyze check is not built yet). Source: AUD:154 (Point 4b); HO:126._

### [P07] The read-back replaces the confirm sheet

**Rule (STE):** The last round of the questions ends with a read-back. Show the settled change once, in three layers: (1) the owner's words retold (the "in your own words" skill): the owner's meaning, not Claude's ideas; (2) the STE version with the exact words that go into the file; (3) a first-grader explanation that this is the final change. The read-back carries what the confirm sheet carried: the goal line, the two non-negotiables, each rule, each scenario, the Design and quality check, the picture for a new screen, and the "we will prove" list. The owner's yes to the read-back is the confirmation; `/to-spec` then writes the spec, and there is no separate confirm sheet. The door rule (rule P08) decides the stop: on a two-way door Claude goes ahead and writes the "Went ahead" line; on a one-way door it waits for the owner's "yes, add to file". A feature has two planning stops: the questions with the read-back, and the ticket list. The read-back is not shown in pieces; the owner can ask to hear it again. Then the owner types the build skill.

**Reason:** the owner's yes must be to the exact final words; three layers let the owner check the meaning, the exact text and the plain sense in one place.

**In plain words:** At the end of the questions, Claude tells you back what you decided: first in your own words, then in exact words, then in very simple words. Your yes there is the go. Example: "You want a colour on each tag so you can find red-tagged pages. Exact words: ... Simply: tags get colours, and you can show only the red ones."

_In force: from the merge of this rule book. Source: AUD:135 (D20 /to-spec); AUD:155 (Point 4c)._

### [P10] /prototype, as Matt has it

**Rule (STE):** Claude may start a try-out (`/prototype`) when a design question comes up. A logic try-out is one throwaway page that opens with a double-click. A look try-out shows several versions on the real app screen with a switch bar, on a throwaway branch kept out of main; the owner flips between them and picks. Only the winning idea goes into the real code, through the normal steps. This makes `/prototype` an exception to the rule that work skills run by name only (rule K01). A try-out pick counts as the approved picture only after the normal Design and quality check.

**Reason:** some design questions are faster to decide by looking than by reading, and a throwaway try-out costs less than building the wrong screen.

**In plain words:** When words are not enough to decide how something should look or work, Claude builds a quick throwaway model so you can see it and pick. Example: three versions of the Learning Notes side bar on the real screen, with a bar to switch between them.

_In force: from the merge of this rule book. Source: AUD:141 (D12); VEL 8._

### [N07] Each spec carries the project's quality check

**Rule (STE):** Each spec carries the project's Design and quality check. Fill it before the owner confirms the spec. The reviewer verifies it. The list itself belongs to each project.

**Reason:** "good" differs per project and is hard to judge, and Claude tends to praise its own work, most of all on how a screen looks. A list of concrete points, filled in before the owner's yes, turns "is it good?" into yes-or-no checks that the reviewer can prove, each with a pointer to the picture, file or test.

**In plain words:** Every spec has a checklist of what "good" means for that project, filled in before you say yes. Example: Learning Notes' list is: the approved picture, the quality standard, the owner's UI patterns, accessibility, i18n keys, one Undo per change, a speed budget, device-neutral, flexible (simple default, advanced ▾), and no new UI where an approved one exists.

_In force: now. Source: CM:39._

### [P27] The step map, the current step and explore

**Rule (STE):** Follow the steps in "The steps in order", one step at a time. Keep one line `Current step: <number> <name>` in the project's live state file (rule F11). At the end of a step, move the line to the next step, push it, and tell the owner the new step in one line. If a step may not fit the project, ask 'Next step is X, do we need it?', skip it on a no, and log the skip. If a better path shows up, suggest it in one line; otherwise follow the map. Before work in a step, read that step's rules in full; do not read the other steps' rules unless a rule points to them. When the step changes during a chat, read the new step's rules in full in the rule book; the start note gives its path. The grill comes before the spec: the questions settle the change, and `/my-workflow:to-spec` writes it after the read-back (rules P05 and P07). While the current step is 2 (Explore) or 3 (Research), write only notes, in the project's notes folder (`docs/notes/` when the project names no other). Do not change any other file. Write each idea for a change as a note. A change that the grill or the owner's feedback finds goes back to step 2 as one batch. A notes-only guard is added only if a test shows a file change outside the notes folder while exploring.

**Reason:** the book holds the steps, but nothing told Claude their order or where the work stands. In the ARIA planning test (15 Dec) Claude skipped the explore step and went from exploring straight to the spec, without the grill. One map, one current-step line and one step's rules at a time keep Claude on the path without loading the whole book.

**In plain words:** The rule book now starts with a map of 15 steps, from "Project heading" to "Look back". Your project's state file says which step you are on, for example "Current step: 2 Explore". At the start of every chat Claude sees the map, the step and only the rules for that step. When a step is done, Claude moves the line on and tells you. Each step names the skill that fits it, so you never have to remember skills; a big flow skill you type yourself when Claude names it. The map is a guide, not a cage: if a step may not fit, Claude asks "Next step is X, do we need it?" and skips it on your no. Example: an Obsidian notes project may not need tickets, so Claude asks before step 8. If Claude sees a better path, it says so in one line. While exploring, Claude only writes notes. Example: during exploring for a dark-mode button, Claude spots a typo in a code file; it writes "fix the typo in Settings" as a note and leaves the code alone.

_In force: from the merge of this rule book (rule book version 1.1). Since 17 Dec 2026 `/my-workflow:research` saves in `docs/notes/`. The notes-only guard is left out on purpose until a test needs it. Source: owner, 15 Dec 2026, page "Rule book fix: three questions" (answer 2: a written rule now; answer 3: test, then version 1.1); owner, 16 Dec 2026, "grill first" (step map page, question 1); ARIA test log line 25 (explore, then outside research, then the grill), quoted in `docs/HANDOFF.md`; owner, 16 Dec 2026, by voice: a "Skill:" word on each step line, the skip question and the better-path line (`docs/questions/rule-book-fix-answers.md`, answer 4)._

### [P28] One repository is one project; every chat says where it works

**Rule (STE):** Every project has its own GitHub repository, and the repository is the project: there is no separate step to select a project. The project's `CLAUDE.md` has one line `Project: <name>`. At the start of each chat, the plugin reads that line, and Claude opens its first reply with "Working in <name>". A chat outside a project repository, or in a repository with no `Project:` line, is a scratch session: Claude opens with "Scratch session: save nothing" and does not commit, push or keep any file. If a chat holds more than one project repository, Claude says which one the work is about, or asks.

**Reason:** a chat that does not know its project can save work in the wrong repository or mix two projects; one line in each project and one sentence at the start of each chat make the project visible to Claude and to the owner.

**In plain words:** Each project is its own repository, and its `CLAUDE.md` says the project's name. Every chat starts by saying where it is, so you see at once if Claude is in the wrong place. Example: a chat in the ARIA repository starts "Working in ARIA". A chat opened in an empty folder starts "Scratch session: save nothing", and nothing from it is saved.

_In force: now (built: the start-of-chat hook `scripts/step-map.mjs` and the `Project:` line in `templates/CLAUDE-lines.md`). Source: owner, 16 Dec 2026, folder layout Picks 2 and D (`docs/questions/rule-book-fix-answers.md`, answers 13 and 14); owner, 17 Dec 2026 IST, the go for this build._

### [P29] Seven default files in every project; every other file has a map line

**Rule (STE):** Every project starts with seven default files: `CLAUDE.md` (with the `Project:` line of rule P28 and the map), `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json`, the safety lock (the settings file) of rule I08. Make them with `/my-workflow:setup-project`. The skill runs without a question. It adds only missing files and never overwrites a file. It makes only the seven files, plus the `Project:` line in a `CLAUDE.md` that has none. It stays inside one project folder. It copies the safety lock from the plugin's starter and never links it. It leaves the quality list and the tool picks blank for the owner. It ends with one list: created, and skipped because it already existed. Every other file or folder gets one line in the map of `CLAUDE.md`, in the commit that adds it. The archive `docs/ARCHIVE.md` (rule F05) is not a default file: a skill makes it when the first decision changes, with its map line.

**Reason:** a plugin install runs no code, so the default files need a skill; one fixed set and one map let Claude and the owner find every file without a search.

**In plain words:** Every project gets the same seven files, so you always know where things are. You type `/setup-project`, and Claude makes only the files that are missing; it never changes a file you already have. Any other file gets one line in the map in `CLAUDE.md`. Example: in a new repository it makes all seven files; in Learning Notes it would make only the files that are missing and list the others as "skipped, because it already existed".

_In force: now (built: the skill `/my-workflow:setup-project`, the script `scripts/setup-project.mjs` and the starters in `templates/`; since 17 Dec 2026 the script checks git's user name and email before the commit, and `templates/CLAUDE-lines.md` holds the map lines for `docs/features/`, `docs/notes/`, `docs/questions/` and `GLOSSARY.md`). Source: owner, 16 Dec 2026, folder layout Pick 1 and the settings answer E (`docs/questions/rule-book-fix-answers.md`, answers 10 and 15); owner, 17 Dec 2026 IST, the setup rules a) to f) (answer 22) and the go for build 5._

## S5 Building

### [F11] Continuity

**Rule (STE):** Push a small commit after each step. Keep the one live state file current at all times. The owner only types "continue".

**Reason:** a chat can end at any time; small pushes and one state file let a new chat go on with no lost work.

**In plain words:** Work is saved in small steps, and one file always says where things stand. So if a chat ends, a new chat picks up from that file and you only say "continue". Example: Learning Notes' state file is `docs/STATE.md`.

_In force: now. Source: CM:53._

### [F12] Handoffs

**Rule (STE):** A handoff is one file in the repo. Rewrite it in place. Push it. A handoff has six fixed parts: where things stand, what was decided, what is open, what comes next, what failed, what must not change.

**Reason:** one newest note in one known place means the next chat never reads an old handoff or a second one.

**In plain words:** When one chat hands work to the next, there is one note, in one known place, always the newest version. Example: `docs/questions/HANDOFF-conflicts-audit.md` in Learning Notes was rewritten in place after each chat of the audit. Each handoff note has the same six parts, so "what failed" and "what must not change" are never left out.

_In force: now (built 17 Dec 2026: `/my-workflow:handoff` and `/my-workflow:claude-handoff` rewrite `docs/STATE.md` in place, not a temp file). Source: AUD:208 (D13, clash 8); owner, 15 Dec 2026, page "Rule book version 1 answers", card 14 (handoffs and the dropped list)._

### [F19] Statuses are set by programs

**Rule (STE):** The statuses Draft, Confirmed, Building, Built, Verified and Live are set by programs, from the tests, the analyze check and the owner's yes. Nobody types a status.

**Reason:** a status typed by hand can claim work that the tests did not prove.

**In plain words:** Nobody may write "done" by hand. A feature is "Built" because its tests say so, and "Live" because you said yes. Example: a row in Learning Notes' feature register turns to "Verified" only when its checks pass.

_In force: now. Source: CM:37._

### [P11] Seams kept on purpose

**Rule (STE):** Each project keeps its list of the seams that are kept on purpose once, in its own architecture file. Four skills (`codebase-design`, `improve-codebase-architecture`, `principle-minimize-reader-load`, `principle-laziness-protocol`) each get one pointer line: "listed seams stay; elsewhere apply the rule freely". Elsewhere, apply the one-adapter rule freely. Each listed seam gets a "kept on purpose" comment in the code.

**Reason:** some skills remove a layer that has only one user, and without this list they would remove a layer that is kept on purpose.

**In plain words:** Some skills say "remove a layer that has only one user". A few layers are kept on purpose, and the list of them is written once, so no skill removes them by mistake. Example: Learning Notes keeps its list in `rules/architecture.md`; `editor/mapping.ts` is on it, so a skill that sees only one user of that file must still leave it in place.

_In force: from the merge of this rule book; the pointer lines are in the four skills (16 Dec 2026); the code comments in each project are not built yet. Source: AUD:132 (D9); AUD:222; owner, 14 Dec._

### [P14] Bugs: triage, then six root-cause steps

**Rule (STE):** Sort a bug with Matt's `/triage` as it is: it sorts the report and writes the brief with testable acceptance checks; a builder fixes from the brief and writes a test for the fix. The older step "a bug changes the scenario before the code" is dropped. Find and fix with pstack's six steps: (1) reproduce the bug on the real app first, before any theory; (2) list the possible causes and rule them out one by one with runtime evidence, each time with the check that removes the most; no guess ships; (3) fix where the system first went wrong, with the smallest change the evidence justifies; (4) verify on the same surface that the original bug no longer happens; (5) look for every other place with the same fault; (6) put the failing test in before the fix. `/diagnosing-bugs` is the tool for a hard bug. A costly test is never skipped silently: inside a ticket that the plan approved, it runs; an unplanned one that is larger than a ticket (size scale: rule P02) is asked first (rough size, wait for the yes); only the owner's no skips the test, and the skip is logged with its reason. Report a test with no good place to put it the same way.

**Reason:** a fix that is not reproduced and traced may fix only a symptom, and then the same bug comes back.

**In plain words:** A bug is first made to happen again on the real app, then its true cause is hunted down step by step, then it is fixed at the root, with a test that would catch it next time. A builder never drops a test just because it is expensive. Example: a toast in the wrong corner of Learning Notes is first reproduced on the real screen, not guessed at from the code.

_In force: from the merge of this rule book. Source: AUD:136-138 (D20)._

### [P23] A start-of-work check

**Rule (STE):** A check at the start of each session catches a broken repo state. It is a SessionStart hook in the plugin, so nobody has to remember it. Outside a git folder it says only that the chat is a scratch session (rule P28). The same hook loads the short core of this book (rule F01) into every new chat.

**Reason:** a broken repo that is found after work starts wastes that work; Learning Notes once had a broken link to main.

**In plain words:** Before work starts, a small automatic check looks whether the project folder is healthy. Example: your Learning Notes folder once had a broken link to main (fetch failed), and it was found only after the work had begun. The same check also gives each new chat the short core of this book.

_In force: now (went ahead on 14 Dec under the two-way door rule; the owner can change it); the hook is not built yet. Source: NT 8; owner, 15 Dec 2026, page "Rule book version 1 answers", card 3 (the short core loads by itself)._

### [P24] The merged build skill

**Rule (STE):** One merged build skill is decided: Matt's ticket graph with the "next ready ticket" frontier; our check and review on every ticket, not once at the end; pstack's four questions before any split (what must finish first, what can run side by side, what is shared, the smallest safe split; a small job may answer "one builder, no split"). Role briefs (draft; advice, not fixed rules; no set count of helpers or levels). The product manager picks only the roles a project needs. (1) Product manager (Opus, the main chat, the guide on the step map): you own the whole product and talk with the owner. Understand the owner's goal, follow the route map, plan the work, and decide who does each part; job by job, do a piece yourself or hand it down. Keep your own context small: take short results, not details. Before work is called done, check it against what the owner asked for. (2) Area manager (Opus, one per area): brief in `agents/area-manager.md`; for a very big job it may split further. (3) Builder (Sonnet): brief in `agents/builder.md`. Each layer sends up only a short result. Each manager hands work down as a clear job card (the ticket), not a loose chat message. Every handoff can lose a detail, so add layers only for big jobs. Speed and good results come before token cost. These are the basics; any role may go beyond them whenever it gives the owner a better result (a builder only within its card). This replaces the older owner setting "two lanes at most on this PC". Our safe clean-up replaces Matt's "clean up all worktrees" step. The skill is `/my-workflow:build` (`skills/build/SKILL.md`), with the reviewer brief in `agents/reviewer.md`. It replaces `/implement` and `/implement-spec`. A screen ticket's look is shown to the owner once, in the pull request, with one screenshot per screen ticket. Builders read the project's known-mistakes list (a "Known mistakes" section in its quality list) until each line becomes a check (rule N01).

**Reason:** one build skill means one way to build in every project; a check on each ticket finds a crack before more is built on it; the manager fits the team to each job, and the check on each ticket keeps speed from costing accuracy.

**In plain words:** One skill runs the whole build: it picks the next ready ticket, lets a few builders work side by side, and checks each ticket as it finishes. The main Opus in your one chat is the product manager: it talks with you and plans, and hands big parts to Opus managers, who run Sonnet builders and send back a short result. It decides each time; there is no fixed number. Example: it fixes a tangled sync change itself and gives three simple Tags tickets to builders. It is built: you type `/my-workflow:build` at step 9.

_In force: built 17 Dec 2026 (`skills/build/SKILL.md`, `agents/reviewer.md`; the picture-lock check in `scripts/check-tickets.mjs`). Source: AUD:134 (D11); HO:121 item 2; PH; owner, 16 Dec 2026, by voice: the manager-and-helpers advice replaces the builder limit; corrected the same day: Opus sub-managers, Sonnet builders (`docs/questions/rule-book-fix-answers.md`, answer 5); owner, 17 Dec 2026, by voice: "Yes. Go, yes to all" (answer 35)._

### [N10] Old advice is dropped or reworded

**Rule (STE):** This book does not carry a rule that Anthropic's best practices call old advice: such a rule is dropped or reworded. A rule must help Claude. Three lines of the Learning Notes `CLAUDE.md` are flagged and are not carried into this book: the window numbers "one fresh builder window planned under 100K tokens, safety compaction at 120K never relied on" (CM:29); "no re-reading" (CM:52); the read limit "a helper reads no more than the files its brief names" (CM:70). The owner sees these three lines in the final read of this book. Version 3's length numbers stay as guides, not hard caps: a brief is under 200 words and points to files instead of pasting them; helper reports are 15 lines at most, summaries under 20, reviews under 25.

**Reason:** Anthropic found that advice written for older models holds current models back and costs tokens with no gain.

**In plain words:** Some old rules are what Anthropic's guide now calls old advice; they hold Claude back. Those are taken out. Example: "no re-reading" from the Learning Notes `CLAUDE.md` is one of them. Three such lines are named here so that you can look at them when you read this book and say whether they really go. Version 3's length numbers stay, but only as guides. Example: a Learning Notes builder brief may run past 200 words when the extra words make it clearer.

_In force: from the merge of this rule book. Source: CM:29, 52, 70; project memory "Decisions to review"; owner, 15 Dec 2026, page "Rule book version 1 answers", card 10 (length numbers stay as guides)._

## S6 Tests and proof

- See [G03] (never take away a feature, written in S1): later, one test per feature.
- See [G10] (the guard replay, written in S10): which proof counts where.
- See [A04] (Claude tests, the owner judges, written in S2): Claude runs each check and shows the proof.

### [F14] The format check

**Rule (STE):** Run `npx prettier --check` on every changed file.

**Reason:** Claude's edits can change spacing and line breaks by accident. With one format on every changed file, a review sees only the real changes, and a spacing change never hides a real one.

**In plain words:** Before Claude shows you its work, a tool checks that every changed file is tidy in the same way. Example: this rule book and its checking script passed the check before the pull request was opened.

_In force: now. Source: project goal._

### [F17] Stop the line

**Rule (STE):** A red test stops that ticket until the root cause is fixed. Never weaken, skip or delete a test.

**Reason:** work built on a failing test is built on a crack, and each new change makes the real cause harder to find. Skipping or weakening the test hides the fault instead of fixing it. Only that ticket stops, so the rest of the build goes on.

**In plain words:** When a test fails, that piece of work stops right there until the real reason is found and fixed. Example: a failing Tags test in Learning Notes is not skipped to keep the build moving.

_In force: now. Source: CM:42._

### [G02] The removed-tests list

**Rule (STE):** Keep every test that catches a real break of what the user sees; such a test is never removed. A test that is pinned only to the inside wiring of a part may be rewritten or removed after a deepening. The removal goes through the guard's `test-guard-reason:` channel. Each removed test gets one line in a "removed tests" list: what it checked and why it went. Check the list at every retro. This loosens rule G01.

**Reason:** a test of what the user sees protects a feature for good; a test of the inside wiring would block a rebuild that keeps the behaviour; the list keeps each removal visible.

**In plain words:** A test that checks what you can see ("search finds a note", "Undo works") stays forever. A test that only checks the hidden wiring may go when the wiring is rebuilt, but it must be written on a list that is read at every look-back. The owner chose this over Claude's pick.

_In force: from the merge of this rule book. Source: AUD:133 (D10)._

### [G12] The builder cannot change the reviewer's tests

**Rule (STE):** The builder does not change a test that the reviewer added or approved without the reviewer's new look. A hook enforces this.

**Reason:** a builder who can rewrite the exam can make a wrong result pass.

**In plain words:** The one who is marked by the exam may not quietly rewrite the exam. Example: when the reviewer approves the test "filter by red shows only red-tagged pages", the builder cannot later change it to make its code pass.

_In force: the rule, from the merge of this rule book; the hook is built (16 Dec 2026): `scripts/guard-reviewed-tests.mjs` with the register `.claude/reviewed-tests.json`, which only an agent with "review" in its name may change. Source: AUD:152 (Point 3); HO:122 item 3._

### [P09] Test seams are a two-way door

**Rule (STE):** The choice of a test seam is always a two-way door: the owner never approves test seams. The lead, who writes the Change in progress box, writes the test seam in the box next to the proof lines, with the fewest seams at the highest place possible. The builder writes the tests at that seam. A builder that finds a better seam writes the new seam and the reason in the box, and the reviewer checks it. Keep Matt's tdd line "Test only at pre-agreed seams" and add this local line to our tdd copy: "Local line (owner, 13 Dec): the pre-agreed seam is the one the lead wrote in the Change in progress box; the builder does not ask the owner. A builder that finds a better seam writes it and the reason in the box, and the reviewer checks it. A test at any seam follows pstack's test-behavior-not-implementation."

**In plain words:** A test seam is the spot where a test touches the app. Picking that spot is easy to change later, so you are never asked about it. The lead picks it and writes it down. Example: "Test seam: the tag list."

_In force: from the merge of this rule book; the local line is in the tdd skill (16 Dec 2026). Source: AUD:158 (4c gap 2 revised); VEL 8._

### [P12] Who writes the tests

**Rule (STE):** The builder writes the tests, test first. At the end of each ticket the reviewer checks every test. Where a test is missing, the reviewer names it and the builder adds it. The reviewer checks each test against pstack's rules: it fails for the right reason (the failure message quoted); it tests what the user sees and not the insides (break the behaviour and it must fail; change only the insides and it must pass); it is never bent to fit wrong code and never loosened. The reviewer stays read-only: it names the test, the builder writes it, the reviewer checks it again. For a bug, the lead first reproduces it on the real app, and the fix is also checked on the real app, not by tests alone.

**Reason:** a test written first proves it fails for the right reason. Claude tends to judge its own work too kindly, so a second judge who did not write the code finds the missing tests, and the builder cannot make a wrong result pass by changing the exam.

**In plain words:** The cheaper builder writes the tests; the stronger reviewer judges them and says which ones are missing. Example: for the tag chip ticket, the builder writes the tests first, and the reviewer notices there is no test for a tag with a very long name and asks for it.

_In force: now. Source: AUD:152 (Point 3); AUD:207 (D4)._

### [P13] Test runs by risk

**Rule (STE):** Per ticket: run the ticket's own tests and the type check locally at each small step; start the next step only when they are green. On every push: run the full test set in GitHub Actions on standard GitHub-hosted runners only; nothing merges without a green run on that exact version. Per pull request: someone who did not write the code checks the real app, and the proof is quoted from real output. A Stop hook enforces "no ticket ends without green and quoted output". Repeats are picked by risk: many repeats for risky parts, one run for simple screens. This replaces the old Tests line ("chromium on each merge; ipad-webkit nightly and before each release; 20 of 20 before a merge"). Run the tests that a change can break: the push guard's related-tests run also runs in the cloud, as part of the local checks and the Stop hook; there is no folder-to-test map. Show the real build error, not only an exit code.

**Reason:** small tests at each step catch a break at once and cost little; the full set runs on GitHub while Claude keeps working; only the exact version proven green merges.

**In plain words:** Small tests run at every little step. The big set of all tests runs on GitHub's computers on every push, so Claude keeps working meanwhile, and nothing is merged while it is red. Risky things are tested many times, simple things once. Example: in Learning Notes, Pencil and ink tests repeat many times; a simple settings screen runs once.

_In force: from the merge of this rule book; the Stop hook is built (16 Dec 2026): `scripts/stop-check.mjs` holds a builder agent that changed code until the project's test command in `.claude/stop-check.json` is green and the report quotes the output. Source: AUD:161 (Point 6); AUD:175, 176 (NT lessons 2, 6); HO:126._

### [P17] Sync and server checks in the Stop hook

**Rule (STE):** A check that the Stop hook runs fails a ticket when the ticket changes the code that sends data to the server and the ticket does not name that change. The reviewer also asks the scope question on every ticket: is there behaviour in the change that the spec did not ask for?

**Reason:** in the night test a ticket changed the code that sends data to the server without saying so; an unasked change there can harm users' data.

**In plain words:** A builder may not quietly start sending new data to the server. If a ticket touches that code without saying so, the ticket fails. Example: in the night test a ticket asked for a boards table on the device, and the builder also added boards to sync; nothing stopped it. In Learning Notes the watched folders are `src/sync/` and `supabase/`.

_In force: from the merge of this rule book; the Stop hook check is built (16 Dec 2026): the folders are listed as "watched" in the project's `.claude/stop-check.json`. The reviewer asks the question on every ticket (`agents/reviewer.md`, built 17 Dec 2026, rule P24). Source: AUD:180 (NT finding 1); HO:126._

### [P19] A check names and sets the live configuration

**Rule (STE):** A check names the configuration it runs with, and sets the live one. The doctor step of the project's verification skill checks the feature switches. It also checks, before the first drive and after any failure, that the running app is the right version and build and that the port is ours.

**Reason:** the first speed numbers were measured with every feature switch OFF and were wrong; a check is true only for the setup it ran on.

**In plain words:** A test must run on the app as your users have it, not on some default setup. Example: the first speed timings of Learning Notes ran with every feature switch OFF, the localhost default, so the numbers did not describe the real app.

_In force: from the merge of this rule book. Source: NT 4; AUD:179 (lesson 5, verify-app doctor)._

### [P20] An emulated device is for trends only

**Rule (STE):** Use an emulated device for trends only. Never report its number as the real device's own number.

**Reason:** the emulated device measured about 3 times slower than the real iPad, so its number is not the device's number.

**In plain words:** A pretend iPad on the PC can show "faster than yesterday" or "slower than yesterday". It cannot tell how fast the real iPad is. Example: WebKit on the PC was about 3 times slower than your real iPad.

_In force: from the merge of this rule book. Source: NT 5._

### [P22] "Not reported", never 0

**Rule (STE):** A number that was not measured shows "not reported". It never shows 0 or any other number.

**Reason:** a 0 looks like a real result and hides that nothing was measured; the night-test timer badge showed 0 when it had measured nothing.

**In plain words:** If nothing was measured, the screen must say so. A zero looks like a real result. Example: the timer badge in the Learning Notes test showed 0 when it had measured nothing.

_In force: from the merge of this rule book. Source: NT 7._

### [N01] A repeated mechanical review finding becomes a check

**Rule (STE):** When the reviewer finds the same mechanical mistake again and again, turn the rule into a check, with no new tools. Show the check to the owner first (rule P25). Where old code already breaks the rule, the check counts down: old cases are allowed, and a change may not add one. Prove each check on a real past mistake. The message of each check names the fix.

**Reason:** a person who reads code misses a repeated small mistake, and a machine check catches every case at no cost.

**In plain words:** If the same small mistake keeps coming back, a machine should catch it, not a person reading the code. Example: in Learning Notes, "no database from screens" goes into ESLint, and the counts of raw colour codes, pixel values and left/right-only spacing go into `check:ratchet`; the counts may only go down.

_In force: from the merge of this rule book; the Learning Notes checks are not built yet (one small ticket after it). Source: AUD:178 (NT lesson 1); HO:126; PH._

## S7 Review and release

### [A08] Merge checks run before the merge yes

**Rule (STE):** Run the checks that a merge needs, and report them, before asking the owner for the merge yes.

**Reason:** the owner's merge yes must rest on the results; in Learning Notes PR 109 the security warnings showed up only after the yes was asked.

**In plain words:** Claude first runs everything a merge needs and shows you the results. Only then does it ask "may I merge?". Example: for Learning Notes pull request 109, the security warnings (npm audit) showed up only after your yes, so you had to be asked a second time.

_In force: from the merge of this rule book. Source: NT 9._

### [P15] Review per ticket, deep review at release

**Rule (STE):** Our reviewer checks every ticket against its spec, skipping style, before the ticket is merged. Matt's smell list gives at most five non-failing notes. pstack's `/thermos` (two deep reviewers in parallel: bugs and security, code quality) runs once at release. The outside auditors (Codex, Cursor, Antigravity; read-only) audit once before each release, next to `/thermos`, and on any risky ticket: one that touches saved notes, sync or deleting (the list of risky tickets still needs a fixed definition). They no longer audit every built ticket the same day.

**Reason:** a quick check on each ticket finds a crack before more is built on it; the deep, costly review runs once, when the whole release can be seen.

**In plain words:** Every small ticket gets a quick check before it goes in, so a crack is found before more is built on it. The big, deep inspection happens once, before a release. Example: the Tags spec has three tickets; a crack in the tag field is caught before the chip and the search are built on it.

_In force: the reviewer on every ticket, the five notes and `/thermos` at release: now. The change for the outside auditors: from the merge of this rule book. Source: AUD:131 (D8); AUD:149, 150 (Point 2a, 2b)._

### [P16] The two inspector agent files

**Rule (STE):** In each of the two thermos inspector agent files: set `effort: medium` (use `high` for a big or risky release, with the reason logged); set `disallowedTools: Edit, Write, NotebookEdit`; keep Bash; keep both rubrics whole. Each inspector hands its report back as its reply, and the lead saves it to files in pstack's exact format. Remove the note "default base `main`": the base is the line the task names. The inspection runs once per release; after the fixes, a single checker checks only the fixes. Sort the findings into must-fix and can-wait. Each must-fix is a bug ticket (rule P14): test first, reviewer, the owner's look if it is on screen, then the re-check of the fixes. Release when must-fix is empty.

**In plain words:** The two deep inspectors think at medium depth, can read and run things but have no edit tools (the shell stays, so the lock is partial), and give their report to the lead, who saves it. Example: before a Learning Notes release, one inspector hunts bugs and security holes and the other judges code quality; neither has the edit tools.

_In force: from the merge of this rule book; the two agent files carry the change (16 Dec 2026, on its own branch). Source: AUD:163 (Point 8)._

### [P18] A storage change makes the next release a must-have update

**Rule (STE):** A storage change (a new table or a new database version) makes the next release a must-have update for every user. In planning, mark such a ticket as a one-way door. The read-back says it in plain words. Nothing is built before the owner's yes.

**Reason:** an old copy of the app can misread newly stored data, so every user must update; the owner must know this in planning, not after.

**In plain words:** If the way notes are stored changes, every user must update next time, because an old copy of the app could misread the new data. You are told this while planning, not surprised later. Example: "Boards will make everyone update next time, okay?"

_In force: from the merge of this rule book. Source: AUD:187 (NT finding 3); HO:126._

### [P21] Check against the spec, not a guess at it

**Rule (STE):** Check a change against its spec. The reviewer checks against the Change in progress box only. Do not check against a guess at what the spec says.

**Reason:** in the night test a toast passed a guessed check ("does it cover the status bar") while its spec said "bottom-right"; only the spec says what is right.

**In plain words:** To know whether something is right, read what was asked. Example: the Learning Notes toast was checked for "does it cover the top status bar" and passed; your toast spec said "bottom-right", and the toast failed that. The fail showed only when the spec was read.

_In force: now (the reviewer checks against the spec; from the merge of this rule book the spec is the Change in progress box, rule P06). Source: NT 6._

## S8 Models and effort

- See [N10] (old advice is dropped or reworded, written in S5): the window-size numbers are not carried.

### [M01] Roles

**Rule (STE):** Builders are Sonnet at medium effort, one planned ticket each. No Haiku is used in the build. The manager and the reviewer are Opus at medium effort: it runs the build, drafts ordinary specs, reviews each ticket once (the code against the spec, the look against the picture, the Design and quality check) and takes over when Sonnet failed the same thing three times. The manager itself makes a change that is smaller than a ticket. Whether a ticket goes to a helper is the manager's judgement (the advice in rule P24). The reviewer is never the writer of the change.

**Reason:** the stronger model plans and judges, where one mistake costs the most. Builders work on small tickets that each fit in one fresh window, which is where Anthropic found this split pays off. The writer never reviews its own change, because Claude judges its own work too kindly.

**In plain words:** The cheaper model does the building. The stronger model manages and checks. The smallest model is not used for building. Example: in Learning Notes, a Sonnet builder writes the tag chip and Opus reviews it once against the spec and the picture. Example: a one-letter typo ("Exprot") on the Learning Notes Export button is fixed by the manager itself, and a reviewer who did not write the fix still checks it; the manager gives the three Tags tickets to builders, by its own judgement (rule P24).

_In force: now. The tiny-fix and helper lines: from the merge of this rule book. Source: CM:21-22; owner, 15 Dec 2026, page "Rule book version 1 answers", card 8 (tiny fixes and helpers); owner, 16 Dec 2026, by voice (helpers are the manager's judgement, rule P24; builders stay Sonnet)._

### [M02] One escalation ladder: 3, 2, 1

**Rule (STE):** One ladder exists, written here; every other file points to it. Sonnet tries the same thing 3 times; then Opus at medium effort tries 2 times; then Opus at high effort tries 1 time; then the owner, last. Fable is not on the ladder. If a result falls short, raise the effort before changing the model. A try counts only if it differs from the one before. No new try starts without new evidence (a failing test, a trace, a measurement). Failures and questions go up the ladder by themselves; fix a stall at once.

**Reason:** the same try repeated does not fix a hard problem; more thinking first, then a stronger model, keeps the cost low and asks the owner only last.

**In plain words:** When a builder is stuck, it does not try the same thing forever. After three real tries the stronger model takes over, thinks harder, and only at the very end you are asked. Each try must be a new idea with new proof. Example: a Sonnet builder fails the same sync test three times; Opus takes the ticket over with the failing test output in hand.

_In force: from the merge of this rule book. Source: AUD:205 (D2); CM:24, 51; HO:126._

### [M03] Fable only when the owner chooses it

**Rule (STE):** Fable is never used automatically: not on the ladder, not for Opus's short questions, not for planning. Fable is used only when the owner chooses it: the owner opens a Fable window (for example for a stage plan, a phase plan or at the replan stop, rule F20). All other planning runs on Opus with the owner. For a hard case Opus raises its effort (high, then xhigh) before any change of model. Claude may recommend Fable now and then, with the reason; the owner decides. One exception: the `arena` skill may use Fable as one of its runners and in its judge pool, as its model list says. Owner's override log (rule F08): owner chose to let arena use Fable because a contest of several models gives better big designs; the reason against was that arena then runs Fable by itself on every big design or big change that calls it.

**In plain words:** The strongest model is very expensive, and the next one is really good. So the strongest one is used only when you switch it on yourself. Example: you chose Fable for writing this rule book; no helper may pick it by itself. The one exception is the contest skill, arena: there Fable is one of the cooks and may be a judge. Example: when `architect` runs arena for a big Learning Notes design, one of the four attempts may come from Fable.

_In force: from the merge of this rule book. The arena exception: from the merge of the prompt-audit fixes. Source: AUD:162 (Point 7); CM:23; owner, 15 Dec 2026, by voice ("allow it as an exception for Fable")._

## S9 Skills

- See [P01] (Spec Kit: two skills only, written in S4).
- See [P10] (`/prototype`, written in S4): the exception to "work skills by name only".

### [F15] Never change a Claude Code built-in

**Rule (STE):** Never change, replace or shadow a built-in command or a bundled skill of Claude Code. Put our way in our own skill with its own name, and run it after the built-in. Check our skill names against the built-in names again at each Claude Code update.

**Reason:** Anthropic updates the built-ins with each model, and a replaced built-in loses those updates.

**In plain words:** Anthropic updates Claude Code's own tools with every model. If we overwrote one, we would lose those updates. So we add our own tool next to it, with a different name. Example: our app checker is `verify-app`; Claude Code's own `/verify` stays as it is.

_In force: now. Source: AUD:173._

### [K01] Only the 7 flow skills are locked

**Rule (STE):** (1) The 7 flow-starting skills keep their lock (`disable-model-invocation: true`): `to-spec`, `to-tickets`, `build`, `triage`, `retro`, `grill-with-docs`, `chief-of-staff`. Only the owner starts them, by typing `/name`. At each point Claude recommends the next one in one line ("type /to-tickets now") and the owner types it. (2) A skill that a flow skill, the manager or a helper agent calls has no lock, so Claude can start it itself: `tdd`, `mp-code-review`, `grilling`, `domain-modeling`, `codebase-design`, `research`, `prototype`, `thermos`, `thermo-nuclear-review`, `thermo-nuclear-code-quality-review`, `verify-app`. (3) The plan (the spec and the tickets, made with the owner) names which helper runs at which step; the manager runs them as the plan says. In planning, Claude says in one line which helper it runs. (4) Always open Claude Code at the repo root, so that the custom helper agents exist. (5) Every other plugin skill follows the older rule (R3). An advice skill (its description says to apply it as guidance, for example the `principle-*` skills and best-practice or writing-style standards) loads by itself and is not on the menu; the advice skills are listed below the menu. A work skill (it does a job when it is called: review, write, rewrite, post, set up) runs only by name, or Claude suggests it in one line from the work-skills menu below and waits for a yes. The flag on the 7 flow skills is settled, and the helpers they call have none. The other work skills get no lock and no setting (owner, answer 34): the written menu rule is the mechanism. Claude suggests one of them from the step map's Skill: line or from the work-skills menu, and runs it only after the owner's yes. 19 menu skills keep the lock flag they came with from upstream; Claude cannot start those, so after the yes Claude says "type /name now" and the owner types it. No flag is added or removed. The owner's "continue" becomes "continue, plus the one command Claude names at each mode start".

**Reason:** the owner starts each big flow himself, so no big job starts without his word, and the helpers that the plan names run without a stop; a menu made by a script from the skill folders stays true when a skill is added or changed, and the start note leaves it out so the note stays short.

**In plain words:** You press the big buttons yourself (plan, build, look back). Once a big button is pressed, the manager may pick up any tool it needs, the ones the plan already listed. Example: you type `/my-workflow:build` for the Tags colour filter; it calls `/tdd` to write the test first and the code review on every ticket, without getting stuck.

**The work-skills menu** (49 skills: every plugin skill that does a job when it is called and is not one of the 7 flow skills in (1) or one of the helpers in (2); each line is the first sentence of the skill's own description; made by `scripts/skills-menu.mjs` from the skill folders):

- `/architect`: Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in.
- `/arena`: Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it.
- `/ask-matt`: Ask which skill or flow fits your situation.
- `/blast-radius`: Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code instead of writing it up.
- `/bro`: Restate the last message in plain human language, with no jargon.
- `/claude-handoff`: Hand the current conversation off to a fresh background agent that picks up the work immediately.
- `/correct`: Find the mistakes agents keep repeating in this repo and make each one impossible.
- `/create-verification-skill`: Generate a project-local verification skill that drives your app the way a user does — any language, framework, or platform.
- `/deslop`: Remove AI-generated code slop and clean up code style.
- `/diagnosing-bugs`: Diagnosis loop for hard bugs and performance regressions.
- `/git-guardrails-claude-code`: Set up Claude Code hooks to block dangerous git commands (push, reset --hard, clean, branch -D, etc.) before they execute.
- `/grill-me`: A relentless interview to sharpen a plan or design.
- `/handoff`: Compact the current conversation into a handoff document for another agent to pick up.
- `/how`: Use for "how does X work", code walkthroughs before changing something, and placement / ownership / layering questions ("where should this live", "which package owns this", "is this the right layer").
- `/improve-codebase-architecture`: Scan a codebase for deepening opportunities, present them as a visual HTML report, then grill through whichever one you pick.
- `/in-your-own-words`: Restate in your own words what you think the user's goals are and what problem they're trying to solve.
- `/ketchup`: Catch the user up on what changed in this chat since their last message, in plain words and small visuals.
- `/loop-me`: Grill me about specs for the workflows I want to build, within this workspace.
- `/maintain-verification-skill`: Periodic pass that keeps a project's verification skill and feature map honest: parallel source readers per feature, one live session driving every feature, at most one PR of proven corrections.
- `/migrate-to-shoehorn`: Migrate test files from `as` type assertions to @total-typescript/shoehorn.
- `/pr`: Use when writing a PR body.
- `/reframe`: Teach the expert words for what the operator is building, borrow words from neighboring fields that solved the same problem, then rewrite their description with them.
- `/scaffold-exercises`: Create exercise directory structures with sections, problems, solutions, and explainers that pass linting.
- `/setup-matt-pocock-skills`: Configure this repo for the engineering skills: set up its issue tracker, triage label vocabulary, and domain doc layout.
- `/setup-pre-commit`: Set up Husky pre-commit hooks with lint-staged (Prettier), type checking, and tests in the current repo.
- `/setup-project`: Set up a project repository with the seven default files and the "Project:" line, adding only what is missing.
- `/setup-ts-deep-modules`: Wire dependency-cruiser into a TypeScript repo so each package is a deep module, with implementation hidden in subfolders and reachable only through its entry-point files.
- `/sharpen`: Make a task deeper, not bigger, then rewrite the prompt.
- `/software-factory`: Shared language for designing a software factory: the tasks it runs and the services it plugs into.
- `/speckit-analyze`: Perform a non-destructive cross-artifact consistency and quality analysis across spec.md, plan.md, and tasks.md after task generation.
- `/speckit-checklist`: Generate a custom checklist for the current feature based on user requirements.
- `/speckit-clarify`: Identify underspecified areas in the current feature spec by asking up to 5 highly targeted clarification questions and encoding answers back into the spec.
- `/speckit-constitution`: Create or update the project constitution from interactive or provided principle inputs.
- `/speckit-converge`: Assess the current codebase against the feature's spec, plan, and tasks, then append any remaining unbuilt work as new tasks to tasks.md so implement can complete it.
- `/speckit-implement`: Execute the implementation plan by processing and executing all tasks defined in tasks.md.
- `/speckit-plan`: Execute the implementation planning workflow using the plan template to generate design artifacts.
- `/speckit-specify`: Create or update the feature specification from a natural language feature description.
- `/speckit-tasks`: Generate an actionable, dependency-ordered tasks.md for the feature based on available design artifacts.
- `/swarm`: Fan out N parallel workers, drain them, and return one report.
- `/teach`: Teach the user a new skill or concept, within this workspace.
- `/to-questionnaire`: Turn a decision you can't fully answer into a questionnaire for someone else to fill in.
- `/unslop`: Cut AI tells from any writing.
- `/wait-what`: Stop. That last message did not land: re-pitch it.
- `/wayfinder`: Plan a huge chunk of work (more than one agent session can hold) as a shared map of decision tickets on your issue tracker, and resolve them one at a time until the way to the destination is clear.
- `/why`: Use for 'why does X work this way', 'why we picked Y', design rationale, regressions, postmortems, or data-backed thresholds.
- `/wizard`: Generate an interactive bash wizard that walks a human through steps only they can perform.
- `/writing-beats`: Writing, exploit; assemble raw material into a journey of beats, grounding each term before a beat leans on it.
- `/writing-fragments`: Writing, explore: mine raw fragments, no structure yet.
- `/writing-shape`: Writing, exploit: shape raw material into an article, paragraph by paragraph.

**Advice skills** (27, not on the menu; they load by themselves when their description fits the work, R3): `benchmark-checklist`, `perfect-docs`, `principle-attack-the-premise`, `principle-boundary-discipline`, `principle-build-the-lever`, `principle-encode-lessons-in-structure`, `principle-exhaust-the-design-space`, `principle-experience-first`, `principle-explain-the-number`, `principle-fix-root-causes`, `principle-foundational-thinking`, `principle-guard-the-context-window`, `principle-laziness-protocol`, `principle-make-operations-idempotent`, `principle-minimize-reader-load`, `principle-model-the-domain`, `principle-never-block-on-the-human`, `principle-prove-it-works`, `principle-redesign-from-first-principles`, `principle-separate-before-serializing-shared-state`, `principle-sequence-verifiable-units`, `principle-subtract-before-you-add`, `principle-test-behavior-not-implementation`, `principle-type-system-discipline`, `technical-writing`, `typescript-best-practices`, `writing-for-agents`.

_In force: from the merge of this rule book; the mechanism for the other work skills is chosen: none, the written menu rule (answer 34). Source: AUD:126 (R3); AUD:182 (5); AUD:151 (2c); AUD:181 (NT finding 2); HO:122 item 3; VEL 9; answer 34._

### [K02] Our own /explain and verify-app

**Rule (STE):** `/explain` is our own skill. It is built from pstack's `/teach` (explain one thing now), Matt's `/teach` (teach a topic over several sessions) and Matt's `/wait-what`, plus the lessons of the audit: retell in your own words first; the two layers (an STE line, then a first-grader explanation with an example from the project); big, clear, labelled pictures and real screenshots first. It is a work skill (rule K01): it runs only by name, and it gets its line in the work-skills menu when it is built. The project's verification skill is named `verify-app`. It is built with `create-verification-skill` and runs after Claude Code's own `/verify`: `/verify /verify-app <what changed>`. Claude can call `verify-app` itself. Never keep a `.claude/skills/verify/` folder at the repo root. `/explain` is a universal skill, so it ships in the plugin (rule F02). It is not in plugin 0.1.0 yet.

**Reason:** no copied skill explains things the way the owner needs (own words first, two layers, pictures), and verify-app adds a real-app check after Claude Code's own check.

**In plain words:** Two tools are our own. `/explain` teaches you one thing in simple words with pictures. `verify-app` opens the real app and checks that a change works, after Claude Code's own check has run. Example: the video editor renamed its `verify` skill to `verify-app` in the trial; it was 5 path lines.

_In force: `verify-app`, now (each project makes its own). `/explain`: not built yet; in force when the skill is built in the plugin (no skill is changed with this book). Source: AUD:170, 171 (Part 3); AUD:190; VE1 "What this branch does" 4 and "What worked" (the rename; the inventory says VE1 B4)._

### [K03] Video editor hand lines that are not carried

**Rule (STE):** Four things that the video editor added by hand are not carried into the plugin: (1) `disable-model-invocation: true` on about 20 helper skills (rule K01 settles it: only the flow skills are locked); (2) "one question at a time in chat" in the grilling skill (rule A02 replaced it); (3) the pre-push hook that tests only the newest commit in a temporary worktree (the video editor keeps it as its own piece); (4) `docs/DECISIONS.md` in place of `docs/adr/`, the to-spec "Builds on" line and the `inbox/` rule (choices of one project each).

**Reason:** approved answers (rules K01 and A02) already settle three of them, and the fourth belongs only to the video editor.

**In plain words:** The video editor changed a few things by hand. An approved answer says otherwise for some, and the others belong only to the video editor, so the plugin does not take them. Example: the video editor had locked about 20 helper skills; the rule is that only the 8 big-button skills are locked.

_In force: now. Source: VEL 9-12._

### [I05] Skill names and the `my-workflow:` prefix

**Rule (STE):** Both name forms of a plugin skill work for the owner: the bare name (`/tdd`) and the long name (`/my-workflow:tdd`). In new text, write the long name. Do not change the bare names in existing text.

**Reason:** the owner's live test (15 Dec 2026, signed-in Claude Code on the owner's computer): typing `/tdd` showed `my-workflow:tdd`, and Enter ran it. Claude's own skill list has only the long names (read-only cloud check, 15 Dec, ARIA test log line 18), so the long name is the form that is sure to match. A change of the existing bare names fixes nothing, and in copied skills such as `ask-matt` it makes our copy drift from the source.

**In plain words:** When you type the short name, Claude Code fills in the long one for you, so both work. Claude writes the long name in new text, because that is the name it sees. Old text keeps its short names. Example: you can type `/to-tickets` and press Enter; a new line by Claude says `/my-workflow:to-tickets`.

_In force: now. Source: VE1 B8; VE1 L6; the owner's live test, 15 Dec 2026, reported by voice; the read-only cloud check, 15 Dec 2026 (ARIA `docs/TEST-LOG.md` line 18)._

## S10 Guards and settings

- See [G01] (never throw away or weaken a test, written in S1): the test guard.
- See [G04] (never lose notes or data, written in S1): the deny rules.
- See [G05] (never spend money or use logins without asking, written in S1): the ask list.
- See [G06] (never change an approved picture, written in S1): the approved folder and its guard.
- See [G07] (never sneak around a safety check, written in S1): the locked guard files.
- See [G12] (the builder cannot change the reviewer's tests, written in S6): the hook.

### [G08] The extra blocks

**Rule (STE):** The rule guard blocks the commands that throw away work: `git checkout .`, `git restore`, `git reset --hard`, `git stash drop`, `git stash clear`, `git clean`, `git branch -D`, `rm -rf`. It blocks a force push and a push to main. It is an extra layer behind the "Lock main" ruleset and the deny rules.

**Reason:** these commands erase work that cannot be brought back, and a second lock catches what the first lock misses.

**In plain words:** Some commands erase work that cannot be brought back. A guard stops them before they run. Example: `git reset --hard` in the video editor would wipe an afternoon of uncommitted edits; the guard says no.

_In force: now (built, MW #6). Source: AUD:211 (D22); HO:122 item 3; VEL 4; MW #6._

### [G09] The attack test

**Rule (STE):** An attack test for the guards runs in the CI of this repo. It proves that the guards still hold after every change: every attack is blocked and every honest command is allowed.

**Reason:** a change to the guards can open a hole without anyone noticing; only a test that attacks them shows that the lock still holds.

**In plain words:** A test plays the bad guy. It tries every known trick against the guards and must lose every time. Example: the video editor's attack test tried 144 attacks, and all were blocked.

_In force: now (built, MW #6). Source: VEL 5; MW #6._

### [G10] Replay the guards at merge

**Rule (STE):** Replay the file guards (the test guard and the rule guard) over the whole change of each pull request, as a required check, because hooks are not live in every session. Which proof counts where: (1) a live hook counts only in a signed-in session that was opened at the repo root; (2) in any other session (a cloud session, a helper outside Claude Code, a session started outside the repo root) the replay at merge is the guard for those two; (3) the attack test proves that the guard scripts themselves block what they must.

**In plain words:** The guards are like a doorman. In some sessions the doorman is not at the door. So before anything is merged, every change is walked past the doorman again. Example: a cloud session for the video editor started outside the repo root, and a write into `.claude/hooks/` went through; the replay caught such changes at the pull request.

_In force: the replay, now (built, MW #7). The line on which proof counts where: from the merge of this rule book. Source: VEL 6; MW #7; VE1 B2; VE1 L8; AUD:175 (night-test lesson 2)._

### [G11] Flag a changed test body

**Rule (STE):** Flag a changed test body, not only a test name that vanished. This check is part of the hook of rule G12. Prefer a clean-checkout run in CI for it.

**Reason:** a test with its name kept and its inside emptied still looks present but checks nothing.

**In plain words:** A test can be made useless without deleting it: keep the name and empty the inside. The guard must notice that too. Example: a test named "search finds a note" that no longer searches for anything.

_In force: from the merge of this rule book; built (16 Dec 2026) as part of the hook of rule G12, live and in the CI replay. Source: VEL 7; HO:122 item 3 (D4 hook)._

### [G13] A skip note is only words

**Rule (STE):** A pull request that uses a `push-guard-skip:` line or a `guard-change-approved:` line (rule G14) says so at the top of its description.

**Reason:** a skip note is only text and lets a change pass a guard, so the owner must see it before the merge yes.

**In plain words:** A skip note lets a change pass a guard. It is only a line of text, so you must see it at once. Example: a pull request that changes a guard file starts with "This pull request uses push-guard-skip: ..." so you cannot miss it.

_In force: from the merge of this rule book. Source: MW #7 "Doubt"; OWN item 4._

### [G14] The skip note is split in two

**Rule (STE):** Today one `push-guard-skip:` line does two things: it lets an approved change to a guard file or to an approved picture through the replay, and it makes `.githooks/pre-push` skip the type check and the tests. Split it into two markers. Such an approval never skips the tests.

**Reason:** one note opened two doors: approving a guard change also skipped the tests.

**In plain words:** One note should not open two doors. Saying "this guard change is approved" must not also mean "skip the tests". Example: in the video editor trial, the one skip line that would let the plugin install through would also have switched off the tests for that commit.

_In force: the rule, from the merge of this rule book; the two markers are built (16 Dec 2026): `guard-change-approved:` approves a guard or picture change in the replay, and `push-guard-skip:` is read only by a project's own pre-push hook. Source: VE1 B1; VE1 L2; MW #7 "Doubt"._

### [G15] The secret scan

**Rule (STE):** A secret scan runs on each push and blocks a push that holds a secret.

**Reason:** bots search GitHub for keys all the time and can use a leaked key within minutes. A pushed key stays in the history and must be replaced, so the only safe moment to catch it is before the push.

**In plain words:** Before anything is sent to GitHub, a guard looks for passwords and keys in it. Example: in the video editor trial the scan blocked a push of a fake key.

_In force: now (in the plugin's hooks, MW #1 and #6). Source: VE1 "Proof"; plugin hooks._

### [I02] The plugin loads a project's own guards

**Rule (STE):** The plugin loads the project's own guard files from `.claude/guards/*.mjs`. A project keeps no copy of the plugin's `lib.mjs`. A broken project guard fails loudly.

**Reason:** two copies of one helper drift apart, and a broken guard that fails silently gives a false sense of safety.

**In plain words:** A project may have extra guards of its own. The plugin runs it with the plugin's own helper, so there is one helper, not two copies that drift apart. Example: the video editor's inbox guard kept its own copy of `lib.mjs` in the trial, because it could not reach the plugin's.

_In force: now (went ahead on 14 Dec under the two-way door rule; the owner can change it); not built yet. Source: VE1 B5; VE1 L4._

### [I03] The attack test lives in the plugin

**Rule (STE):** The attack test lives in the plugin and takes each project's extra cases.

**Reason:** an attack test kept in each project broke when the guards moved; one shared test stays correct for all.

**In plain words:** One attack test for everybody, and each project hands it its own extra tricks. Example: the video editor's attack test had the old folder `.claude/hooks/` written into it and broke when the guards moved into the plugin.

_In force: now (went ahead on 14 Dec under the two-way door rule; the owner can change it); a project's extra cases are not built yet (not wired). Source: VE1 B6; VE1 L5._

### [I08] Permission rules stay in each project

**Rule (STE):** A plugin cannot carry permission rules. The deny list and the ask list stay in each project's `.claude/settings.json`, "the safety lock (the settings file)". Copy it once from the template when the project starts. After that, the project's own file is the only list. Do not keep a second list in the user settings (`~/.claude/settings.json`). The starter's ask list holds `Read(/docs/ARCHIVE.md)`: Claude asks before it reads the closed archive (rule F05). The plugin's rule guard (`scripts/guard-rules.mjs`, on Read, Grep, Glob and Bash) holds the same lock in every session, cloud sessions too: it lets Claude read the archive only when the owner's latest message says "open the archive", and it lets nobody edit the archive (entries are only added at the end).

**Reason:** Claude Code does not let a plugin carry permission rules.

**In plain words:** The plugin cannot bring the "never" and "ask first" lists with it; Claude Code does not allow that. So each project keeps its own lists in its safety lock (the settings file), and that file is the only list that counts. There is no hidden master list on the computer, because two lists can disagree and you cannot see a hidden one. The cost: a better list later means updating each project. Example: the video editor copied the lists from `templates/project-settings.json` and merged them into its own.

_In force: now (a platform fact, not a choice); one list per project, no user-scope list: owner, 16 Dec 2026, by voice (`docs/questions/rule-book-fix-answers.md`, answer 15); the archive lock: owner, 17 Dec 2026 IST, by voice ("Let's add it to the lock", answer 27). Source: README "What stays in each project"; Anthropic plugin docs._

## S11 Installing the plugin and moving a project onto it

- See [I02] (the plugin loads a project's own guards, written in S10).
- See [I03] (the attack test lives in the plugin, written in S10).
- See [I05] (skill names and the `my-workflow:` prefix, written in S9).

### [F02] The rule book lives in my-workflow

**Rule (STE):** The universal system lives in its own repo, `my-workflow`, as a Claude Code plugin with a catalog file. The repo holds this rule book, the skills, the helper agents and the hooks. Each project installs the plugin at project scope (a committed `.claude/settings.json`). Each project keeps only its own pieces. The one rule book becomes version 1.0, and each project updates from it.

**Reason:** when each project copies from another, the copies drift; one plugin gives every project the same rules and tools.

**In plain words:** The rules and tools live in one house of their own, and every project plugs that house in. No project has to copy from another project. Example: before this, the video editor had to copy its skills from the Learning Notes repo, and its copy fell behind.

_In force: now. Source: AUD:190._

### [I01] An approved migration path

**Rule (STE):** The install of the plugin retires guard files and rewires hooks, so the project's own replay blocks it. The path through: per project, one approved guard change, in a pull request that says so at the top (rule G13). The owner's merge is the yes.

**Reason:** the install removes guard files and looks like an attack to the project's own guards; one open, approved pull request is the safe way through.

**In plain words:** Moving a project onto the plugin looks like an attack to the project's own guards, because guard files are removed. So the move is done once, openly, in one pull request that says so in its first line, and your merge approves it. Example: in the video editor trial the replay flagged 6 files of the move.

_In force: together with rules G13 and G14 (the split skip marker). Source: VE1 B1; VE1 L1._

### [I04] Hand-edited skills are never replaced silently

**Rule (STE):** The install step compares the project's skills with the plugin's copies and shows the hand-edited lines to the owner for a yes. Nothing is replaced silently.

**Reason:** in the video editor trial 77 of 91 local skills differed from the plugin's copies, and a silent replace would lose the owner's hand edits.

**In plain words:** If a project changed a skill by hand, the install must show you those changes before they are lost. Example: in the video editor trial 77 of the 91 local skills differed from the plugin's copies, and nothing in the install steps warned about it.

_In force: together with the install step (not built yet). Source: VE1 B7; VE1 L6; VEL 8-10._

### [I06] Each project has a written environment rebuild

**Rule (STE):** Each project has a required setup script that rebuilds its environment. Claude runs it and proves it (rule A04). The rebuild section of the project's README points at it.

**Reason:** a cloud session starts on an empty computer; without a script, each session rebuilds by hand and can miss a piece.

**In plain words:** A cloud session starts on an empty computer. One script must be able to set everything up again. Example: the video editor trial first had to rebuild npm, the Python environment, the models and the system libraries before `npm test` could run.

_In force: now (went ahead on 14 Dec under the two-way door rule; the owner can change it); each project's script is not built yet. Source: VE1 B9; VE1 L7._

### [I07] Run the attack test before and after the install

**Rule (STE):** Run the attack test before the install of the plugin and again after it.

**Reason:** an install changes guard files, and the same score before and after proves that the install did not open a hole.

**In plain words:** Check that the guards hold, install, then check again that they still hold. Example: the video editor's attack test scored 146 of 146 after the install, the same as before.

_In force: from the merge of this rule book. Source: VE1 L6._

## S12 Project pieces (stay in each project, not universal)

- See [K02] (our own `/explain` and `verify-app`, written in S9): each project has its own `verify-app` recipe.
- See [K03] (video editor hand lines that are not carried, written in S9).
- See [I06] (each project has a written environment rebuild, written in S11).
- See [I08] (permission rules stay in each project, written in S10).
- See [N01] (a repeated mechanical review finding becomes a check, written in S6): the Learning Notes counts.

### [G16] Video editor: raw footage is read-only

**Rule (STE):** The video editor's `inbox/` folder (the owner's original recordings) is read-only for tools on the PC. A tool reads it and writes every edit as a new file in `out/`. New recordings can still be added.

**Reason:** the recordings are the owner's originals and cannot be recorded again. A tool that edits in place can ruin a file with one bad command, while an edited copy can always be made again from the original.

**In plain words:** Your original recordings are never touched. Every edit becomes a new file somewhere else. Example: a trimmed clip is saved in `out/`; the file in `inbox/` stays exactly as you recorded it.

_In force: now. Source: AUD:192; VEL 4, 12._

### [N02] Learning Notes: one table register

**Rule (STE):** One register in `db.ts` names every table once, with its choices (synced and how, in the backup, undoable, the update level that brought it). The 7 hand-written lists read from it. TypeScript refuses to build when a table has no register entry. A test compares the database's own runtime table list with the register. The database part card's label points to the register. The same ticket makes `db.ts` export the database version number once, and the tests read it. Only the update-level pin (`DB_LEVEL_PIN`) stays pinned on purpose.

**Reason:** seven hand-kept lists of tables drifted apart; one register and a build that fails on a missing entry stop that.

**In plain words:** The app had seven separate lists of its tables, and adding one table meant editing all seven by hand. The fix: one list, and the app will not build if a table is missing from it. Example: adding Boards asks at once "synced: yes or no?".

_In force: decided; not built yet: it is its own Learning Notes ticket, after this rule book is applied there. Source: AUD:188 (NT finding 4); PH._

### [N03] Learning Notes: show the build output in Playwright

**Rule (STE):** In `playwright.config.ts`, the `webServer` uses `stdout: 'pipe'`.

**Reason:** the test tool showed only "exit 2" and hid the real build error.

**In plain words:** When the build failed, the test tool showed only "exit 2" and hid the real error. One setting makes the real error visible. Example: a TypeScript error now prints its file and line.

_In force: from the merge of this rule book; not built yet (a small Learning Notes ticket after it). Source: AUD:176 (NT lesson 6); HO:126._

### [N04] Learning Notes: new screens follow V3's look

**Rule (STE):** A new screen follows V3's Sketchbook design. An existing screen keeps the old look until its move. Never both looks on one screen. The full rewrite of the old look in `rules/` comes at the phase end.

**Reason:** a screen with two looks looks broken to the user. Moving one screen at a time keeps feature work going, and each move is checked against its approved picture.

**In plain words:** New screens get the new look, old screens keep the old look until it is their turn, and one screen never mixes the two. Example: a brand-new screen is drawn in the Sketchbook look from its first day.

_In force: the scope line, now (done 10 Dec); the full rewrite of `rules/`, at the phase end. Source: AUD:143 (D16); HO:126._

### [N05] Learning Notes: rail icons and the Night theme

**Rule (STE):** The side rail follows the owner's own Obsidian rail ("Side bar, final"): ready-made Lucide icons at the 1.75 stroke, a flat grey strip with no logo tile, and the open space shown as an outlined rounded square with a soft fill. The 44 px tap target stays. Three points are asked with the build: the sparkle AI icon, the extra spaces in the picture, and the size of the buttons. The Graphite theme becomes the new Night theme.

**Reason:** the owner chose this look in the owner's own Obsidian design ("Side bar, final"), and ready-made icons stay consistent and cost no drawing time.

**In plain words:** The icons in the side bar of Learning Notes come from one ready-made icon set, like in your Obsidian design, instead of our own drawings. Example: Library is the slanted books icon; Review is the repeat arrows with a dark badge.

_In force: from the merge of this rule book, with the build (not built yet; it changes an approved picture; the Night theme waits until this rule book is applied in Learning Notes). Source: AUD:164 (Point 9); PH._

### [N06] Learning Notes: PC first, iPad as the design target

**Rule (STE):** Every action works by click, by key and by a 44 px target. Nothing is hover-only. The Pencil work is parked behind its switches, not dropped. An iPad reading check is made at each release. Every part card and bar spec carries "On the iPad later: what changes, what does not".

**Reason:** the owner builds on the PC now, but the iPad with the Pencil is the design target, so finger-size targets now save a redo later.

**In plain words:** The app is built for the PC first, but every button is already big enough for a finger. Example: a menu that opens only when the mouse hovers over it is not allowed.

_In force: now. Source: CM:38._

### [N09] Learning Notes: the six merge gaps are closed

**Rule (STE):** The six old merge gaps need no separate decision: (1) the clash answers onto the skills branch and (5) a Spec Kit section: the skills now live in this plugin (rule F02) and rule changes happen only here (rule F03); (2) step 2b: this book carries its approved changes (rule F01); (3) `test-writer.md` and `part-manager.md`: the agents come with the design of rule P24; (4) Matt's setup: the plugin ships `setup-matt-pocock-skills`, run per project when needed; (6) the three old Learning Notes branches (`fix/flaky-g1`, `slice/g1-c25`, `g1-c25b`) go to the branch clean-up step.

**Reason:** the plugin, this book and the build-skill design already cover all six gaps.

**In plain words:** Six small left-overs from the old plan no longer need doing, because the plugin, this book and the later build-skill design cover them. Example: the old branch `fix/flaky-g1` is one of three that wait for the clean-up.

_In force: now. Source: HO:125 item 6; PH._

## S13 Licences and credits

### [L01] Matt Pocock's skills

**Rule (STE):** Matt Pocock's skills (`mattpocock/skills`) are under MIT, "Copyright (c) 2026 Matt Pocock". The licence asks: keep the copyright notice and the permission notice in all copies. We comply: the upstream licence file sits, byte-identical, beside the copied skills at `skills/_licenses/matt-pocock/LICENSE`.

**In plain words:** Matt lets everyone use his skills if his name and his licence text stay with them. We keep his licence file, unchanged, next to his 40 skills. Example: `grill-with-docs` and `to-tickets` are his.

_In force: now. Source: upstream `LICENSE`; README "Licence and credits" (the inventory says "Not yet", line 66)._

### [L02] pstack's skills

**Rule (STE):** pstack (`michael-denyer/pstack-claude`) is under MIT, by Lauren Tan and Michael Denyer. Its thermos skills and agents are MIT, Cursor (`LICENSE-thermos`). `deslop` is MIT, Cursor (`LICENSE-cursor-team-kit`). The licences ask: keep all three notices. We comply: `skills/_licenses/pstack/` holds `LICENSE`, `LICENSE-thermos`, `LICENSE-cursor-team-kit` and `NOTICE-skills.md`, and `agents/LICENSE-thermos` sits beside the two thermo-nuclear agents.

**In plain words:** pstack's skills come with three licence notes, because parts of it came from Cursor. All three are kept, unchanged, next to the skills and the two inspector agents. Example: `architect` and `why` are pstack's.

_In force: now. Source: upstream `LICENSE`, `LICENSE-thermos`, `LICENSE-cursor-team-kit`, `NOTICE.md`._

### [L03] Spec Kit

**Rule (STE):** Spec Kit (`github/spec-kit`) is under MIT, "Copyright GitHub, Inc.". The licence asks: keep the notice. We comply: `skills/_licenses/spec-kit/LICENSE`.

**In plain words:** GitHub's Spec Kit may be used if its licence note stays. We keep it next to the 9 Spec Kit skills. Example: `speckit-clarify` is one of them.

_In force: now. Source: upstream `LICENSE`._

### [L04] HumanLayer's text in the pr skill

**Rule (STE):** The `show-me` text of HumanLayer (`humanlayer/skills`) inside Matt's `pr` skill is under MIT, "Copyright (c) 2026 HumanLayer". The licence asks: keep the notice. We comply: `skills/pr/LICENSE-humanlayer`, beside `skills/pr/CREDITS.md`, which credits it.

**In plain words:** A small piece inside one skill came from HumanLayer. Its licence note sits right next to that skill. Example: the visuals menu inside `pr` is that piece.

_In force: now. Source: `skills/pr/CREDITS.md`; upstream `LICENSE`._

### [L05] This repository's own licence

**Rule (STE):** This repository is under MIT, "Copyright (c) 2026 Priyanshu Badhana". The licence is the root `LICENSE` file.

**In plain words:** Anyone may use this rule book and these skills, also for money, if your name and the licence text stay with them. Your reason: "why don't we allow users to use it? If it is for their benefit, why not help them?"

_In force: now (owner, 14 Dec, by voice). Source: README "Licence and credits" (the inventory says "Not yet", line 66); project memory._

## What we dropped and why

Ways of working we tried and stopped, with the reason, so nobody goes back to an old mistake. The rows come from Version 3's "What we dropped" table, from rule N10 and from rule A05. Source: owner, 15 Dec 2026, page "Rule book version 1 answers", card 14 (handoffs and the dropped list).

| Old way                                                                                                                                                | New way                                                                                                                                            | Why                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Fable reviewed how things look, every time                                                                                                             | The manager (Opus) reviews each task once. Reviews run side by side, each in a fresh helper chat that sends back a short report (15 lines at most) | Fable is expensive. Fresh helper chats keep the main chat small and sharp.                                                    |
| The whole product built at once                                                                                                                        | Small phases that reach my device early                                                                                                            | Mistakes showed up only at the end. Small daily changes, tested daily, worked best (learning notes app, 6 to 12 Nov).         |
| Full checks only at night                                                                                                                              | Full checks every time work is saved, in parallel                                                                                                  | Problems piled up for days, and 26 failures turned up at once.                                                                |
| A "read the code first" rule                                                                                                                           | Dropped                                                                                                                                            | Claude does it anyway, and "Look first" covers the planning step.                                                             |
| A strict 20-word limit for everything                                                                                                                  | Only for writing meant for Claude, and only as a guide                                                                                             | It was too hard for me to read. Replies to me can be longer when that makes them easier to understand.                        |
| The window numbers "one fresh builder window planned under 100K tokens, safety compaction at 120K never relied on" (Learning Notes `CLAUDE.md`, CM:29) | Not carried (rule N10)                                                                                                                             | Anthropic's best practices call it old advice: such a rule holds Claude back.                                                 |
| "No re-reading" (Learning Notes `CLAUDE.md`, CM:52)                                                                                                    | Not carried (rule N10)                                                                                                                             | Anthropic's best practices call it old advice: such a rule holds Claude back.                                                 |
| The read limit "a helper reads no more than the files its brief names" (Learning Notes `CLAUDE.md`, CM:70)                                             | Not carried (rule N10)                                                                                                                             | Anthropic's best practices call it old advice: such a rule holds Claude back.                                                 |
| The size gate: for a job over about 30,000 tokens, give the owner a rough size and wait for the owner's yes (rule A05)                                 | No token gate on work the plan approved (rule A06)                                                                                                 | The owner already approved the plan and its size in planning, so a size question for each planned ticket only slows the work. |
