# InrCliq — Business Analyst assessment

| | |
| --- | --- |
| Role | Business Analyst |
| Time | 3 hours, including reading and a final read-through |
| You will use | The InrCliq prototype, and a document you write during the session |
| You will submit | One document with the three parts below |

InrCliq is a creator-led social platform. People follow creators, use a feed, message each other, and buy from a creator through a collection or a special request. People under 18 join with a parent or guardian. Creators who are verified open Seller Tools to run a storefront and special requests.

This assessment asks you to describe what the prototype does today, to separate a finished rule from something the screen only suggests, and to specify a situation the prototype does not already decide.

## How the three hours are meant to be used

| Part | What you produce | Suggested time |
| --- | --- | --- |
| 1 | User stories for Seller Tools, written from the prototype | 90 minutes |
| 2 | A short log of what is real, what is only shown, and what you would ask | 40 minutes |
| 3 | Rules for one edge-case situation | 40 minutes |
| — | Read the brief, and read your document once at the end | 10 minutes |

You may move time between parts. Submit all three parts even if one of them is shorter than you wanted.

## Rules

- Work alone. Use the prototype and your own notes.
- Do not use an AI writing tool, a requirements template from another product, or someone else’s notes.
- Write what you can show in the prototype, or what you are explicitly assuming. Label every assumption.
- Write for a product owner and a developer who were not in the room. A sentence they can test is more useful than a general description.
- If a screen will not open, say which account you were using and what you saw instead. Do not invent the missing screen.

You will be given two signed-in members:

- **Member A** has finished onboarding and is a verified seller. Seller Tools opens on a dashboard.
- **Member B** has finished onboarding and is not verified. Seller Tools opens on the unlock screen.

Use both. You do not need any other account.

## The story shape

Use this shape for every story in Part 1.

**As a** [person]
**I want** [what they are trying to do]
**So that** [why it matters to them]

**Acceptance criteria**

- [Something a tester can observe]
- [Another observable result, including what happens when they stop or when the action is refused]

A useful criterion names the person, the action, and the result. “The seller can manage products” is a topic. “Deactivate asks the seller to confirm, then the product is hidden from the public collection and remains in the seller’s list as Inactive” is a criterion.

---

## Part 1 — Seller Tools as it works today

Seller Tools is the signed-in area where a verified creator runs a collection and special requests. It is not the fan’s public profile, and it is not the fan’s checkout.

From Member A and Member B, write a baseline of what a person can do. Cover these areas. You do not need every button.

1. Who can open Seller Tools, and what each of the two members sees.
2. How an unverified member is offered a way to unlock Seller Tools.
3. What a verified seller sees when a collection or special requests are still empty, and what changes after something has been added.
4. One complete path for a collection product: add it, see whether a fan could buy it, and take it off sale without deleting it.
5. One complete path for a special-request offering: the category, adding the offering, and what must be true before a fan can book it.
6. One path for how the seller appears on the public profile (banner or short bio).
7. Any Seller Tools destination that is in the navigation but does not yet let the seller complete a job.

Aim for **8 to 12 stories**. Fewer, with criteria you could hand to a tester, is a better result than a long list of headings.

For each story, stay with behaviour you reached in the prototype. Where you could not finish a path, say so in the criterion.

## Part 2 — Shown on screen, or a finished rule

Some Seller Tools screens describe a result the prototype does not yet perform. A later team will treat your notes as the list of open product decisions.

Make a table with one row for each item you noticed. Five rows is the minimum. More is useful when each row is specific.

| What the screen suggests | What you could show in the prototype | What you would ask the product owner |
| --- | --- | --- |
| | | |

Look especially at numbers, payments, empty navigation items, and anything that updates the moment you click but may not be a real-world result. Try the action. Record what changed, what survived a refresh, and what you could not prove.

## Part 3 — Edge case: the morning she turns 18

This situation is not a finished flow in the prototype. You may look at Messages, special requests, and account or family settings if you want context. The deliverable is the rule you recommend, not a screenshot.

Write it so a developer could implement it and a tester could run it. Use short numbered rules. Name every person who can see something. State what is stored, what is cancelled, and what is left as it was.

### The situation

Amira is 17. Her mother, Nisha, approved Amira’s account and is her guardian. Amira follows the creator Jonah. Jonah does not follow Amira.

- On Monday evening Amira starts a special request with Jonah. She has chosen the offering and a day. She has not paid. The request is not yet accepted by Jonah.
- Earlier that evening Jonah sent Amira a message. The safety check held it for Nisha. Nisha has not allowed it or rejected it.
- On Tuesday, at the start of the day in Amira’s country, Amira turns 18.

Specify the rules for Tuesday morning.

1. The unfinished special request: who can still see it, whether Amira can pay, whether Jonah can accept it, and whether Nisha can still open it.
2. The held message: what Nisha can still do, what Amira can see, and what Jonah is told. Include “allow”, “reject”, and “nobody acts”.
3. Messages they send after midnight: whether a guardian still reviews them, and whether a message request applies.
4. Jonah’s view of Amira: what he may be told about her age, her guardian, and the held message.
5. A correction the same week: Nisha shows that the date of birth was wrong and Amira is still 17. What is reversed, what is kept, and who is told.

Also include:

- The assumptions you made because the prototype does not show this case.
- Three questions you would take to the product owner before anyone builds it.
- One abuse or mistake that your rules still do not cover, and how you would want it handled later.

---

## What to hand in

One document, with three headings: **Part 1**, **Part 2**, and **Part 3**.

Put your name and the time you finished at the top. Incomplete notes are more useful than a polished introduction. We read the criteria, the table, and the Tuesday-morning rules.
