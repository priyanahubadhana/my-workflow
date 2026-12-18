# Examples for the safety lock (the settings file)

`templates/project-settings.json` is the universal starter that `/my-workflow:setup-project` copies into each new project. It holds no person's own connectors. If a project should keep connectors away from Claude, copy the lines it needs into that project's `.claude/settings.json`, under `permissions.deny` (never used) or `permissions.ask` (Claude asks first).

These are the owner's connectors, kept here as examples (moved out of the starter on 18 Dec 2026, owner's answers to the final plan, questions 5 and 57).

## Never used (deny)

```json
[
  "mcp__claude_ai_Gmail",
  "mcp__Gmail",
  "mcp__claude_ai_Google_Calendar",
  "mcp__Google_Calendar",
  "mcp__claude_ai_Notion",
  "mcp__Notion",
  "mcp__claude_ai_Spotify",
  "mcp__Spotify",
  "mcp__claude_ai_Goodnotes",
  "mcp__Goodnotes"
]
```

## Ask first (ask)

```json
[
  "mcp__claude_ai_Supabase",
  "mcp__Supabase",
  "mcp__claude_ai_Google_Drive__create_file",
  "mcp__Google_Drive__create_file",
  "mcp__claude_ai_Google_Drive__copy_file",
  "mcp__Google_Drive__copy_file",
  "mcp__claude_ai_Google_Drive__update_file",
  "mcp__Google_Drive__update_file",
  "mcp__claude_ai_Google_Drive__share_file",
  "mcp__Google_Drive__share_file",
  "mcp__claude_ai_Google_Drive__trash_file",
  "mcp__Google_Drive__trash_file",
  "mcp__claude_ai_Claude_Docs__delete",
  "mcp__Claude_Docs__delete",
  "mcp__claude_ai_Adobe",
  "mcp__Adobe"
]
```
