---
name: to-questionnaire
description: Turn a decision you can't fully answer into a questionnaire for someone else to fill in. For the owner's own questions it makes the picture-first card page of rule A02 and checks it before he sees it.
disable-model-invocation: true
---

Turn something the user can't answer alone into a **questionnaire**: a document they hand to one person to fill in async, or fill out together over a meeting. The recipient holds knowledge the user lacks; the questionnaire pulls it out of them.

**Grill the send, not the subject.** Interview the user only about the _send_, which they can always answer: who it goes to, and what they need back. The questions in the document then target the **gap** between what the recipient knows and what the user needs.

There are two forms. **The owner's card page** is for questions to the owner of a my-workflow project (rules A02 and P26): an HTML page in `docs/questions/<slug>.html`, made from `card-page.html` beside this file. **Matt's Markdown form** is for everyone else: `docs/questions/<slug>.md`, from the Document structure below. Pick the form from who the questions go to; if that is not clear, step 1 settles it.

1. **Who is it going to?** Ask, in one exchange, the recipient's role, expertise, and relationship to the user. This fixes the questionnaire's tone and how much context it must carry. When the questions go to the owner, show the owner's answer below as your recommended answer, ticked, so that "yes" keeps it; the owner confirms or changes it each time. Done when you know who the recipient is and what they know that the user doesn't.

2. **What do you need back?** Ask, in one exchange, the specific decisions or facts the user can't resolve alone and needs from this person. When the questions go to the owner, ask steps 1 and 2 in the same short message, with the owner's answer below ticked, and add the list of questions you plan to put on the page. Done when you have a concrete list of what the user must walk away able to do or decide.

3. **Write the questionnaire.** Draft questions aimed at the gap from steps 1–2. For anyone but the owner, follow the Document structure below and write `docs/questions/<slug>.md`. For the owner, follow "The owner's card page" below and write `docs/questions/<slug>.html`. Use the questions folder that the map in `CLAUDE.md` names, if it names another one, and report the path. If `docs/questions/` is new to the project, add its map line to `CLAUDE.md` in the same commit (rule P29). Done when the file exists and every item the user named in step 2 is covered by a question.

4. **Check the owner's page before he sees it.** Run `node "${CLAUDE_SKILL_DIR}/../../scripts/check-question-page.mjs" docs/questions/<slug>.html` (if `${CLAUDE_SKILL_DIR}` is not filled in, the script is `../../scripts/check-question-page.mjs` from the folder of this file). Fix every line it prints and run it again until it prints "ok". Then look at the page in a browser once. Done when the check prints "ok"; show its line with the page.

5. **Copy the answers into the repo the same day** (rules A02 and P26): the owner pastes the text from "Copy my answers" or says the answers; write them into the project's decision file and say where. The repo copy wins.

## The owner's answers to steps 1 and 2

The owner gave these answers (owner, 17 Dec 2026, by voice). Show them as your recommended answers, in plain words, each time; he confirms or changes them. Each line names where the rule is written, so the rule is not copied here.

**Who is it for?** The owner: new to coding, so he needs guidance from Claude, but he is sure of his own reasoning; his brain makes the best decision when it has the right facts. So frame beginner-friendly questions that he can answer with what he knows today. In practice:

- Plain words: what the thing is, what it does, why it matters; no jargon (rule F09).
- No rule number, decision number, skill name or short name as if he knows it; explain only project words (rule A02).
- Every fact he needs to decide is on the card, taken from sources read in this chat (rule A02).
- Claude's pick comes with the case against it, and Claude gives its honest best recommendation even when he may disagree (rule F08; `PRINCIPLES.md`, "Best recommendation, every reply").
- He often answers by voice, so the answer box takes typing or voice (rule A02).

**What does he need back?** Questions that serve the goal. Each question has a purpose and a meaning behind it; none is asked only to add a question or to collect information. Each is fact-checked first, so it is not a repeat and not already answered. In practice:

- Ask only a choice that no rule or answer settles; never ask a fact, look it up (rules F05 and A02).
- Search the decision home by meaning first, and put an "Already decided" line on each card; "later, on the owner's yes" counts as decided (rules F05 and F06).
- A decided question comes back only when a real problem shows that the old answer causes trouble or contradicts how we work; the card then says what was decided, where, and the real problem (rules F05 and F08).
- Frame each question so that his answer gives the most room to build well (rule A04).
- Talk the plan through first, then make the page; a question that depends on an open answer waits for the next page (rule A02).

## The owner's card page

Copy `card-page.html` to `docs/questions/<slug>.html`, replace every `{{PLACEHOLDER}}`, and copy the `<section data-card>` block once per question (ids `q1`, `q2`, ...). The look is the owner's approved sample card (`docs/approved/question-card-sample.html`): the Sketchbook look, Day only. Keep its look, feel and answer flow exactly; do not add a Night look, and do not copy the design rules into the page or this skill (rule A02).

Each card, in this order (rule A02):

1. **One picture** that shows what the question is for and what each choice means. It shows every option, not only your pick. Draw it by hand in the sample card's style (wobbly boxes, Caveat lettering, about seven boxes). Put a one-line caption under it. When it uses two or more fill colours, name each colour once in the legend (`<span data-colour="p1">Blue: ...</span>`), and keep one meaning per colour on the whole page (`PRINCIPLES.md`, "Pictures"). Use a diagram tool only when the question has a shape, at most one per page.
2. **One plain question**, worded so that "yes" accepts your pick. One idea, never two in one. Most important question first.
3. **2 to 4 options**: your pick first, ticked, with the "My pick" tag; "Something else. Say it below." as the last option when it fits. Then **the one downside of your pick**.
4. **The answer box**, for typing or voice. "I don't know" is a fine answer.
5. **"Explain this"**, closed: the first-grader story with an example from the project, then the exact line in full Simplified Technical English.
6. **"Details for Claude (you can skip this)"**, closed: why you ask (the purpose: what his answer unlocks), the "Already decided" line, his goal and the problem retold in your own words, and what our way today, Matt, pstack and Anthropic say, each with what it means for us, an example, the cost in tokens and the worry; say when a source has no rule. Read the sources in this chat before you write these lines: Matt's and pstack's skills ship in this plugin's `skills/` folder, and Anthropic's docs are on the web. Write "no rule" only for a source that you read.

For a decided question that a real problem brings back, add `data-kind="reopen"` to the card and the "Decided before" box under the question: what was decided, where (in plain words; the exact file and line go in the details), and the real problem behind asking again.

Keep the part he reads short: about 130 words per card; the check fails a card over 150. The page ends with one "How you can help" line (rule A04).

## Document structure

Frame the document as a **discovery questionnaire**: the user lacks context, the recipient holds it. Order questions most-important-first, since async means you may only get one pass, and group them under `##` headings by theme once there are more than a handful. Write it using the template below.

<questionnaire-template>

# <Questionnaire title>

**Purpose:** why this questionnaire exists and the decision riding on it.

**From:** <the user>, **To:** <the recipient>, **How your answers will be used:** <where they go>

## Context

One paragraph orienting a recipient who wasn't in the user's head. Enough to answer well, not a page.

## How to answer

Deadline and rough effort. Partial answers and "I don't know" are useful: flag anything you're unsure of rather than skipping it.

## <Theme heading>

One `##` section per theme. Under each, its questions, most-important-first. Every question is one idea, never compound, with an answer stub directly beneath, and a one-line _why this matters_ only where the question could be misread or invite a throwaway answer.

<question-example>
### What load is the system expected to handle at launch?

_Why this matters: it decides whether we provision for burst traffic now or defer it._

> </question-example>

## Anything else?

A closing catch-all: anything we didn't ask that we should know?

</questionnaire-template>
