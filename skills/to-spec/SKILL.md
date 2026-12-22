---
name: to-spec
description: "Turn the current conversation into a spec and write it as the Change in progress box on the feature's page in docs/features/: no interview, just synthesis of what you've already discussed."
disable-model-invocation: true
---

This skill takes the current conversation context and codebase understanding and produces a spec. When the read-back was given in an earlier chat, read its saved copy first (`docs/notes/<feature-slug>-read-back.md`, written by the read-back step): the owner's yes is a yes to those words. Do NOT interview the user; just synthesize what you already know. It is our own copy of Matt Pocock's `/to-spec` (rule P05 of the my-workflow rule book): Matt's sections, plus Builds on, the Design and quality check and the security check from our template, plus pstack's proof lines. Use it after the owner's yes to the read-back (rule P07); the questions come first.

Where the spec goes (rules P05 and P06): the spec is a "Change in progress" box at the top of the feature's own page, `docs/features/<feature-slug>.md` unless the map in `CLAUDE.md` names another folder. A new feature gets a new page. Do not post it to an issue tracker and do not write `.scratch/<feature-slug>/spec.md`. If `docs/features/` is new to the project, add its map line to `CLAUDE.md` in the same commit (rule P29).

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's glossary words (its `GLOSSARY.md` at the repo root, unless the map in `CLAUDE.md` names another place) throughout the spec, and follow the decisions in `docs/DECISIONS.md` for the area you're touching. Do not open the archive of old decisions (rule F05).

2. Sketch the seams at which you're going to test the feature. Prefer existing seams to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better: the ideal number is one. Write them under "Test decisions". The owner already said yes to the change in the read-back, so do not stop to ask about seams.

3. Decide the door (rule P08). A two-way door is easy to undo: write `Went ahead, <date>. Rule: two-way door, see P08.` A one-way door is hard to undo: write the box only after the owner's "yes, add to file", with `Owner said yes, <date>.`

4. Copy the blank form in [CHANGE-IN-PROGRESS.md](./CHANGE-IN-PROGRESS.md) to the top of the feature's page, above the page's own text, and fill every heading. There is one box per change; if the page already has a box for another change, add this one below it. Do not apply triage labels: `/to-tickets` cuts the box into tickets.

How to fill it:

- **Size and Time guide:** the size (big, small or tiny) with its reason, and the time guide, as set in the planning talk (rule P02, step 4). The link check of `/my-workflow:to-tickets` fails on a box with no `Size:` line.
- **Problem and Solution:** one short paragraph each, from the user's side, in the owner's words from the questions; no build detail.
- **User lines:** a LONG, numbered list, in the form "As a <who>, I want <what>, so that <why>". Cover every part of the feature. Example: "As a mobile bank customer, I want to see the balance on my accounts, so that I can make better decisions about my spending."
- **Build decisions:** for big work, first the shape (rule P02: the systems touched, two shapes, the pick); then the parts that will be built or changed, their interfaces, schema changes, API contracts, specific interactions, technical choices. No file paths or code, because they go out of date quickly. Exception: a snippet from a prototype that holds a decision more precisely than words (a state machine, a reducer, a schema, a type shape); trim it to the decision and say that it came from a prototype.
- **Test decisions:** a good test checks only outside behaviour, not inner details. Name the parts that get tests and the similar tests that already exist.
- **Proof lines:** the scenarios from the questions, with their names and the owner's words. 3 to 5 scenarios; at least one where something goes wrong. The owner's "done" examples (rule A04) are scenarios here, and the owner's "must never happen" lines follow them, one line each; each gets a proof that can fail. Each says what you will see in the real app and how it is proven (unit, live or perf), more than "the tests pass". There is no separate tasks table: the tickets are the only job list.
- **Design and quality check:** point to the project's own quality list (named in `CLAUDE.md`) and check each item; do not copy the list (rule N07). Name the approved picture for a new or changed screen.
- **Builds on:** the feature pages and tickets this change extends, or "none, checked on <date>".
- **Security check:** what data the change reads, writes or sends, where it goes, and who may see it; or "no new data".
- **Out of scope:** what this change does not do, above all what came up in the questions and was left for later (it goes on the project's ideas list, rule F22).

## When the change is done: the fold

The fold is the last job of each change (rule P06), and the reviewer checks it.

1. Write what is now true into the page's own text, in place, as a plain description of the feature. Drop what was only plan (the door line, the size and time lines, the user lines, and the test decisions except the "Test seams" line).
2. Keep the proof lines as the page's lasting list of what the feature does, and keep the "Test seams" line with them, because proof lines name the seams; the tests stay the lasting proof.
3. Remove the box.
4. Add one dated line to the history at the bottom of the page: "<date>: <change name>." Example: "12 Dec: colour filter added."
