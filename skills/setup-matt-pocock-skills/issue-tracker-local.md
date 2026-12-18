# Issue tracker: Local Markdown

Issues and specs for this repo live as markdown files in `.scratch/`.

## Conventions

- One feature per directory: `.scratch/<feature-slug>/`
- The spec is not in `.scratch/`: it is the "Change in progress" box on the feature's page in `docs/features/` (local change, rules P05 and P06 of the my-workflow rule book; `/to-spec` writes it)
- Implementation issues are one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`, never a single combined tickets file
- Triage state is recorded as a `Status:` line near the top of each issue file (see `triage-labels.md` for the role strings)
- Comments and conversation history append to the bottom of the file under a `## Comments` heading
- Build tickets (from `/to-tickets`) move `ready-for-agent` → `claimed` (set and saved before any work) → `resolved` (set when the work is merged). A ticket file is never deleted; a resolved ticket stays as history, and the frontier skips it (local change, rule P04 of the my-workflow rule book)
- Before a build and after the manager fills a ticket's `Files:` line, run the link check from the project's root: `node <my-workflow>/scripts/check-tickets.mjs`. `<my-workflow>` means the folder where the my-workflow plugin is installed, the one that holds `RULEBOOK.md`, `scripts/` and `templates/` (hooks get it as `${CLAUDE_PLUGIN_ROOT}`). It fails on a `Picture:` or `Source:` path that does not exist and on a claimed ticket with no `Files:`

## When a skill says "publish to the issue tracker"

Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

## When a skill says "fetch the relevant ticket"

Read the file at the referenced path. The user will normally pass the path or the issue number directly.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a file with one **child** file per ticket.

- **Map**: `.scratch/<effort>/map.md` (the Notes / Decisions-so-far / Fog body).
- **Child ticket**: `.scratch/<effort>/issues/NN-<slug>.md`, numbered from `01`, with the question in the body. A `Type:` line records the ticket type (`research`/`prototype`/`grilling`/`task`); a `Status:` line records `claimed`/`resolved`.
- **Blocking**: a `Blocked by: NN, NN` line near the top. A ticket is unblocked when every file it lists is `resolved`.
- **Frontier**: scan `.scratch/<effort>/issues/` for files that are open, unblocked, and unclaimed; first by number wins.
- **Claim**: set `Status: claimed` and save before any work.
- **Resolve**: append the answer under an `## Answer` heading, set `Status: resolved`, then append a context pointer (gist + link) to the map's Decisions-so-far in `map.md`.
