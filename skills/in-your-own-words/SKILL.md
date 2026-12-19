---
name: in-your-own-words
description: "Restate in your own words what you think the user's goals are and what problem they're trying to solve. Use for /in-your-own-words."
---

Restate in your own words what you think the user's goals are and what problem they're trying to solve.

**In this project (local line): the read-back mode.** At the end of the questions on a change (step 6 of the step map in the my-workflow rule book), use this skill for the read-back of rule P07 (The read-back replaces the confirm sheet). Show the settled change once, whole, in three layers:

1. The owner's words retold: the owner's meaning, not your ideas.
2. The exact words that go into the file, in Simplified Technical English: the goal line, the two non-negotiables (rule P07 says which two), each rule, each scenario (the 3 to 5 of the spec form), the Design and quality check, the picture for a new screen, and the "we will prove" list. For each state of the screen that a rule names (for example "saved", "could not save", "empty"), name the picture that shows it, or write "no picture: it will look like ...", so that the owner chooses how each state looks before the build.
3. A very simple explanation, as for a child, with one example, that says this is the final change. For a choice that is hard to change later (a one-way door, rule P08), say here: what cannot be changed later, what a change would cost then, Claude's pick, and the one thing against it.

The owner's yes to the read-back is the go; then `/my-workflow:to-spec` writes the spec. Do not show the read-back in pieces; show it again when the owner asks. After the three layers, list what Claude chose alone for this change (each "Doubt:" line of the change and each line marked "not corrected by the owner yet", rule A03), so that his yes covers them or he corrects them. Save the read-back word for word as `docs/notes/<feature-slug>-read-back.md` and name the file in the handoff: his yes may come in a later chat, and that chat writes the spec from this file.
