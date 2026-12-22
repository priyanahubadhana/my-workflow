# The design book: draft of its exact words

Notes only (rule P27), 23 Dec 2026 IST. Nothing here is a rule yet: each part waits for the owner's yes on the page `docs/questions/design-book-23-dec.html`. Findings and sources: `docs/notes/design-layer.md`.

## 1. Two plugins: what the owner decided and what the check found

Owner, 23 Dec 2026, 02:22 IST, by voice: "we will from now onwards have two plugin working together. Reason being, one could be very sophisticated to use, but two will make it easier for the cloud to get it done and will easier when it comes to context."

What loads in every chat today, counted on main (00ba243):

| Text                                                        | Characters | When it loads          |
| ----------------------------------------------------------- | ---------- | ---------------------- |
| Names and descriptions of the 68 skills that Claude can see | 15,439     | Always                 |
| Start note                                                  | 8,563      | Always                 |
| Design skill's name and description (trial)                 | about 230  | Always, where it is on |
| Text of a skill                                             | Its length | Only when it is used   |

- The saving in loaded text is small: about 230 characters, near 1 percent, in projects without screens. Design text stays out of other chats because it is a skill, and that holds with one plugin too.
- The real gains: the universal plugin does not grow, the design book can be switched off in a project without screens, and each can be tested alone.
- The cost: two books can start to disagree. Section 2 is the answer to that.

Trial in a throwaway folder (Claude Code 2.1.356): one catalog with both plugins, `my-design` in the subfolder `design/`, with `"dependencies": ["my-workflow"]`. `claude plugin validate` passed for both. Installing `my-design` in one project also installed `my-workflow`. In a second project both stayed off.

Not tried: the account copy that cloud chats use. [Anthropic's page](https://code.claude.com/docs/en/plugins/loading.md) says that a plugin added to the claude.ai account is on in every cloud chat, unless the project's committed settings say `"my-design@synced": false`. So a project without screens needs that one line. [The page on dependencies](https://code.claude.com/docs/en/plugins/dependencies.md) says that both plugins must be switched on in the account.

Where it lives: in this repository, in `design/`. Rules F02 and F03 already keep the system and every rule change in `my-workflow`, so this is not a new question.

## 2. Rule F01, new words

The title becomes "One home for each rule". The first sentence of the rule, "Only one rule book exists.", becomes:

> Two books exist, and each has its own subject. This rule book says how work is done, in every project. The design book (`design/DESIGN.md`, in the plugin `my-design`) says how a screen is drawn and judged, only in a project with screens. Write each rule in one book only. The design book does not repeat, change or weaken a rule of this book; it points to it. If the two disagree, this book wins, and Claude tells the owner.

The rest of the rule stays. The sentence on `PRINCIPLES.md` gets one addition: "The design principles live in the design book."

## 3. The nine design principles

1. **Your content comes first.** Show the user's own content largest and clearest. Keep buttons and bars quiet.
2. **Simple outside, powerful inside.** One look tells what the screen is for. What most people need is visible; every other function is one step away or easy to find. No feature is dropped to look simple (rule G03). (From the owner's words on Apple, 23 Dec 2026, 02:29 IST.)
3. **One job, one place, one name.** The same job is done in the same place, with the same word, on every screen.
4. **Every change shows at once and has one Undo.**
5. **Nothing covers the content.** A floating bar can be moved or put away.
6. **Fast.** An action on the device never waits behind a spinner.
7. **Calm motion.** Motion only shows where a thing came from or went. It stops when the device asks for less motion.
8. **Plain words.** Each setting says in one line what it does.
9. **No generic look.** Each app keeps its own "never" list: the exact patterns that would make it look made by a machine.

Which layer wins: the app's approved look, then these principles, then Claude's own design rules. Three limits always hold: text contrast of at least 4.5 to 1, touch targets of at least 44 px, and the "reduce motion" setting.

## 4. The drawing step

It is part of step 5 (Grill), so the step map keeps its 15 steps: the picture is the answer to the question "how should it look?".

> Before the spec of a new or changed screen, draw it. (1) Load the app's approved look. (2) Draw three really different rough directions side by side, on one canvas, with the real content, a reason and the main downside for each. (3) The owner picks one, or mixes them. (4) Draw the pick in full, with its empty, loading and error states. (5) After the project's Design and quality check, save it as the approved picture (rules N07 and G06). The reviewer compares the built screen with it. A change that only corrects a word, a colour or a size on an approved screen needs one picture, not three.

`/my-workflow:prototype` stays for a question about how something works or moves on a real screen (rule P10).

## 5. What the notebook test must show

"Done" examples (saw, then expected):

1. Saw: a screen was built straight from words. Expected: the owner saw three different sketches and picked before any code.
2. Saw: sample notebooks looked computerized and had too many elements. Expected: one look tells what the page is for, and nothing on the app's "never" list is on it.
3. Saw: the built screen drifted away from its picture. Expected: the review shows picture and screen side by side and names each difference.

Must never happen:

- A new screen goes to the build without a picture that the owner picked.
- A feature disappears because a screen was made simpler.
- The design book says something against the rule book.

## 6. After the owner's yes

1. Record the answers in `docs/DECISIONS.md` with the next free number; the replaced words of rule F01 go to the archive as rule F05 says.
2. Once pull request 49 is merged, build on the new main: `design/` with `plugin.json`, `DESIGN.md` and the skill `draw-screen`; the second entry in the catalog; rule F01; one line in step 5 of the step map; the README; the starter settings.
3. The notebook app gets its own Design System artifact, with the files in its repository as the true copy.
