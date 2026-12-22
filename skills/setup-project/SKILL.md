---
name: setup-project
description: Set up a project repository with the seven default files and the "Project:" line, adding only what is missing. Use when the owner types /setup-project, or asks to set up or start a new project with this plugin.
---

# Set up a project (rule P29)

A plugin install runs no code, so this skill makes the project's default files. It runs on auto: do not ask the owner "do it yourself or shall I?" (owner, D-0015 (answer 22), 17 Dec 2026).

The owner's rules for this skill:

- a) Only add missing files. Never overwrite a file.
- b) Make only the seven default files, plus the `Project:` line in an existing `CLAUDE.md` that has none.
- c) Stay inside one project folder.
- d) Copy the safety lock (the settings file) from the plugin's starter. Never link it.
- e) Leave project-only things blank for the owner: the quality list, the tool picks and the checks before a pull request. Claude proposes each of them on a question card; a line stays blank until the owner says yes or corrects it (owner, 19 Dec 2026).
- f) End with one list: created, and skipped because it already existed.

The seven default files: `CLAUDE.md` (the `Project:` line and the map), `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json` (the safety lock).

## Steps

1. Find the project folder: the root of the git repository this chat works in (`git rev-parse --show-toplevel`). If the folder is not in a git repository, stop and say so; make no file. A repository that has no `Project:` line yet is the normal case for this skill: go on.
2. Find the project name. Use the owner's words if they named it. Otherwise use the repository folder's name. Do not ask.
3. Run the script. It looks at the project's GitHub copy first, makes the work branch `setup-project` from GitHub's main, and then does rules a) to f) by itself:

   ```bash
   node "${CLAUDE_SKILL_DIR}/../../scripts/setup-project.mjs" "<project folder>" --name "<name>"
   ```

   If `${CLAUDE_SKILL_DIR}` is not filled in, use the folder that holds this `SKILL.md`: the script is `../../scripts/setup-project.mjs` from it.

4. If the script prints one line that starts with "Not set up yet:" (exit code 3), it made no file: say that line to the owner as it is, and stop. Run the script again when the owner says the thing is done. Do not make the main branch on GitHub yourself, and do not push to main (rule F13, D-0027).
5. Otherwise show the owner the script's list exactly as it printed it: the part above the line that starts "For Claude". Add nothing to the list. The lines under "For Claude" are for you.
6. If the list has "Do not commit yet", do not commit: show the owner the two `git config` commands from the list, and commit after the owner has run them. Otherwise commit only the files in the "Created" list, and `CLAUDE.md` if the list says a line was added, on the work branch that the list names. Use one commit, for example "Set up the default files (rule P29)". Push only the work branch, with the command the script gives, and open a pull request. Write its text yourself, short and plain (what was made, what was skipped, what is still blank, and the line "GitHub's lock on main: ..."); the `/my-workflow:pr` skill is for a feature's pull request, not for this one. Never commit on main and never push to main.
7. Say to the owner, in this order: that this folder is now set up as the project `<name>`, so the words "save nothing" at the top of this reply held only until now; the pull request's link; the line "GitHub's lock on main: ..." from the script, as it is; what is still blank in `CLAUDE.md` (the quality list, the tool picks and the checks before a pull request) and that the README gets the project's goal, stages and phases at the first step of the work; and last, the heading "Your next step:" with the three closing lines from the script under it, as they are, so that nothing comes after them:
   - Press "Merge pull request" on GitHub: open the link above, press that green button, then "Confirm merge".
   - Then open a new chat in this folder and tell me in one sentence what you want to build, for example: "An app that finds blurry and duplicate photos on my PC and lets me delete them safely."
   - From there I take you through the 15 steps of the work (0 to 14), one at a time, and the top of each of my messages says the step and what you do next. Your questions come on a page, the big one at step 5.

   This chat began as a scratch session, so this reply has no `Step:` item at its top (rule F10); the next chat has one, from the `Current step: 0 Project heading` line that the pull request brings.

## Do not

- Do not edit, merge or "improve" a file that already existed, also when it looks incomplete.
- Do not make any other file or folder. A later file gets its own map line in `CLAUDE.md`, in the commit that adds it.
- Do not fill in the quality list or the tool picks.
