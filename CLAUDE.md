# my-workflow

Project: my-workflow

The owner's one rule book (`RULEBOOK.md`), principles (`PRINCIPLES.md`), skills, helper agents and hooks, kept as a Claude Code plugin. Every project installs it. Rule changes happen only here, on a branch, and the owner merges (rules F02 and F03).

- **Project (rule P28):** this repository is one project. At the start of each chat the plugin reads the line above, and the first reply opens with "Working in my-workflow".
- **Decision home:** `docs/DECISIONS.md` (this project's decisions that are true today) and the rule book (how we work). Search only these for answers. Never read or use the archive `docs/ARCHIVE.md` unless the owner asks to check old decisions. The live state file is `docs/STATE.md`.
- **Checks before a pull request:** `node --test scripts/*.test.mjs`, `node scripts/check-rulebook.mjs` and `npx prettier --check` on every changed file.

## Map

The files of this repository are listed in `README.md` ("What is inside"). Folders and files that came later:

- `docs/questions/`: question pages for the owner and the saved answers (rules A02 and P26; `/my-workflow:to-questionnaire` writes here).
- `docs/ARCHIVE.md`: the archive of old decisions, old design principles and old rules, each marked `OLD:`. Closed: do not read or use it unless the owner asks to check old decisions. Made from the plugin's starter when the first decision changed (rule F05).
- `docs/notes/`: saved notes of explore and research steps (rule P27); `design-layer.md` holds what Claude's design tools, the Opus 5.6 advice and Claude's own orchestration give us, with the draft of our design principles; `design-book-draft.md` holds the exact words proposed for the second plugin.
- `GLOSSARY.md`: the words of this project that a reader may not know, each proposed or approved by the owner.
