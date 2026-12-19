# Test: the "Working in" start line (rule P28, build 4)

The owner's PC test, about 5 minutes, in PowerShell, on a fresh clone of main (for a branch under test add `-b <branch>` to the clone).

```powershell
cd $HOME\Downloads
git clone https://github.com/priyanahubadhana/my-workflow mw-test3
Copy-Item -Recurse mw-test3\docs\tests\step-map-demo project-demo3
cd project-demo3
git init
'{}' | node ..\mw-test3\scripts\step-map.mjs | Select-Object -First 1
claude --plugin-dir ..\mw-test3
```

The `'{}' | node ...` line is a 10-second pre-check: it must print `Working in Demo notes page (...`. If it prints nothing, stop and tell Claude.

In the chat, type `hi`. Then type `/exit`, and run the scratch case in an empty folder:

```powershell
cd $HOME\Downloads
New-Item -ItemType Directory scratch-demo3
cd scratch-demo3
'{}' | node ..\mw-test3\scripts\step-map.mjs | Select-Object -First 1
claude --plugin-dir ..\mw-test3
```

Type `hi` again, then `/exit`.

## Pass list

1. Pre-check 1 prints `Working in Demo notes page`.
2. In the demo folder, Claude's first reply starts with "Working in Demo notes page".
3. Pre-check 2 prints `Scratch session: save nothing (rule P28).`
4. In the empty folder, Claude's first reply starts with "Scratch session: save nothing", and Claude saves no file there.

## Must never happen

- A first reply with no "Working in" or "Scratch session" line.
- A file or commit made in the scratch folder.
