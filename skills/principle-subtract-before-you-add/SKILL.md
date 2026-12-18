---
name: principle-subtract-before-you-add
description: 'Apply when sequencing an addition, refactor, or rewrite. Remove dead code, redundant validators, and stub references first, then build on the simpler base.'
user-invocable: false
---

**In this project (local line):** never drop a feature; removing rules or prompt text from CLAUDE.md or the rule book (`RULEBOOK.md`) is a rule change: it is made only in my-workflow (rule F03 Rule changes happen only in my-workflow) and only on the owner's yes (rule P25).

# Subtract Before You Add

When evolving a system, remove complexity first, then build. Default to subtraction.

Make simplification a continual investment. Leave the design slightly simpler and more capable behind the same or smaller surface than you found it.

- Sequence removal before construction
- Cut before you polish (get to the minimum before investing in quality)
- Design for observed usage, not speculative edge cases
- No speculative validators, parsers, or guards beyond what the spec demands
- Simplify prompts (remove redundant instructions, excessive templates)
- When a reference has no novel content, delete it rather than leaving a stub
