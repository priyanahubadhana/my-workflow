# What the video editor learned: for the owner's yes (14 Dec 2026)

The video editor ran on a copy of the skill set taken on 10 Dec. It found and fixed things the Learning Notes set does not have yet. By the owner's rule, these flow back into the rule book only on the owner's yes, so none of them is in this plugin.

Each item was checked first against the approved answers (Learning Notes `docs/questions/conflicts-2026-12-09/README.md`, "Owner's answers") and against the video editor's own sorting (`docs/WORKFLOW-LESSONS-SORTED.md`, branch `claude/sort-workflow-lessons`). Sources are on video-editor main: `.claude/hooks/`, `.githooks/pre-push`, `scripts/sandbox/`, `docs/WORKFLOW-LOG.md`.

## Needs a yes

1. **Stronger test guard** (`guard-tests.mjs`, 263 lines against 130). It also counts vitest's `retry`, `testTimeout` and `hookTimeout` as weakening, and its Bash branch reads each command word by word (Learning Notes' copy matches the raw text), so more ways of deleting, emptying or copying over a test are caught (`mv`, `cp` over a test, `tee`, `sed -i`, `dd`). Rests on: R2 rule 1 and Pending item 3 (the Bash matcher). Claude's pick: yes, take it as the base, with two known fixes added: `fit (` inside a test title is not a focused test (lesson 16), and a time limit raised through a named constant is still a raised time limit (log line 107).
2. **Shared helper for the guards** (`lib.mjs`, 133 lines against 9). Splits a command line safely (quotes, `;`, `&&`, pipes, `bash -c`, `eval`), finds the git subcommand behind git's own options, and turns Windows and POSIX paths into one form. Items 1, 3 and 4 need it. Claude's pick: yes, together with item 1.
3. **Stronger push guard** (`push-guard-noverify.mjs`, 121 lines against 53). It also blocks git aliases that skip hooks, shortened `--no-veri`, and `GIT_CONFIG_*` tricks. It also removes a plain bug in the Learning Notes copy: the one allowed install command names `C:/Users/pc/Downloads/learning-notes/.githooks`, which only works on one PC. Claude's pick: yes.
4. **Rule guard** (`guard-rules.mjs`, new). Blocks commands that throw away work (`git checkout .`, `git restore`, `git reset --hard`, `git stash drop` and `clear`, `git clean`, `git branch -D`, `rm -rf`), pushes to main and force pushes. It also locks the approved pictures, the guard files themselves, the deny list in `settings.json` and the `test` script in `package.json`. Rests on: D22's four extra push-guard blocks, rules 6 and 7, and lessons C and D, whose root fix is protection at a place that can't be tricked (the GitHub "Lock main" ruleset and deny rules). Claude's pick: yes, as an extra layer behind the ruleset and deny rules, without the video editor's `inbox/` raw-footage rule, which stays a video editor project piece.
5. **Attack test for the guards** (`scripts/sandbox/attack-hooks.mjs`, 144 attacks, all blocked). It proves the guards still hold after every change. The plugin decision of 14 Dec says the plugin repo needs its own checks. Claude's pick: yes, as this repository's own test, run in GitHub Actions.

## Already settled, no yes needed (goes into the rule book as approved)

6. **Replay the guards at merge** (`scripts/sandbox/replay-guards.mjs`). Settled by lesson 2 and Point 6: the GitHub Actions run also runs the guard replay (sorted lesson 1).
7. **Flag a changed test body, not only a vanished test name** (compare-tests). Part of the D4 hook mechanism, already a small yes (Pending item 3); the 14 Dec research prefers a clean-checkout run in CI (sorted lesson A).
8. **Skill lines the video editor added by hand.** "When the owner is away or says you decide, take the recommended answer and log it" (grilling, setup-matt-pocock-skills, to-spec, to-tickets) is settled by Point 5 and goes into the rule book once, not into each skill. The tdd seams line is settled by Point 4c gap 2. The prototype line is settled by D12.

## Not carried (an approved answer says otherwise, or it belongs to one project)

9. `disable-model-invocation: true` on about 20 helper skills. Finding 2 settled it: only the 8 flow skills are locked, helpers stay callable.
10. "One question at a time in chat" (grilling). Point 10 replaced it with questionnaire pages.
11. The pre-push hook that tests only the newest commit in a temporary worktree. In Learning Notes, Point 6's Stop hook and GitHub Actions do this job; the video editor keeps its hook as its own piece.
12. `docs/DECISIONS.md` in place of `docs/adr/`, the to-spec "Builds on" line, and the `inbox/` rule: project choices of one project each.

## Owner's answer (14 Dec 2026, by voice)

**Yes to items 1 to 5, with Claude's picks** (owner: "I like them, add them"). The audit done before asking found every one already settled by an approved answer; only the owner's yes to carry video editor learning into the rule book was missing:

- Items 1 and 2: R2 rule 1 (never weaken a test; the Bash matcher was decided, only its timing was left to the small-yeses round) and the 14 Dec root fix for lessons C and D (lock at the place that cannot be tricked; text guards stay as an extra layer).
- Item 3: D22 (A + C, the extra blocks in our own guard) and R2 rule 7. The hard-coded `C:/Users/pc/...` path is a bug and is fixed on the way.
- Item 4: D22, R2 rules 3, 6 and 7 (all "later, on the owner's yes": decided, timing open) and the 14 Dec lesson C and D root fix. Without the `inbox/` rule (a video editor piece).
- Item 5: the automatic-checks rule (13 Dec, reworded 14 Dec) and the plugin decision (the plugin repo has its own checks).

Matt (git-guardrails-claude-code: a hook on Bash), pstack (encode lessons in structure) and Anthropic ("make it a hook, a deny rule, or a managed setting") all agree with these answers.

**Lesson 6, workflow (owner's yes, 14 Dec):** the questionnaire page of pull request #2 was made before the decision check hook (pull request #4) and was shown without being checked again, so it asked five settled questions. Root cause: "later, on the owner's yes" was read as "not decided". Fix, in the existing check (no new rule): the decision check hook text and the "Already decided?" template line now say that such an answer is decided, only its timing open, and that a page made earlier is checked again before it is shown.

**Next:** items 1 to 5 are ported into the plugin (scripts, `hooks/hooks.json`, the attack test in GitHub Actions; see `CHANGELOG.md`). Item 6 (the guard replay) is ported too. Still to do: write them into the one rule book.
