---
name: research
description: Investigate a question against high-trust primary sources and capture the findings as a Markdown file in the repo. Use when the user wants a topic researched, docs or API facts gathered, or reading legwork delegated to a background agent.
---

**In this project (local line):** research is step 3 of the step map in the my-workflow rule book: read outside sources only when the project itself (its code, notes, decision file and the owner's references) cannot give the facts. It needs network access; without it, say so and stop. Give the helper one question and its size: how deep to go and how long the notes file may be, matched to the size of the change (rule P02); a small product gets a short study. Say in its brief that it writes only the notes file and does not commit.

Spin up a **background agent** to do the research, so you keep working while it reads. Start it with a fresh context window.

Its job:

1. Investigate the question against **primary sources** (official docs, source code, specs, first-party APIs), not a secondary write-up of them. Follow every claim back to the source that owns it.
2. Write the findings to a single Markdown file, citing each claim's source.
3. Save it in the project's notes folder: `docs/notes/<topic-slug>.md`, unless the map in `CLAUDE.md` names another notes folder (rule P27 of the my-workflow rule book). If `docs/notes/` is new to the project, add its map line to `CLAUDE.md` in the same commit (rule P29). Say where it saved the file.
