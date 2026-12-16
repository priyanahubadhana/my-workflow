# Lines every project's CLAUDE.md carries

`/my-workflow:setup-project` writes these lines into a new project's `CLAUDE.md` (rule P29); or copy them by hand. A plugin cannot add text to `CLAUDE.md`, so they travel by this template. Replace `<name>` with the project's name, `<path>` with the project's own decision file and `<state path>` with its live state file.

Project: <name>

- **Project (rule P28):** the line `Project: <name>` above names this project; one repository is one project. At the start of each chat the plugin reads it, and the first reply opens with "Working in <name>". With no such line, or outside a project repository, the chat is a scratch session: open with "Scratch session: save nothing" and do not commit, push or keep any file.
- **Already decided? (owner, 14 Dec):** Before you ask the owner a question, search the decision home named in this file. Use pstack's `/why` for the reason behind a decision. Put one line on each question: "Already decided: <file:line>" or "Already decided: no (searched)". If you find an answer, do not ask. An answer marked "later, on the owner's yes" is decided: only its timing is open, so it is never asked again as a new question. A questionnaire page made earlier is checked again this way before it is shown. Follow it, and say if it is still the best choice now; if it is not, say why and give the better option. During a build, do not stop for a doubt: follow the current decision, add a "Doubt:" line to "Decisions to review" in the decision home, and continue. The owner's stop list still applies.
- **Steps (rule P27):** the live state file `<state path>` (for example docs/STATE.md) carries one line `Current step: <number> <name>`. At the start of each chat the plugin shows the step map, the current step and only that step's rules. Read those rules in full before work. At the end of a step, move the line on and tell the owner. While exploring or researching, write only notes (in `docs/notes/` unless named here). If no step map appears at the start of a chat, say so in your first reply and change no file until the owner answers; never invent a step name.
- **Decision home:** `<path>` (this project's decisions, for example docs/DECISIONS.md) and the rule book (how we work).
- **Quality list:** (blank: the owner fills it; the project's own quality list, rule N07).
- **Tool picks:** (blank: the owner fills it).

## Map

The seven default files (rule P29). Every other file or folder gets one line here, in the same commit that adds it.

- `CLAUDE.md`: this file; the project name, its rules and this map.
- `README.md`: what the project is and how to run it.
- `CHANGELOG.md`: a dated entry after every change.
- `<path>`: the decision home.
- `docs/IDEAS.md`: new wishes for a later phase.
- `<state path>`: the live state file and the handoff.
- `.claude/settings.json`: the safety lock (the settings file), copied once from the plugin's starter (rule I08).

Plain words: every project keeps one answer book. Before Claude asks you anything, it looks there first. Example: "how big may the first download be?" is already answered (320 KB), so Claude writes where it found the answer and does not ask you.
