# Dashboard

The dashboard shows the state of this workflow on one page: the rule book,
the skills, the agents, and each project that uses them. The owner reads it
as a Claude artifact named "My Workflow dashboard".

This folder is the lasting copy (rule P26). If the artifact and this folder
differ, this folder is right.

## What is in this folder

| Path          | What it is                                                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collect.mjs` | Reads this repository and the project repositories. Writes `data/*.json`. It changes nothing in a repository that it reads.                         |
| `data/`       | The output of the collector. `history.json` gets one new row for each day on which the collector runs.                                              |
| `curated/`    | Files written by hand: the judges table, the causes, the suggestions, and the stage of each skill. These are judgements. They are not measurements. |
| `page/`       | The page: `index.html`, `style.css`, `app.js`.                                                                                                      |
| `publish.mjs` | Builds the documents that the artifact stores, into `build/` (not committed).                                                                       |

## How to refresh the dashboard

Ask Claude: "Refresh the dashboard." Claude then does these steps.

1. Put clones of the project repositories (`aria`, `learning-notes`,
   `video-editor`) side by side in one folder.
2. Run `git fetch` in this repository. The collector reads the local list of
   branches for the table of open work. Then run the collector:

   ```sh
   node dashboard/collect.mjs <folder with the project clones> [<folder with the upstream skill repositories>]
   ```

   The second folder is optional. It holds clones of Matt Pocock's `skills`
   and of `pstack-claude`. The collector uses them to find the source of
   each skill.

3. Upload the changed files of `data/` to the artifact. Write the address of
   each uploaded file into `build/assets.json`, as dataset name to
   `/_blob/<id>`.
4. Run `node dashboard/publish.mjs`. Then write the documents that
   `build/writes.json` lists into the artifact.
5. Commit the new `data/` files.

## The order of work

`curated/queue.json` is the one list of steps across the rule book and the
projects. The first tab of the dashboard ("Do next") shows it. When a step is
done, Claude sets its `state` to `Done` and sets the next step to `Do now`.
Only one step has the state `Do now`.

## What the numbers mean

- A rule is "Tool not built" when the rule book lists it under "Work in
  progress". All other rules are "Working".
- The source of a skill comes from its name in the upstream repositories.
- The lines for Anthropic in the judges table give the meaning of Anthropic's
  documents in our own words. They are not exact quotes.
- The stage checkers on the Workflow tab are a proposal. They are not built.
