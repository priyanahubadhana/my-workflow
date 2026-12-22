# PC test: `/setup-project` (rule P29, build 5)

About 10 minutes on the owner's Windows PC, in PowerShell. It uses a fresh copy of the plugin from main (or from the branch under test: add `-b <branch>` to the clone) and a throwaway project, so nothing real is touched.

## Steps

1. Get the plugin (main; for a branch under test add `-b <branch>`):

   ```powershell
   cd C:\claude
   git clone https://github.com/priyanahubadhana/my-workflow.git mw-build5
   ```

2. Make a throwaway project the way every project starts (rule P28: every project has its own GitHub repository). On GitHub, create a new private repository named `setup-test` and leave every box unticked, so that it is empty. Then clone it:

   ```powershell
   cd C:\claude
   git clone https://github.com/<your name>/setup-test.git
   cd setup-test
   ```

3. Start Claude Code with the test plugin: `claude --plugin-dir C:\claude\mw-build5`
4. Type: `/my-workflow:setup-project`
5. On the repository's GitHub page, add a README file. Then tell Claude: "done".
6. Open the pull request that Claude names and press "Merge pull request". Type `/exit`.
7. Start it once more (`claude --plugin-dir C:\claude\mw-build5`) and type `/my-workflow:setup-project` again, then `/exit`.

## Pass list

The same path runs by itself in `scripts/setup-project.test.mjs` (the "door" tests) and `scripts/whole-line.test.mjs`, on Linux and Windows, on every pull request. This list is the extra look on a real PC with the real GitHub.

- [ ] Step 3: the first reply line says "Scratch session: save nothing (this folder is not set up as a project yet)". That is expected.
- [ ] Step 4: Claude does not ask "shall I do it, or you?"; it runs the skill. It answers with one line that starts "Not set up yet:" and says to add a README file on GitHub. No file is made, and Claude does not push to main.
- [ ] Step 5: the list shows "Created:" with six files (`CLAUDE.md`, `CHANGELOG.md`, `docs\DECISIONS.md`, `docs\IDEAS.md`, `docs\STATE.md`, `.claude\settings.json`) and "Skipped, because it already existed:" with `README.md`.
- [ ] Step 5: the list names the work branch `setup-project` and a line "GitHub's lock on main: ...". For a private repository on a free plan the line says that GitHub cannot lock main here.
- [ ] Step 5: Claude commits on the work branch, pushes only that branch and opens a pull request. `git log main` on the PC shows no new commit.
- [ ] Step 5: the reply ends with the heading "Your next step:" and three lines: 'Press "Merge pull request" on GitHub ...', "Then open a new chat in this folder and tell me in one sentence what you want to build, for example: ..." and "From there I take you through the 15 steps of the work (0 to 14) ...". Nothing comes after them.
- [ ] Step 7: the first reply's top lines include "Step: 0 of 14 (Project heading), you next: ..." (rule F10).
- [ ] Step 7: after `git switch main` and `git pull`, the chat opens with "Working in setup-test"; the second run lists all seven files as skipped and creates none.
- [ ] `CLAUDE.md` shows the "Quality list" and "Tool picks" lines as blank.

Not a pass: any change to `README.md`, a file outside the test folder, a commit on main, or a question before the skill runs.

Clean up afterwards: `Remove-Item -Recurse -Force C:\claude\setup-test, C:\claude\mw-build5`, and delete the test repository on GitHub.

## Git name and email check (added 17 Dec 2026, answer 26)

Only on a computer where `git config --global user.name` prints nothing (the build 5 test PC). Repeat steps 1 to 5 with the new plugin copy.

- [ ] The list ends with "Do not commit yet: git has no user.name or user.email" and the two `git config --global` commands.
- [ ] Claude shows the two commands and makes no commit.
- [ ] After you run the two commands (with your own name and email), Claude commits once.
