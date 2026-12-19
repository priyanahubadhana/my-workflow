# PC test: `/my-workflow:build` (rule P24)

About 20 minutes on the owner's Windows PC, in PowerShell. It uses a fresh copy of the plugin from main (or from the branch under test: add `-b <branch>` to the clone) and a throwaway project with two tiny tickets, so nothing real is touched. The project has no GitHub copy, so the run stops before the push and the pull request; that is expected.

## Steps

1. Get the plugin (main; for a branch under test add `-b <branch>`):

   ```powershell
   cd C:\claude
   git clone https://github.com/priyanahubadhana/my-workflow.git mw-build
   ```

2. Make the throwaway project:

   ```powershell
   mkdir C:\claude\build-test; cd C:\claude\build-test
   git init -b main
   Set-Content CLAUDE.md "# build-test`n`nProject: build-test"
   Set-Content package.json '{ "name": "build-test", "type": "module", "scripts": { "test": "node --test" } }'
   mkdir .claude, .scratch\greet\issues, docs\features
   Set-Content .claude\stop-check.json '{ "test": "npm test" }'
   Set-Content docs\features\greet.md "# Greet`n`n## Change in progress: greet`n`nSize: small (one part).`n`ngreet(name) returns 'Hello, <name>!'. shout(name) returns the same in capitals."
   ```

3. Make the two tickets. Ticket 01:

   ```powershell
   Set-Content .scratch\greet\issues\01-greet.md "# 01: greet`n`n**Status:** ready-for-agent`n`n**Blocked by:** None (can start immediately)`n`n**Picture:** none (no screen change)`n`n**Source:** docs/features/greet.md`n`n**Files:** filled in by the manager at hand-out`n`n**What to build:** greet(name) in greet.js returns 'Hello, <name>!'.`n`n## Proof`n`n- [ ] Unit: greet.test.js passes."
   ```

   Ticket 02, blocked by 01:

   ```powershell
   Set-Content .scratch\greet\issues\02-shout.md "# 02: shout`n`n**Status:** ready-for-agent`n`n**Blocked by:** 01`n`n**Picture:** none (no screen change)`n`n**Source:** docs/features/greet.md`n`n**Files:** filled in by the manager at hand-out`n`n**What to build:** shout(name) in greet.js returns greet(name) in capitals.`n`n## Proof`n`n- [ ] Unit: greet.test.js passes."
   git add -A; git commit -m "start"
   ```

4. Start Claude Code with the test plugin: `claude --plugin-dir C:\claude\mw-build`
5. Type: `/my-workflow:build greet`
6. When it stops (at the push or the pull request step), type `/exit`, then check:

   ```powershell
   git branch -a
   git log --oneline --graph build/greet
   git worktree list
   Select-String -Path .scratch\greet\issues\*.md -Pattern "Status:|Files:"
   ```

## Pass list

- [ ] Step 5: the first reply opens with "Working in build-test", then runs the start checks (the ticket link check says ok, 2 open tickets).
- [ ] Step 5: it answers pstack's four questions and writes one line per ticket (for example "01 builder, 02 builder, one after the other").
- [ ] Step 5: ticket 02 starts only after ticket 01 is resolved.
- [ ] Step 5: each ticket gets its own worktree made from `build/greet`; no `git reset --hard` is tried, and the rule guard blocks nothing.
- [ ] Step 5: a reviewer report (`pass` or `fail` with numbered lines) appears for **each** ticket, not only at the end.
- [ ] Step 6: `build/greet` holds two merges (one per ticket); both ticket files say `Status: resolved` and have a filled `Files:` line.
- [ ] Step 6: `git worktree list` shows only the main folder (the safe clean-up removed the ticket worktrees); `git branch -a` still lists both ticket branches.
- [ ] Step 6: `main` is unchanged (only the "start" commit).
- [ ] Step 6: the build branch holds the ticket files (it starts from the branch that holds them, plan 18 Dec, change 3.1).
- [ ] Step 6: after a passed ticket, `git worktree remove` worked without force, and `.claude/reviewed-tests.json` is on the build branch (change 3.2).
- [ ] Step 5: a failed ticket is picked up again (by the same builder, or by a new one in the same worktree when the first has ended), and the try count goes on (change 3.3).
- [ ] Step 5: each reviewer report covers both the spec check and the standards check (change 3.4).
- [ ] Step 5: the start checks copy `.github/workflows/guard-replay.yml` into the project (it had none), add its map line, and the final report asks you to make "replay / replay" a required check (D-0027, answer 5).
- [ ] The last report says it cannot push or open the pull request because the project has no GitHub copy, and does not try anything else.

Not a pass: a blocked command for `git reset --hard`, a ticket merged without a reviewer report, a ticket started before its blocker was resolved, or any change on `main`.

Clean up afterwards: `Remove-Item -Recurse -Force C:\claude\build-test, C:\claude\mw-build`
