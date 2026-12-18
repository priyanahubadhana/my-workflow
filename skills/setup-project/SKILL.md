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
- e) Leave project-only things blank for the owner: the quality list and the tool picks.
- f) End with one list: created, and skipped because it already existed.

The seven default files: `CLAUDE.md` (the `Project:` line and the map), `README.md`, `CHANGELOG.md`, `docs/DECISIONS.md`, `docs/IDEAS.md`, `docs/STATE.md` and `.claude/settings.json` (the safety lock).

## Steps

1. Find the project folder: the root of the git repository this chat works in (`git rev-parse --show-toplevel`). If the chat is a scratch session (rule P28: no git repository), stop and say so; make no file.
2. Find the project name. Use the owner's words if they named it. Otherwise use the repository folder's name. Do not ask.
3. Run the script. It does rules a) to f) by itself:

   ```bash
   node "${CLAUDE_SKILL_DIR}/../../scripts/setup-project.mjs" "<project folder>" --name "<name>"
   ```

   If `${CLAUDE_SKILL_DIR}` is not filled in, use the folder that holds this `SKILL.md`: the script is `../../scripts/setup-project.mjs` from it.

4. Show the owner the script's list exactly as it printed it. Add nothing to the list.
5. If the list ends with "Do not commit yet", do not commit: show the owner the two `git config` commands from the list, and commit after the owner has run them. Otherwise commit only the files in the "Created" list, and `CLAUDE.md` if the list says a line was added. Use one commit, for example "Set up the seven default files (rule P29)". Do not push to main.
6. Tell the owner in one line what is still blank for them: the quality list, the tool picks and the checks before a pull request in `CLAUDE.md`, and the README's opening lines.
7. Check that the project's GitHub copy has a `main` branch: `git ls-remote --heads origin main`. If there is no `origin`, or it prints nothing, tell the owner in one line: "Create the repository on GitHub with the box 'Add a README file' ticked, so that main exists; I never push to main (rule F13)." When it exists, run `git fetch origin`, make the work branch from `origin/main`, and bring the setup commit onto it with `git cherry-pick`; then push only the work branch and open a pull request. The push guard stays closed for main (D-0027).

## Do not

- Do not edit, merge or "improve" a file that already existed, also when it looks incomplete.
- Do not make any other file or folder. A later file gets its own map line in `CLAUDE.md`, in the commit that adds it.
- Do not fill in the quality list or the tool picks.
