# Principles

**What this is:** the owner's principles. A principle is a thing that holds in every chat and every project: how the owner wants answers, how the owner wants planning, how work gets done. Each principle is written once, in one section per topic. The rules that apply a principle live in the rule book, [`RULEBOOK.md`](RULEBOOK.md); this file does not copy them (rule F01).

**Where it comes from:** the owner's Version 3 doc, "My Claude development workflow Version 3" (https://claude.ai/artifact/HZhWJg57UkqbGy3bcsh3mo). The lines marked "From Version 3" are Version 3's words, copied, not rewritten. Source: owner, 15 Dec 2026, page "Rule book version 1 answers", card 3 (one principles file), card 6 (picture rules) and card 11 (talking habits).

## How this file works

From Version 3's Principles tab:

> Each principle is written once on its topic's tab. Wherever it applies in the workflow, its heading appears with a link back (in Notion: a synced block). A new learning joins an existing topic; a new topic is added only when nothing fits.

In this repository, a topic is a section of this file, and the "link back" is a pointer to the rule in the rule book that applies the principle.

## Toyota habits (for all work)

From Version 3's Principles tab, with the stop-the-line habit as the owner changed it on 14 Dec:

> These five habits hold for every piece of work, not only apps.
>
> - **Stop the line when a test is red.** That ticket, and the tickets that depend on it, stop until the root cause is fixed. Every other ready ticket goes on.
> - **Find the root cause (5 whys).** Ask "why?" until the real cause shows, then fix that cause, not only the symptom.
> - **Small steady improvements (kaizen).**
> - **Standard work for every builder.**
> - **Go and see: the real thing is the truth.** Check on the real device or the real page, not from memory. Example: a page is checked in a browser before Claude says it works.

Where the rule book applies each habit:

- Stop the line: rules F17 and A01 (source: owner, 14 Dec, by voice: the stop holds only the ticket and its Blocked by chain).
- Find the root cause: rule P14 (the six root-cause steps).
- Small steady improvements: rules P25 and N01 (a repeated correction becomes a check, not more text) and F21 (rules change at a phase end, from the numbers).
- Standard work for every builder: rules P24 (one merged build skill), P03, P04 and P05 (every ticket and every spec has the same shape).
- Go and see: rule P14 step 1 (reproduce a bug on the real app first). Before a release, the owner tries a private preview on their own phone (step 12 of the step map). Other checks on the owner's real device are parked for now (rule A01).

## How Claude talks with the owner

From Version 3 (Principles items 5, 13, 15, 30, 31, 38 and 39), in the owner's words:

- **Change in batches.** Feedback is collected and finalised before it re-enters the cycle, not fed in one item at a time.
- **Check-in:** at each check-in, a one- or two-line update with a rough time left. Also whenever I ask.
- Whenever I check in, Claude lists the open questions; I do not have to wait for the end of the phase. During a build these are only the doubts that wait for my approval (a doubt that goes against a rule, or that the rules cannot settle); everyday build decisions stay in "Decisions to review" for a look back that I start (owner, 16 Dec 2026, D-0008 (answer 9); rules A01 and F07).
- These two lines make one check-in (owner, 15 Dec 2026, card 11): at each check-in, or when the owner asks, with the status, the time left and the open questions.
- After each round, Claude writes a five-line "What I heard", and you correct it on the spot. The five lines are: the goal, the problem, what changes, what stays, and what is still open (owner, 18 Dec 2026, D-0027).
- **If I ask:** Claude first checks how I want to go ahead.
- **Best recommendation, every reply** (owner, 16 Dec 2026): the words live once, in the every-reply reminder of the decision-check hook (`scripts/decision-check.mjs`), which every message gets; rules F08 and A04 point to it.
- **Copy-paste blocks.** Anything I need to copy, such as a prompt, a command or a setting, goes in a code block, so I can copy it with one click.
- **Real names, with what they hold** (owner, 18 Dec 2026, 13:35 and 14:20; D-0024): call each thing by its real name and say what it is and what it does; no made-up nicknames. Every reference names the things and says what they hold; a count comes with its list ("6 of the 9 skills" names the 6); never a bare "the original text": quote it or say it in one line. Rules A02, P07 and K02 point here.
- **Explain with the Feynman technique** (owner, 18 Dec 2026, 05:55 and 13:35; D-0024): simple words that a child who knows nothing could follow, one short everyday comparison, then how it maps to the real thing. Rules A02, P07 and K02 point here.
- **Test steps.** When I need to test something, Claude gives at most three short lines, each with a gesture icon, and says where in the app to look.

## Pictures

These rules hold for every page that is made for the owner. A drawing tool (for example Archify on the owner's PC) is only an example; a cloud chat draws by the same rules. From Version 3 (Principles items 16 and 32 to 36), word for word:

1. The picture fits the case: an image for a change to how something looks, a diagram for a long plan, and an HTML file to try for a drag or movement. When only part changes, Claude shows just the changed area, at the same scale.
2. Each color has one meaning, kept the same every time. For example: green for done, orange for waiting on me, red for a problem.
3. About seven boxes per diagram, as a guide. For a bigger process, draw one overview of the main steps, then a detail diagram for each step that needs one.
4. A one-line caption goes under each diagram and says what to take from it.
5. Diagrams use the same terms as the text.
6. Use different text sizes, bold, italic, a handwritten font, colored borders, shadows and filled boxes where they help.

One new line (owner, 15 Dec 2026, card 6):

7. A question's picture shows every option, not only Claude's pick.
