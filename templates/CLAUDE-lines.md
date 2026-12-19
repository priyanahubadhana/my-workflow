# Lines every project's CLAUDE.md carries

`/my-workflow:setup-project` writes these lines into a new project's `CLAUDE.md` (rule P29); or copy them by hand. A plugin cannot add text to `CLAUDE.md`, so they travel by this template. Replace `<name>` with the project's name, `<path>` with the project's own decision file and `<state path>` with its live state file.

Project: <name>

- **Project (rule P28):** the line `Project: <name>` above names this project; one repository is one project. At the start of each chat the plugin reads it, and the first reply opens with "Working in <name>". With no such line, or outside a project repository, the chat is a scratch session: open with "Scratch session: save nothing" and do not commit, push or keep any file.
- **Already decided? (owner, 14 Dec):** Before you ask the owner a question, search the decision home named in this file. Use pstack's `/why` for the reason behind a decision. Put one line on each question: "Already decided: <file:line>" or "Already decided: no (searched)". If you find an answer, do not ask. An answer marked "later, on the owner's yes" is decided: only its timing is open, so it is never asked again as a new question. A questionnaire page made earlier is checked again this way before it is shown. Follow it, and say if it is still the best choice now; if it is not, say why and give the better option. During a build, an everyday doubt does not stop the work: follow the current decision, add a "Doubt:" line to "Decisions to review" in the decision home, and continue. A doubt that goes against a rule, or that the rules cannot settle, waits for the owner and holds only that ticket (rules A01 and F07). The owner's stop list still applies.
- **Steps (rule P27):** the live state file `<state path>` (for example docs/STATE.md) carries one line `Current step: <number> <name>`. At the start of each chat the plugin shows the step map, the current step and only that step's rules. Read those rules in full before work. At the end of a step, move the line on and tell the owner. While exploring or researching, write only notes (in `docs/notes/` unless named here). If no step map appears at the start of a chat, say so in your first reply and change no file until the owner answers; never invent a step name.
- **Decision home:** `<path>` (this project's decisions that are true today, for example docs/DECISIONS.md) and the rule book (how we work). Search only these for answers. Never read or use the archive `docs/ARCHIVE.md` unless the owner asks to check old decisions.
- **Quality list:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it; the project's own quality list, rule N07; its "Known mistakes" section, when it has one, is read by every builder, rule P24).
- **Tool picks:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it).
- **Checks before a pull request:** (blank until the owner says yes: Claude proposes it on a question card, the owner says yes or corrects it; rule A08 runs these before the merge yes; until then, the project's test command).
- **Principles:** the my-workflow plugin's `PRINCIPLES.md` (its path is in the start note): the owner's working habits. Read it at the start of the work.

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

## Map lines for folders that come later

`/my-workflow:setup-project` does not copy this part. When a skill first makes one of these folders or files, it adds the line to the project's map, in the same commit (rule P29).

- `.scratch/<feature-slug>/issues/`: the ticket files of one feature or bug (rule P04; `/my-workflow:to-tickets` and `/my-workflow:triage` write here).
- `.scratch/<feature-slug>/proof/`: the screenshots of the hand-over, one per screen ticket (`/my-workflow:build` writes here).
- `docs/features/`: one page per feature; the spec is the "Change in progress" box at the top of the page (rules P05 and P06; `/my-workflow:to-spec` writes it).
- `docs/notes/`: notes from exploring and research (rule P27; `/my-workflow:research` writes here).
- `docs/questions/`: question pages for the owner and the saved answers (rules A02 and P26; `/my-workflow:to-questionnaire` writes here).
- `docs/ARCHIVE.md`: the archive of old decisions, old design principles and old rules, each marked `OLD:`. Closed: do not read or use it unless the owner asks to check old decisions. Made from the plugin's starter when the first decision changes (rule F05; `/my-workflow:domain-modeling` makes it).
- `GLOSSARY.md`: the project's word list (rule P06; `/my-workflow:domain-modeling` writes it).
- `docs/design/approved-pictures.txt`: the list of approved pictures that the rule guard protects (rule G06); copied from the plugin's optional starter by `/my-workflow:build` when a ticket first has a picture.
- `.claude/stop-check.json`: the test command and the watched folders of the Stop hook (rules P13 and P17); copied from the plugin's optional starter by `/my-workflow:build`.
- `.github/workflows/guard-replay.yml`: the guard replay on every pull request (rule G10); copied from the plugin's optional starter by `/my-workflow:build` at its start checks when it is missing.
- `.github/workflows/tests.yml`: GitHub runs the project's test command on every pull request (rule P13); copied from the plugin's optional starter by `/my-workflow:build` at its start checks when the project has no such workflow.
