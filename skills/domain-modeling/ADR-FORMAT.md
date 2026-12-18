# ADR Format

ADRs live in the project's one decision home, `docs/DECISIONS.md` (rule N08 of the my-workflow rule book), unless the map in `CLAUDE.md` names another file. Each ADR is one decision entry in that file, in the same shape as every other decision there, numbered `D-0001`, `D-0002` and so on. Do not make a separate ADR folder. The file holds only the decisions that are true today (rule F05).

## Template

```md
## D-{NNNN} {Short title of the decision} ({YYYY-MM-DD})

By: {the owner's own words in quotes, with the date and where they said it; or "Claude's pick"}
Search words: {the plain words someone would search for, for example "export, download, PDF"}

{1-3 sentences: what's the context, what did we decide, and why.}
```

That's it. An ADR can be a single paragraph. The value is in recording _that_ a decision was made and _why_, not in filling out sections. Never write "By: owner" for words Claude wrote.

## Optional sections

Only include these when they add genuine value. Most ADRs won't need them.

- **Considered Options**: only when the rejected alternatives are worth remembering
- **Consequences**: only when non-obvious downstream effects need to be called out

## When a decision changes

The code says _what_ the app does, and stays the source of truth for it. An ADR adds _why_. When a decision changes, do these steps in one commit:

1. Copy the whole old entry, word for word, to the end of the "Old decisions" section of `docs/ARCHIVE.md`, with `OLD: ` in front of its heading. If `docs/ARCHIVE.md` does not exist, make it first from the plugin's starter `templates/project/docs/ARCHIVE.md`, and add its map line to `CLAUDE.md` (rule P29).
2. Rewrite the entry in `docs/DECISIONS.md` in place. Keep its number. Write the new date, the new By: line and the new reason. If the old approach is worth remembering, name it in Considered Options ("we did this, and dropped it, because...").
3. Add one line to `CHANGELOG.md`: "D-{NNNN} changed; the old version is in `docs/ARCHIVE.md`".

When a decision stops being true and nothing replaces it, move it to the archive the same way and remove it from `docs/DECISIONS.md`. Also move any ADR that fails the bar below. Never edit or delete an entry in the archive.

## Numbering

Local change (owner, 18 Dec 2026): take the number from the `Next number:` line at the top of `docs/DECISIONS.md`, and raise that line by one in the same commit. Never open `docs/ARCHIVE.md` to find a number: it is closed (rule F05). If the file has no `Next number:` line yet, add it under the heading, one above the highest `D-` number in `docs/DECISIONS.md`, and log a `Doubt:` line. A number is never used twice.

## When to offer an ADR

All three of these must be true:

1. **Hard to reverse**: the cost of changing your mind later is meaningful
2. **Surprising without context**: a future reader will look at the code and wonder "why on earth did they do it this way?"
3. **The result of a real trade-off**: there were genuine alternatives and you picked one for specific reasons

If a decision is easy to reverse, skip it: you'll just reverse it. If it's not surprising, nobody will wonder why. If there was no real alternative, there's nothing to record beyond "we did the obvious thing."

### What qualifies

- **Architectural shape.** "We're using a monorepo." "The write model is event-sourced, the read model is projected into Postgres."
- **Integration patterns between contexts.** "Ordering and Billing communicate via domain events, not synchronous HTTP."
- **Technology choices that carry lock-in.** Database, message bus, auth provider, deployment target. Not every library: just the ones that would take a quarter to swap out.
- **Boundary and scope decisions.** "Customer data is owned by the Customer context; other contexts reference it by ID only." The explicit no-s are as valuable as the yes-s.
- **Deliberate deviations from the obvious path.** "We're using manual SQL instead of an ORM because X." Anything where a reasonable reader would assume the opposite. These stop the next engineer from "fixing" something that was deliberate.
- **Constraints not visible in the code.** "We can't use AWS because of compliance requirements." "Response times must be under 200ms because of the partner API contract."
- **Rejected alternatives when the rejection is non-obvious.** If you considered GraphQL and picked REST for subtle reasons, record it; otherwise someone will suggest GraphQL again in six months.
