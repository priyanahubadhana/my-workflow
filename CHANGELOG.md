# Changelog

## 0.1.0 (draft), 14 Dec 2026

- Owner's yes (14 Dec) to the video editor learnings 1 to 5 and lesson 6, recorded in `docs/VIDEO-EDITOR-LEARNINGS.md`. Lesson 6 fix: the decision check hook and the "Already decided?" line now treat "later, on the owner's yes" as decided (timing open) and re-check an earlier questionnaire page before it is shown.
- Decision check hook (owner's yes, 14 Dec): a UserPromptSubmit hook (`scripts/decision-check.mjs`) adds one reminder to each owner message: before a question or proposal, search the decision home, compare our way, Matt's, pstack's and Anthropic's, give the pick and the case against, and say how the owner can help. Simple replies (four words or fewer, no question mark) get nothing. During a build it only logs a "Doubt:" line. Tests in `scripts/decision-check.test.mjs`.
- `templates/CLAUDE-lines.md`: the "Already decided?" and "Decision home" lines (owner's yes, 14 Dec), copied into each project's `CLAUDE.md`.
- First draft: the newest Learning Notes skill set (branch `claude/handoff-split-s05-s12-fquvve`, commit `21ac4c2`) as a plugin: 91 skills, the two thermo-nuclear reviewer agents, and the test guard, push guard and secret scan wired as Learning Notes wires them.
- The video editor's own improvements are listed in `docs/VIDEO-EDITOR-LEARNINGS.md` for the owner's yes, not copied in.
