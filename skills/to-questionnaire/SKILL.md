---
name: to-questionnaire
description: Turn a decision you can't fully answer into a questionnaire for someone else to fill in. For the owner's own questions it makes the picture-first card page of rule A02 and checks it before he sees it.
disable-model-invocation: true
---

Turn something the user can't answer alone into a **questionnaire**: a document they hand to one person to fill in async, or fill out together over a meeting. The recipient holds knowledge the user lacks; the questionnaire pulls it out of them.

**Grill the send, not the subject.** Interview the user only about the _send_, which they can always answer: who it goes to, and what they need back. The questions in the document then target the **gap** between what the recipient knows and what the user needs.

There are two forms. **The owner's card page** is for questions to the owner of a my-workflow project (rules A02 and P26): an HTML page in `docs/questions/<slug>.html`, made from `card-page.html` beside this file. **Matt's Markdown form** is for everyone else: `docs/questions/<slug>.md`, from the Document structure below. Pick the form from who the questions go to; if that is not clear, step 1 settles it. For the owner, `HOW-TO-ASK.md` beside this file lists how he wants to be asked, each point with its source.

1. **Who is it going to?** Ask, in one exchange, the recipient's role, expertise, and relationship to the user. This fixes the questionnaire's tone and how much context it must carry. When the questions go to the owner, show this skill's own default (the open question above) next to the owner's answer below, side by side; the owner's answer is your recommended answer, ticked, so that "yes" keeps it. Done when you know who the recipient is and what they know that the user doesn't.

2. **What do you need back?** Ask, in one exchange, the specific decisions or facts the user can't resolve alone and needs from this person. When the questions go to the owner, ask steps 1 and 2 in the same short message, each with the default and the owner's answer side by side, and add the list of questions you plan to put on the page. When the owner is away or has said to go on without him (rule A03), do not wait: take his answers below as they stand, write the page, and put that same short message beside the page when you hand it over, so that he can change an answer for the next page. A set-up question goes on a page as a setup card only when he asks for that. Done when you have a concrete list of what the user must walk away able to do or decide.

3. **Write the questionnaire.** Draft questions aimed at the gap from steps 1–2. For anyone but the owner, follow the Document structure below and write `docs/questions/<slug>.md`. For the owner, follow "The owner's card page" below and write `docs/questions/<slug>.html`. Use the questions folder that the map in `CLAUDE.md` names, if it names another one. Tell the owner how to open the page, not only its path: on their own computer, "open this file in your browser: <path>"; in a cloud session, show the same page as an artifact when the session has a tool for that (rule P26), and write the artifact's link into the handoff of the state file; when it has none, give the steps to get the file from its branch on GitHub. The file in the repo stays as the template makes it; the artifact copy may carry what the artifact tool itself asks for. If `docs/questions/` is new to the project, add its map line to `CLAUDE.md` in the same commit (rule P29). On the first page for a new change, one card carries Claude's proposed "done" examples (saw, then expected; 2 to 4) and "must never happen" lines, for the owner's yes or correction (rule A04; step 5 of the step map). Done when the file exists and every item the user named in step 2 is covered by a question.

4. **Check the owner's page before he sees it.** Run `node "${CLAUDE_SKILL_DIR}/../../scripts/check-question-page.mjs" docs/questions/<slug>.html` (if `${CLAUDE_SKILL_DIR}` is not filled in, the script is `../../scripts/check-question-page.mjs` from the folder of this file). Fix every problem it prints and run it again until it prints "ok". Read each warning (a count with no list, "the original text" with no quote) and fix it when the owner could not follow the line. Then look at the page once as it is drawn, with the browser tool that the project's tool picks name; when this session has no such tool, say in one line that the look of the page was not checked. Done when the check prints "ok"; show its line with the page.

5. **Copy the answers into the repo the same day** (rules A02 and P26; any chat that gets the pasted answers does this step, with no typed command): the owner pastes the text from "Copy my answers" or says the answers; write them into the project's decision file and say where. The repo copy wins. An answered card never comes back: leave it off every later page. A project word that a page proposed (step 6 of the card) loses its "(proposed)" mark in `GLOSSARY.md` when his answer keeps it. When his yes approves a look, save what he saw as the approved picture: a drawing of a new screen as a new file under the approved-pictures folder, with its line in `docs/design/approved-pictures.txt`; a drawing that changes a screen that already has an approved picture also goes into that picture, under the commit line of rule G14, in the same commit as the answer. A saved picture file must stand alone: it carries its own styles and ends its font list with a common font, because a picture file cannot load the page's handwriting font; look at the file once, alone, before you list it.

## The owner's answers to steps 1 and 2

The owner gave these answers (owner, 17 Dec 2026, by voice). Show each next to this skill's own default (the open question of steps 1 and 2), in plain words, each time; he confirms or changes them (owner, 18 Dec 2026, D-0024). Each line names where the rule is written, so the rule is not copied here.

**Who is it for?** The owner: new to coding, so he needs guidance from Claude, but he is sure of his own reasoning; his brain makes the best decision when it has the right facts. So frame beginner-friendly questions that he can answer with what he knows today. In practice:

- Plain words: what the thing is, what it does, why it matters; no jargon (rule F09). Real names only, with what each thing holds (`PRINCIPLES.md`).
- No rule number, decision number, skill name or short name as if he knows it; explain only project words, in the word list (rule A02).
- Every fact he needs to decide is on the card, taken from sources read in this chat (rule A02).
- Claude's pick comes with the case against it, and Claude gives its honest best recommendation even when he may disagree (rule F08; `PRINCIPLES.md`, "Best recommendation, every reply").
- He often answers by voice, so the answer box takes typing or voice (rule A02).

**What does he need back?** Questions that serve the goal. Each question has a purpose and a meaning behind it; none is asked only to add a question or to collect information. Each is fact-checked first, so it is not a repeat and not already answered. In practice:

- Ask only a choice that no rule or answer settles; never ask a fact, look it up (rules F05 and A02).
- Search the decision home by meaning first, and put an "Already decided" line on each card; "later, on the owner's yes" counts as decided (rules F05 and F06).
- A decided item that only waits for his go becomes a go card. A decided question comes back as a choice only when a real problem shows that the old answer causes trouble; the card then says what was decided, where, and the real problem (rules F05 and F08).
- Frame each question so that his answer gives the most room to build well (rule A04).
- Talk the plan through first, then make the page; a question that depends on an open answer waits for the next page (rule A02).

## The owner's card page

Copy `card-page.html` to `docs/questions/<slug>.html`, replace every `{{PLACEHOLDER}}`, and copy the `<section data-card>` block once per question, with id `q<N>`, where N is the question's own number. The look is the owner's approved sample card (`<my-workflow>/docs/approved/question-card-sample.html`, a file of this plugin, not of the project): the Sketchbook look, Day only. Keep its look, feel and answer flow; do not add a Night look, and do not copy the design rules into the page (rule A02). Fill in the format line at the top: it names the approved card format and any change to it on this page.

Build each card in layers (owner, 18 Dec 2026, answer 72): first frame the question, then go over the same card again and add the extras. Write all cards' first layer before any second layer, so the questions are right before they are dressed.

**Layer 1: frame the question.**

1. **Search first, by meaning.** Search the decision home (`docs/DECISIONS.md` unless the map in `CLAUDE.md` names another) and the rule book by meaning, not only by words, and open every source they cite (rule F05, D-0020). Then sort each item:
   - Already answered by the owner, on any earlier page: leave it off. Never show an answered card again.
   - Decided, and only his go is open: a **go card** (`data-kind="go"`). Its "decided before" box says what was decided, when and where (in plain words), why it comes up now, and "Only your go is open." Its only options are "Yes, do it." (ticked) and "Not now." No option reopens the decision.
   - Decided, but a real problem shows the old answer causes trouble: a **reopen card** (`data-kind="reopen"`), with the box and the real problem (`data-problem`), then a real choice.
   - Not decided by any rule or answer: a **choice card** (`data-kind="choice"`).
   - A setup question (steps 1 and 2), when it goes on a page: a **setup card** (`data-kind="setup"`) that shows this skill's own default (`data-default`) next to his answer (`data-yours`) in place of the problem, today and after.
2. **The purpose.** Write why you ask: what his answer unlocks (`data-purpose`), and the "Already decided" line with its file and line, or "Already decided: no (searched)" (`data-decided`).
3. **The problem, today and after.** Three short lines: the problem in his terms, what happens today, what happens after the change.
4. **The question and the options.** One plain question that starts "Question N:", worded so that "yes" accepts your pick; one idea only. Up to three options, your pick first, ticked, with the "My pick" tag; each option has its "What we would lose" line (`data-lose`). Never add a made-up option to reach three; "Something else" goes in the answer box.

**Layer 2: add the extras.**

5. **The picture.** Draw the real thing this question is about, by hand in the sample card's style (wobbly boxes, Caveat lettering, about seven boxes), showing every option. `node "${CLAUDE_SKILL_DIR}/wobbly-box.mjs" box <x> <y> <width> <height> p1` prints the path of one such box, and `... arrow <x1> <y1> <x2> <y2>` one arrow; it writes no file. Keep any other drawing aid outside the project folder. A one-line caption goes under it; name each fill colour once in the legend (`<span data-colour="p1">Blue: ...</span>`), one meaning per colour on the whole page (`PRINCIPLES.md`, "Pictures"). Use the same picture on two cards only when it fully fits both; when the fit is weak, draw a new one. Use a diagram tool only when the question has a shape, at most one per page.
6. **The word list,** right under the picture: each project word by its real name (a file, a skill, a rule-book or glossary term), with what it is and what it holds. No made-up names; the check fails a term it cannot find. A new project word that the page itself proposes goes into the project's `GLOSSARY.md` first, marked "(proposed, <date>)", and the card says that the word is new. An everyday computing word that a beginner may not know (for example "terminal") is no project word: explain it inside the sentence that uses it.
7. **"Explain this",** closed: the Feynman story (simple words, one short everyday comparison, then how it maps to the real thing), then the exact line in full Simplified Technical English.
8. **"Compare the ways",** closed: our way today, Matt, pstack, Anthropic and the best for Claude. Before you write a row, read the source: Matt's and pstack's skills ship in this plugin's `skills/` folder (the licence notes in `README.md` name the sources and some of each one's skills; when they do not say whose a skill is, name the skill file that you read and write "source not marked"), and Anthropic's docs are on the web. Each row names the file or page that was read and what it says for this question, or says "not read, because ...". Write "no rule" only for a source that you read. For a question that is only about what the owner's own product does (for example what a button of the owner's app does), an outside source need not be opened: write "not read, because the question is only about this product's own behaviour" in that row.
9. **Details for Claude,** closed: the purpose line, the "Already decided" line and "in your own words" (his goal and the problem retold).

**Layer 3: check the page as he will read it.** Every block carries "Question N" (the step marks, the word list, the labels, the question, the answer box, the folds). Every reference names the things and what they hold; a count comes with its list; "the original text" becomes a quote or a one-line summary. A card that is only an example (on a sample page) either takes an answer or says plainly that the copy button skips it (`data-sample`; the button copies only cards with `data-ask`). Then run step 4.

The page has no word limit: use few words, but never at the cost of meaning; the check reports the count. The page ends with one "How you can help" line (rule A04).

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
