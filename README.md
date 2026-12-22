# my-workflow

The one universal rule book and skill set, packaged as a Claude Code plugin that every new project installs.

## Start here

1. **What it does.** It gives Claude Code one way of working for every project: a rule book, a map of 15 steps from the goal to the look back, a skill for each step, and guards that block forbidden actions (for example a deleted test, or a push to main).
2. **What you need.** Claude Code, git, Node 22 or newer, and a GitHub account.
3. **Install.** In Claude Code, type the two lines of step 1 under "Install in a project".
4. **Set up a project.** Create the repository on GitHub with the box "Add a README file" ticked, clone it, open Claude Code in that folder and type `/my-workflow:setup-project`. Claude makes the default files on a work branch, opens a pull request and tells you what to press.
5. **Start.** After you merge that pull request, open a new chat in the folder and say in one sentence what you want to build. Claude names each next step and the command to type.

**Status: in use since 19 Dec 2026.** It began as the newest skill set from Learning Notes (branch `claude/handoff-split-s05-s12-fquvve`, commit `21ac4c2`, with the `verify-app` fix), packaged as a plugin. It is not built from the video editor's 10 Dec copy, which fell behind (video editor `docs/WORKFLOW-LESSONS-SORTED.md`, lesson A). The video editor's own improvements are listed in `docs/VIDEO-EDITOR-LEARNINGS.md`; its stronger guards (items 1 to 5, owner's yes 14 Dec) are ported. Rule changes happen only in this repository.

## What is inside

| Folder             | What it holds                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `skills/`          | 93 skills: Matt Pocock's, pstack's, Spec Kit's and our own. Each runs as `/my-workflow:<name>`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `agents/`          | The two thermo-nuclear reviewers (used by `/my-workflow:thermos`), the area manager and builder briefs, and the reviewer brief used by `/my-workflow:build` (rule P24).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `hooks/hooks.json` | The guards, wired to every session that loads the plugin (the test guard on Edit, Write, MultiEdit and Bash; the push guard, secret scan and rule guard; the reviewed-tests guard, rule G12; the stop check on Stop and SubagentStop, rules P13 and P17; the step map and the start-of-work check on SessionStart, rules P27 and P23), and the decision check (before a question or proposal to the owner).                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `scripts/`         | The guard scripts: test guard, push guard, rule guard, secret scan, the decision check, their shared `lib.mjs`, `replay-guards.mjs` (replays the file guards over a whole pull request), `removed-tests.mjs` (how a test goes when the owner approved its removal, rule G02), `check-tickets.mjs` (the link check for ticket files, rule P04), `step-map.mjs` (the step map at the start of a chat, rule P27), `start-check.mjs` (says when a chat starts on an old copy or with red tests on GitHub, rule P23), `helper-start.mjs` (the short core for every helper when it starts, rule F01) and `setup-project.mjs` (the seven default files, rule P29). Tests: `node --test scripts/*.test.mjs` and `node scripts/sandbox/attack-hooks.mjs` (every attack blocked, every honest command allowed); GitHub Actions runs them, the guard replay and prettier on every pull request. |
| `templates/`       | `project-settings.json`, the starting `.claude/settings.json` for a project: it installs this plugin and carries the deny and ask rules; `CLAUDE-lines.md`, the lines every project's `CLAUDE.md` carries, with the map; `project/`, the starters for the other default files (rule P29) and four optional starters that are not default files: `docs/design/approved-pictures.txt`, `.claude/stop-check.json`, `.github/workflows/guard-replay.yml` and `.github/workflows/tests.yml`.                                                                                                                                                                                                                                                                                                                                                                                              |
| `.claude-plugin/`  | `plugin.json` (the plugin) and `marketplace.json` (our own catalog with this one plugin).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

The helper agents are in `agents/`: the builder (`builder.md`), the area manager (`area-manager.md`) and the reviewer (`reviewer.md`), from the design of the merged build skill (rule P24), plus the two thermo-nuclear reviewers. The product manager's brief is in `skills/build/SKILL.md`.

## Install in a project

1. Install the plugin in Claude Code:

   ```text
   /plugin marketplace add priyanahubadhana/my-workflow
   /plugin install my-workflow@my-workflow
   ```

2. In a new project, type `/my-workflow:setup-project`: it looks at the project's GitHub copy first, then adds the seven default files that are missing on a work branch, the safety lock included, and never overwrites a file (rule P29). It ends with what is true about GitHub's lock on main and with what the owner presses next. By hand instead: copy `templates/project-settings.json` to the project's `.claude/settings.json`, the safety lock (the settings file), once (merge by hand if one exists) and commit it. After that, the project's own file is the only list (rule I08). Everyone who opens the project is then offered the plugin at project scope.
3. `/my-workflow:setup-project` also writes the lines of `templates/CLAUDE-lines.md` into a new `CLAUDE.md`, or adds only the `Project:` line to an existing one. By hand instead: copy those lines and name the decision home.
4. For cloud sessions on claude.ai, add the plugin once to the account at claude.ai/customize/plugins.
5. Switch auto-update on for the `my-workflow` catalog in `/plugin`, because it is off by default for catalogs that are not Anthropic's.
6. Remove the project's old copies of these skills, agents and hooks from `.claude/`, so nothing runs twice.
7. Replay the guards on every pull request. Hooks are not live in every session (a cloud session, a helper outside Claude Code, a session that did not start at the repository root), so this catches what slipped past them before the merge. Add `.github/workflows/guard-replay.yml` to the project (the optional starter is `templates/project/.github/workflows/guard-replay.yml`):

   ```yaml
   name: Guard replay
   on: pull_request
   jobs:
     replay:
       uses: priyanahubadhana/my-workflow/.github/workflows/replay-guards.yml@main
   ```

   After the pull request that adds this file is merged and the check has run green once, make "replay / replay" a required check in the project's "Lock main" ruleset, where GitHub offers rulesets (the set-up says whether it does). It fails when the change deletes, empties or weakens a test (a test that went with its own line, rule G02, prints a NOTE line instead), raises a time limit (also through a constant, in that file or another), changes an approved picture (a new picture file at a listed path is not a change; a picture is checked against the list as it was before the pull request), a guard file, the deny list or the `test` script, or changes the name or body of a test listed in `.claude/reviewed-tests.json` without a new approval there (rules G11 and G12; a change to that register prints a NOTE line). The reviewer approves tests with the plugin's `scripts/reviewed-tests.mjs approve <test file>...` (the start note of each chat gives the plugin's folder); the live guard lets only an agent with "review" in its name do that. The ways through are the live guards' own: a `test-guard-reason: <at least 5 words>` comment on the line, or, for the rule guard only, a `guard-change-approved: <approved reason, at least 5 words>` line in the head commit's message. That line only approves the change; it never skips tests (rule G14). A project's own `.githooks/pre-push` reads only `push-guard-skip:` to skip its type check and tests, and must not read `guard-change-approved:`. To run it before a push, ask Claude to "run the guard replay": Claude runs the plugin's `scripts/replay-guards.mjs origin/main HEAD` from the project's root.

## What stays in each project

A plugin cannot carry permission rules (Anthropic's plugin docs), so the deny and ask lists stay in each project's `.claude/settings.json`, the safety lock (the settings file); the template above gives the starting list. There is no second list in `~/.claude/settings.json` (rule I08). Each project also keeps its own pieces:

- its CLAUDE.md facts and rules;
- its verification skill, made with `/my-workflow:create-verification-skill` and named `verify-app` (Learning Notes' `verify-app`; the video editor renames its `verify`);
- Learning Notes: the part cards, the table register and the `/next` command.

## What changed from the Learning Notes copy

- The hooks run from the plugin (`${CLAUDE_PLUGIN_ROOT}/scripts/`) instead of `.claude/hooks/`.
- The guards are the video editor's stronger ones (owner's yes, 14 Dec): the test guard (also on Bash), the shared `lib.mjs`, the push guard (installs `core.hooksPath` only to the project's own `.githooks`, no one PC's path) and the rule guard (without the video editor's `inbox/` rule). The rule guard also locks the plugin's own `hooks/` and `scripts/`.
- The template's allow and ask lists lost the two Learning Notes lines (Playwright and the `learning-notes` MCP server).
- Prettier formatting with Learning Notes' own settings (`.prettierrc.json`); no wording changed.

## The rule book

[`RULEBOOK.md`](RULEBOOK.md) holds the rules, and [`PRINCIPLES.md`](PRINCIPLES.md) holds the owner's principles. `node scripts/check-rulebook.mjs` checks that each ID of `docs/RULEBOOK-INVENTORY.md` is a rule exactly once.

## Licence and credits

This repository is MIT-licensed: see [`LICENSE`](LICENSE) (owner's choice, 14 Dec 2026). Almost every skill comes from others, also under MIT. Each upstream licence file sits, unchanged, beside the skills it covers:

- **Matt Pocock**, [`mattpocock/skills`](https://github.com/mattpocock/skills): 38 skills (`code-review` renamed `mp-code-review`; `implement` and `implement-spec` were merged into our own `build`, rule P24). Licence: [`skills/_licenses/matt-pocock/LICENSE`](skills/_licenses/matt-pocock/LICENSE).
- **pstack** by Lauren Tan, ported to Claude Code by Michael Denyer, [`michael-denyer/pstack-claude`](https://github.com/michael-denyer/pstack-claude): 44 skills (`architect`, `arena`, `swarm`, `how`, `why`, `unslop`, the `principle-*` skills and others), with Cursor's `deslop` and the thermos reviews. Licences and where each skill came from: [`skills/_licenses/pstack/`](skills/_licenses/pstack/); the thermos licence also sits in [`agents/`](agents/LICENSE-thermos).
- **Spec Kit** by GitHub, [`github/spec-kit`](https://github.com/github/spec-kit): the 9 `speckit-*` skills. Licence: [`skills/_licenses/spec-kit/LICENSE`](skills/_licenses/spec-kit/LICENSE).
- **HumanLayer** (Dex Horthy's `show-me`), [`humanlayer/skills`](https://github.com/humanlayer/skills): the visuals menu inside `pr`. Licence: [`skills/pr/LICENSE-humanlayer`](skills/pr/LICENSE-humanlayer); credit: [`skills/pr/CREDITS.md`](skills/pr/CREDITS.md).
