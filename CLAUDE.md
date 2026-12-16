# my-workflow

Project: my-workflow

The owner's one rule book (`RULEBOOK.md`), principles (`PRINCIPLES.md`), skills, helper agents and hooks, kept as a Claude Code plugin. Every project installs it. Rule changes happen only here, on a branch, and the owner merges (rules F02 and F03).

- **Project (rule P28):** this repository is one project. At the start of each chat the plugin reads the line above, and the first reply opens with "Working in my-workflow".
- **Checks before a pull request:** `node --test scripts/*.test.mjs`, `node scripts/check-rulebook.mjs` and `npx prettier --check` on every changed file.
