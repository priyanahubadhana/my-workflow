# The one combined list for the owner's go (18 Dec 2026)

Every question from 1 to 107 has an answer: yes, with Claude's pick, unless a note says otherwise. Nothing is built yet. One go from the owner builds the five pull requests below, in this order: 1, 2, 3, 4, 5. The guard pull request is alone. The owner merges each one. Answers, word for word: `docs/questions/final-plan-18-dec-answers.md`.

The six retro fixes are inside the list: A = question 6, B = 13, C = 15, D = 16, E = 1, F = 17. The verdict items (from the owner's audit file) are questions 19 to 63 and 76 to 99.

## Pull request 1: the guard (alone)

- 1. Fix E: the guard stops blocking safe commands: yes
- 2. Share the file-pattern matcher with the picture check: yes
- 3. The guard rule says more than the guard does: yes (pick: reword the rule now (in pull request 3); widening the guard itself is a later guard pull request, not in this go)
- 4. The test guard inside a ticket worktree: yes (pick: fix it now; the guard takes the project folder from the file's own place)
- 5. The settings starter: allow node: yes

## Pull request 2: the start note (how the rules reach a chat)

- 6. Fix A: the start note fits in what a chat keeps: yes
- 7. The start note also says where the book is: yes
- 8. The status line reaches every chat: yes
- 9. The steps rule says when to reload rules: yes
- 10. The skill menu: made by a script, kept out of the start note: yes
- 11. The principles file reaches every chat: yes
- 12. After a compact, the start line repeats: yes

## Pull request 3: the rule book catch-up

- 13. Fix B: CLAUDE.md names the decision home: yes
- 14. Move the still-true answers into docs/DECISIONS.md: yes
- 15. Fix C: answer 9 goes into the rules: yes
- 16. Fix D: remove rule lines that point at nothing: yes
- 17. Fix F: the state file and three finished Doubt lines: yes
- 18. Close the other Doubt lines with no change: yes
- 19. The book's opening names old projects: yes
- 20. Forty-nine rules still say "from the merge": yes
- 21. Step 13 and the feedback rule point to an issue tracker: yes
- 22. The work-in-progress list is missing three items: yes (pick: fix the rules first (fix D))
- 23. The never-ever rule on features has no reason: yes
- 24. The connector rule names one app's tools: yes
- 25. The guard-lock rule hides one weak spot: yes
- 26. The honesty rule has no reason line: yes
- 27. Thirteen rules have no reason line: yes
- 28. "How you can help" is said three times: yes
- 29. The old size rule is still printed: yes
- 30. The skill-building method sits inside a rule: yes
- 31. The decision rule does three jobs: yes
- 32. The weekly card cannot run: yes
- 33. The correct skill and the look-back rule disagree: yes
- 34. The replan count has no home: yes
- 35. The ticket rule says the format three times: yes
- 36. Two skills still talk about an issue tracker: yes
- 37. The to-spec rule still tells its build story: yes
- 38. Nobody folds the spec box after a merge: yes
- 39. Scratch chats keep no file: yes (keep it as it is: no change)
- 40. Two optional starter files: yes
- 41. The handoff has two homes: yes
- 42. The main chat's brief lives only in a rule: yes
- 43. Three old lines said twice: yes
- 44. The format rule names one tool: yes
- 45. The test rule repeats another rule: yes
- 46. The tdd skill asks you about seams: yes
- 47. The stop rule promises more than the hook does: yes
- 48. The server rule: say when it applies: yes (with the narrowed wording (the reviewer's scope question stays on every ticket))
- 49. "Risky tickets" has no definition: yes
- 50. The release rule still has finished to-dos: yes
- 51. The proof rule repeats the box rule: yes
- 52. The strongest-model rule has no reason line: yes
- 53. The skill count "7" versus "8": yes
- 54. One old project's history in a rule: yes
- 55. The replay rule: reason and starter: yes (a reason line, and the replay workflow as an optional starter file)
- 56. A built item still written as a to-do: yes
- 57. The safety lock: say what it really does: yes
- 58. "Becomes version 1.0" is old: yes
- 59. The old-project pieces of the book: yes
- 60. The skill count in the inventory: yes
- 61. The README is out of date: yes
- 62. The decision-check reminder stays: yes (keep it as it is: no change)
- 63. Three new checks for the rule book: yes

## Pull request 4: lesson G (the question skill, its card page, its check, the card rule)

- 64. Did the six-fix page (version 6) work for you?: yes (the new card way goes into the question skill, with the fixes of 18 Dec (see lesson G below))
- 65. Card order: picture, problem, today, after, question, pick: yes (card order: the problem, today, after, then the question)
- 66. No word limit on a card: yes
- 67. Each picture draws its own question: yes (his change: a repeated picture only if it fully fits both cards; Claude judges; the page check must not fail a page just for a repeat)
- 68. The question's own number on every block: yes
- 69. Decided items become go cards: yes (his condition: search earlier decisions by meaning too)
- 70. Setup cards show the skill's default next to your answer: yes
- 71. The skill reads Matt, pstack and Anthropic before it writes "no rule found": yes (each card names what was read, or says why not)
- 72. The 26-point "how to ask you" list goes into the skill: yes (his words: build the question skill in two or three layers (first frames the question, a later one adds the extras); a better way is allowed if the purpose stays)
- 73. Close the question-card Doubt lines: yes
- 74. Step 5 names only the grill skill: yes (his reason: one question at a time was 5 to 10 times slower)
- 75. The asking rule is said twice: yes
- 107. Where the word list sits on a card: picture first, then the word list

## Pull request 5: the skills sweep (with the three skill choices)

- 76. Five near-twin skills: no merge: yes (no merge of the five near-twin skills)
- 77. Eighteen skills: a "Not for the build workflow" note: yes (one note under the menu, plus a warning line inside setup-pre-commit and git-guardrails-claude-code)
- 78. The reviewer agent file: yes
- 79. ask-matt: yes
- 80. benchmark-checklist: yes (mark the two guides "not included, skip")
- 81. build: yes
- 82. create-verification-skill: yes
- 83. deslop: yes
- 84. domain-modeling numbers without the archive: yes (take the next number from one "Next number" line at the top of the decision file)
- 85. handoff: yes
- 86. in-your-own-words: yes
- 87. mp-code-review: yes
- 88. pr: yes
- 89. Three principle skills read like cut pieces: yes
- 90. Two principle skills say "scope freeze": yes
- 91. principle-never-block-on-the-human: yes
- 92. principle-subtract-before-you-add: yes
- 93. principle-test-behavior-not-implementation: yes
- 94. retro: yes
- 95. thermo-nuclear-code-quality-review: yes
- 96. thermos: yes
- 97. to-spec: yes
- 98. to-tickets: yes
- 99. Eleven more skills: small wording: yes
- 100. Spec Kit: how to keep the other seven off: yes (a "not for the build" note naming the seven, and "no scripts, list only" in each kept skill; no locks)
- 101. chief-of-staff: keep it, with local lines?: yes (keep it, with local lines: notes in docs/notes/, decisions in the decision file, tickets as files)
- 102. wayfinder: second planning method or not?: yes (put it under the "not for the build" note; the file stays)

## Only you can do these (no pull request)

- 103. PC test of the archive lock (pull request 28): yes (you run it on your PC (archive lock, pull request 28))
- 104. PC test of the build skill (pull request 36): yes (you run it on your PC (build skill, pull request 36))
- 105. The 9 Obsidian app notes and its local branches: yes
- 106. Close old threads whose questions are answered: yes

## Lesson G in full: what pull request 4 builds (from questions 64 to 75, 107 and the owner's words of 18 Dec)

Pull request 4 changes the question skill (`skills/to-questionnaire/`), its card page, the page check (`scripts/check-question-page.mjs`), the card rule A02 in the rule book, and two lines in `PRINCIPLES.md`.

1. The format line at the top of every page names the approved card format (owner, 05:55; question 64).
2. Card order: picture, word list, "decided before" box (only on a go card), the problem, today, after, the question, the options, the answer box, "Explain this", "Compare the ways", details for Claude (questions 65, 107; A02 changes to say so).
3. The picture draws its own question; a repeated picture only when it fully fits both cards; the check never fails a page for a repeat (question 67).
4. The question's own number on every block; no fixed "1 Look, 2 Pick" marks (question 68).
5. No word limit; the check only reports the count (question 66).
6. A decided item is a go card ("Already decided: what, when, where. Only your go is open"), with no option that reopens it; the skill searches earlier decisions by meaning before showing any card (question 69).
7. Setup cards show the skill's original default next to the owner's answer (question 70).
8. Up to three options per card, Claude's pick first and ticked, each option saying what we would lose; never a made-up option to reach three (owner, 14:24; replaces "2 to 4" in A02).
9. No made-up names: each project thing is called by its real name, with what it is and what it does (owner, 13:35; question 64).
10. Every reference names the things and says what they hold; a count always comes with its list; "the original text" becomes a quote or a one-line summary (owner, 14:20; question 64).
11. "Explain this" uses the Feynman technique: simple words, one short everyday comparison, then how it maps to the real thing (owner, 13:35 and 05:55).
12. "Compare the ways": its own fold, closed by default, on every card: our way today, Matt, pstack, Anthropic, and the best for Claude; each source names what was read or says plainly that it has no rule (owner, 14:24; question 71).
13. The 26-point "how to ask you" list becomes a file beside the skill; the skill is built in two or three layers (question 72).
14. A sample page: an example card either takes an answer or says clearly that the copy button skips it (owner's lesson, 13:33).
15. Questions 73 to 75: close the question-card Doubt lines; step 5 names the question skill too; the asking rule is said once.
16. Page check additions: the word-list terms must be real (a file, a skill folder, a rule-book or glossary term); a warning on a bare count with no list and on "original/old text" with no quote; each option has a "what we lose" line; the compare fold is present and filled.

Where items 9 to 11 live: two lines in `PRINCIPLES.md`, and A02, the read-back rule P07 and the explain rule K02 point to them. This is Claude's pick (a detail no answer names; logged). The downside: one more file to open. Putting them in A02 alone would miss the rule book's "In plain words" lines and reports.

## Order and overlaps (checked for clashes)

- Pull requests 3 and 4 both change `RULEBOOK.md` (pull request 4 only rule A02 and its neighbours). Pull request 4 starts from pull request 3 after its merge, so there are no clashes.
- Pull request 2 makes `PRINCIPLES.md` reach every chat (question 11). Pull request 4 adds two lines to it. Merge 2 before 4.
- Question 3: the rule is reworded in pull request 3. Widening the guard itself is a later guard pull request, not in this go.
- Options "up to three" (14:24) replaces A02's "2 to 4" (15 Dec). It is the owner's own later word, so it wins, and A02 is changed in pull request 4.
- Question 107 (picture, then word list) and the 05:55 "words first" rule: settled by 107.
- No clash found between the 107 answers and the rule book after these changes.

## Still open

- Nothing waits for an answer. The one go is the only step left.
- Owner-only, after the go or at any time: questions 103 and 104 (PC tests), 105 (Obsidian notes and branches). Question 106 (close old threads) is done by the control panel, not by a pull request.
- Later, on its own yes, not in this go: widening the guard (question 3).
