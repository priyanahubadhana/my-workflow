# Lines every project's CLAUDE.md carries

Copy these lines into the project's `CLAUDE.md`. A plugin cannot add text to `CLAUDE.md`, so they travel by this template. Replace `<path>` with the project's own decision file.

- **Already decided? (owner, 14 Dec):** Before you ask the owner a question, search the decision home named in this file. Use pstack's `/why` for the reason behind a decision. Put one line on each question: "Already decided: <file:line>" or "Already decided: no (searched)". If you find an answer, do not ask. An answer marked "later, on the owner's yes" is decided: only its timing is open, so it is never asked again as a new question. A questionnaire page made earlier is checked again this way before it is shown. Follow it, and say if it is still the best choice now; if it is not, say why and give the better option. During a build, do not stop for a doubt: follow the current decision, add a "Doubt:" line to "Decisions to review" in the decision home, and continue. The owner's stop list still applies.
- **Decision home:** `<path>` (this project's decisions, for example docs/DECISIONS.md) and the rule book (how we work).

Plain words: every project keeps one answer book. Before Claude asks you anything, it looks there first. Example: "how big may the first download be?" is already answered (320 KB), so Claude writes where it found the answer and does not ask you.
