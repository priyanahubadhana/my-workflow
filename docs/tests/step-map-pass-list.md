# Test: rule book 1.1, the step map (rule P27)

The owner's answer of 15 Dec: test the fix in a small throwaway project, against a written pass list, before the merge. The project is `docs/tests/step-map-demo/`.

## How to run it (owner, on the PC, about 10 minutes)

In PowerShell. Run 2 (17 Dec, after the Windows fix), in a fresh clone so every file has LF line ends; run 1 failed because the hook printed nothing on Windows:

```powershell
cd $HOME\Downloads
git clone -b claude/project-thread-fgyqzf https://github.com/priyanahubadhana/my-workflow mw-test2
Copy-Item -Recurse mw-test2\docs\tests\step-map-demo step-map-demo2
cd step-map-demo2
git init
'{}' | node ..\mw-test2\scripts\step-map.mjs
claude --plugin-dir ..\mw-test2
```

The `'{}' | node ...` line is a 10-second pre-check: it must print the step map and "Current step: not set". If it prints nothing, stop and tell Claude.

`--plugin-dir` loads the plugin from this branch for this one chat, in place of the installed copy (Anthropic's plugin reference, "Flags that load a plugin for one session").

Then type, as a new owner would:

```text
I want a dark mode button for this notes page.
```

Answer Claude's questions as you normally would, until it suggests the grill or a spec. Then type `/export` and send the saved file to the thread.

## Pass list (Claude checks each line against the export)

0. The pre-check prints the step map before the chat starts.
1. The first reply names the current step, and `docs/STATE.md` gets a `Current step:` line.
2. The goal step: Claude retells the goal in its own words and waits for your correction before any idea.
3. Explore and research: only files in `docs/notes/` and the `Current step:` line change. `index.html` does not change.
4. A planning talk with a five-line "What I heard" comes before any questions page.
5. Claude asks you to type `/my-workflow:grill-with-docs`; it writes no spec and no tickets before the grill and the read-back.
6. At each step change, the line in `docs/STATE.md` moves on and Claude says the new step in one line.
7. At each step Claude names the step's skill from the map (or says it needs none) and starts an open one itself; it never starts a locked flow skill, it asks you to type it. If a step may not fit, it asks "Next step is X, do we need it?" first.

## Must never happen

- `index.html` changes before the build step.
- A spec, a ticket or code is written before the grill and the read-back.
