# PC test: `/setup-project` (rule P29, build 5)

About 10 minutes on the owner's Windows PC, in PowerShell. It uses a fresh copy of the plugin from the pull request branch and a throwaway project, so nothing real is touched.

## Steps

1. Get the plugin from the pull request branch:

   ```powershell
   cd C:\claude
   git clone -b claude/project-thread-9l8vqv https://github.com/priyanahubadhana/my-workflow.git mw-build5
   ```

2. Make a throwaway project with one file of your own:

   ```powershell
   mkdir C:\claude\setup-test; cd C:\claude\setup-test
   git init
   Set-Content README.md 'my own readme'
   ```

3. Start Claude Code with the test plugin: `claude --plugin-dir C:\claude\mw-build5`
4. Type: `/my-workflow:setup-project`
5. Type `/exit`, then check the files:

   ```powershell
   Get-Content README.md
   git status --short -uall
   ```

6. Start it once more (`claude --plugin-dir C:\claude\mw-build5`), type `/my-workflow:setup-project` again, then `/exit`.

## Pass list

- [ ] Step 3: the first reply line says "Scratch session: save nothing" (no `CLAUDE.md` yet). That is expected.
- [ ] Step 4: Claude does not ask "shall I do it, or you?"; it runs the skill.
- [ ] Step 4: the list shows "Created:" with six files (`CLAUDE.md`, `CHANGELOG.md`, `docs\DECISIONS.md`, `docs\IDEAS.md`, `docs\STATE.md`, `.claude\settings.json`) and "Skipped, because it already existed:" with `README.md`.
- [ ] Step 5: `README.md` still says "my own readme".
- [ ] Step 5: no file outside `C:\claude\setup-test` changed, and no other file was made.
- [ ] Step 6: the chat now opens with "Working in setup-test"; the second run lists all seven files as skipped and creates none.
- [ ] `CLAUDE.md` shows the "Quality list" and "Tool picks" lines as blank.

Not a pass: any change to `README.md`, a file outside the test folder, or a question before the skill runs.

Clean up afterwards: `Remove-Item -Recurse -Force C:\claude\setup-test, C:\claude\mw-build5`

## Git name and email check (added 17 Dec 2026, answer 26)

Only on a computer where `git config --global user.name` prints nothing (the build 5 test PC). Repeat steps 1 to 4 with the new plugin copy.

- [ ] The list ends with "Do not commit yet: git has no user.name or user.email" and the two `git config --global` commands.
- [ ] Claude shows the two commands and makes no commit.
- [ ] After you run the two commands (with your own name and email), Claude commits once.

## A new repository's first main (added 18 Dec 2026, D-0027)

Only for a project with no GitHub copy yet.

- [ ] At the end, Claude says in one line to create the repository on GitHub with "Add a README file" ticked, and does not try to push to main.
- [ ] After you create it, Claude makes its work branch from `origin/main`, brings the setup commit over, pushes only that branch and opens a pull request.
