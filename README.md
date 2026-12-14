# my-workflow

The one universal rule book and skill set, packaged as a Claude Code plugin that every project installs: Learning Notes, the video editor, the Skill Lab and the Obsidian project.

**Status: version 0.1.0, a draft.** It is the video editor's trial copy (Learning Notes `docs/questions/NIGHT-TEST-DECISIONS.md` item 8), moved here unchanged except where a line only fitted the video editor. The one rule book becomes version 1.0. Rule changes happen only in this repository.

## What is inside

| Folder             | What it holds                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `skills/`          | 91 skills: Matt Pocock's, pstack's, Spec Kit's and our own. Each runs as `/my-workflow:<name>`.                                          |
| `agents/`          | 5 helper agents: builder, phase-manager, reviewer and the two thermo-nuclear reviewers. Each is `my-workflow:<name>`.                    |
| `hooks/hooks.json` | The guards, wired to every session that loads the plugin.                                                                                |
| `scripts/`         | The guard scripts: test guard, rule guard, push guard, secret scan and their shared `lib.mjs`.                                           |
| `templates/`       | `project-settings.json`, the starting `.claude/settings.json` for a project: it installs this plugin and carries the deny and ask rules. |
| `.claude-plugin/`  | `plugin.json` (the plugin) and `marketplace.json` (our own catalog with this one plugin).                                                |

## Install in a project

1. Copy `templates/project-settings.json` to the project's `.claude/settings.json` (merge by hand if one exists) and commit it. Everyone who opens the project is then offered the plugin at project scope.
2. Or install it by hand in Claude Code:

   ```text
   /plugin marketplace add priyanahubadhana/my-workflow
   /plugin install my-workflow@my-workflow
   ```

3. For cloud sessions on claude.ai, add the plugin once to the account at claude.ai/customize/plugins.
4. Switch auto-update on for the `my-workflow` catalog in `/plugin`, because it is off by default for catalogs that are not Anthropic's.
5. Remove the project's old copies of these skills, agents and hooks from `.claude/`, so nothing runs twice.

## What stays in each project

A plugin cannot carry permission rules, so the deny and ask lists stay in each project's `.claude/settings.json` (the template above gives the starting list). Each project also keeps its own pieces:

- its CLAUDE.md facts, including its architecture lines and any read-only folders (the agents read them from there);
- its verification skill, made with `/my-workflow:create-verification-skill` (the video editor's `verify`, Learning Notes' `verify-app`);
- project guards, such as the video editor's raw-footage rule for `inbox/`, which moves back into that project as a project hook;
- Learning Notes: the part cards and the table register.

## What changed from the trial copy

- The video editor's own `verify` skill stayed in the video editor.
- The rule guard lost its `inbox/` and `ffmpeg` raw-footage rule (a video editor rule, see above).
- The builder, phase-manager and reviewer agents point at the project's CLAUDE.md for architecture lines and read-only folders, instead of naming the video editor's.
- The hooks run from the plugin (`${CLAUDE_PLUGIN_ROOT}/scripts/`) instead of `.claude/hooks/`.
- `ffmpeg` and `ffprobe` left the template's allow list.

## Open before 1.0

- The one rule book itself (Learning Notes handoff, Pending item 7) and the small yeses (item 3).
- Licence notices for the skills that come from Matt Pocock, pstack and Spec Kit, and a licence for this repository.
- The owner's "Lock main" ruleset on this repository.
