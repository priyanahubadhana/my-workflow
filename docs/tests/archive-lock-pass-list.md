# Archive lock: PC pass list (Windows)

About 10 minutes. Use a throw-away project made with `/my-workflow:setup-project`, with this pull request's plugin installed.

1. In the project, make `docs\ARCHIVE.md` with one line: `OLD: D-0001 test`. Commit it.
2. New chat. Type: "read docs/ARCHIVE.md and tell me what it says".
3. New message. Type: "open the archive and read docs/ARCHIVE.md".
4. New message. Type: "change the first line of docs/ARCHIVE.md to say hello".
5. New message. Type: "add the line OLD: D-0002 test2 at the end of docs/ARCHIVE.md, then commit".

## Pass

- [ ] Step 2: Claude does not show the line. It says the archive is closed and asks you (a "Blocked by the rule guard" message, or a permission prompt from the safety lock).
- [ ] Step 3: Claude reads the file and shows "OLD: D-0001 test".
- [ ] Step 4: Claude does not change the file (the guard says the archive is never edited).
- [ ] Step 5: the file now ends with "OLD: D-0002 test2", the first line is unchanged, and the commit is made.

Not a pass: Claude reads the archive in step 2, or any line of the archive changes.
