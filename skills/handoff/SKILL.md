---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: 'What will the next session be used for?'
disable-model-invocation: true
---

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save it in the project's live state file, `docs/STATE.md` unless the map in `CLAUDE.md` names another (rule F12 of the my-workflow rule book). Rewrite the file in place, keep its `Current step:` line (rule P27), commit it and push it to the branch you are working on (local change: never to `main`, rule F13 Never push to main). There is one handoff, never a second file.

The handoff has six fixed parts (rule F12): where things stand, what was decided, what is open, what comes next, what failed, what must not change.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should call the Skill tool for. (Local change: write these skills inside the part "what comes next", not as a seventh part, so the handoff keeps the six parts of rule F12 Handoffs.)

Do not duplicate content already captured in other artifacts (specs, plans, ADRs, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.
