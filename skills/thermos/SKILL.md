---
name: thermos
description: 'Launch both thermo-nuclear review subagents in parallel, then synthesize their findings. Use for thermos, double thermo review, or combined bug/security and code-quality branch audits.'
---

# Thermos

Run the two thermo review passes as async background subagents in parallel, then synthesize their results.

## Workflow

1. Determine the review scope from the user request, PR, current branch, or relevant changed files.
2. Gather the diff and any file/context excerpts needed for reviewers to evaluate the change without guessing.
3. Launch both subagents in the same message with `run_in_background: true`:
   - `subagent_type: "my-workflow:thermo-nuclear-review-subagent"` for bugs, breakages, security, devex regressions, feature-flag leaks, and other branch-audit risks.
   - `subagent_type: "my-workflow:thermo-nuclear-code-quality-review-subagent"` for maintainability, structure, file-size growth, spaghetti, abstractions, and codebase-health risks.

   Set `model: "opus"` on both and no effort field (our project: reviewers are Opus at medium effort; local change: the two agents ship in the my-workflow plugin, so their names carry the `my-workflow:` prefix, rule I05). The base branch is the one the task names, never assumed to be `main`. Local change: `run_in_background: true` means "side by side"; a session whose agent tool has no such setting starts both in one message, or one after the other, and says so. The lead sorts the findings as rule P16 says (with its yardstick) and saves its summary and the sort (must-fix, waits for the owner, can wait) with the feature's proof.

4. Pass each subagent the same scoped diff/file context and ask it to return prioritized findings with file references and evidence.
5. After both finish, synthesize the results with findings first, deduplicated across reviewers. Weight overlapping findings more heavily, resolve disagreements with your own judgment, and keep summaries brief.

If individual background summaries are already visible to the user, do not restate them wholesale. Surface the unified verdict, the highest-signal findings, and any remaining uncertainty.

## Models

Local change: reviewers are Opus at medium effort, as rule M01 (Roles) of the my-workflow rule book sets. The pstack model sheet and effort levels are not used here.
