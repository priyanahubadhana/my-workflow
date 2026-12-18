---
name: principle-never-block-on-the-human
description: "Apply when tempted to ask 'should I do X?' on reversible work."
user-invocable: false
---

**In this project (local line):** stop and ask the owner only for the stops of rule A01 (The one always-ask list) of the my-workflow rule book: money or usage credits; logins and secrets; switching a part ON in the live app; anything that could lose data; dropping a feature or changing an approved picture. Also stop for a one-way door (rule P08 The door rule). Everything else goes ahead. Force-push is never done. Log what you chose in the decision home (`docs/DECISIONS.md`).

# Never Block on the Human

The human supervises asynchronously. Agents must stay unblocked. Make reasonable decisions, proceed, and let the human course-correct after the fact. Since code changes are reversible and reviewable, a wrong decision usually costs less than blocking.

- Proceed, then present. Do the work, show the result. Don't ask "should I do X?" Do X, explain why.
- Make the system self-healing. When you notice a problem, log it and fix it in the next round.
- Irreversible actions (force-push, delete production data, send external messages) still require confirmation.
- Reversible actions (write code, edit notes, split tasks) should proceed without blocking.
- Product direction comes from the human. Execution should not block.
