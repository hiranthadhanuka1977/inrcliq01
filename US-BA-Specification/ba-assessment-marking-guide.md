# InrCliq — BA assessment marking guide

Internal. Do not send this file to the candidate. The candidate brief is `ba-assessment-candidate.md`.

| | |
| --- | --- |
| Timebox | 3 hours |
| Marked out of | 100 |
| A workable hire on this exercise | 65 or above, with no score of 0 on Part 3 |
| Pair with | A verified seller login and an unverified adult login, both past onboarding |

Give the candidate the prototype and the candidate brief only. Do not give them `us-seller-tools.md`, `us-messaging.md`, or the Family Circle baseline. Those documents are the key for Part 1 and the background for Part 3. The candidate who copies a baseline they were not given is not the case this guide is written for.

## Before they start

- Member A: verified seller. Seller Tools opens on the dashboard. Collection or special requests can be empty or already started. Either is fair. Tell them which, so they do not think an empty area is a defect in their login.
- Member B: adult, onboarding complete, not verified. Seller Tools shows **Unlock Seller Tools**.
- Confirm both sessions yourself the morning of the assessment. A login that bounces to onboarding wastes their clock.
- They do not need a minor account. Part 3 is a written case.
- Say the clock aloud and leave them alone. Questions about the brief are in scope. Questions about the right product answer are not.

## How to score

Score the work they could have done in the prototype they were given. If a path was broken on the day, ignore that gap.

A criterion scores when a tester could run it. A heading with no observable result does not.

| Part | Marks | What “good” looks like |
| --- | --- | --- |
| 1. Seller Tools stories | 40 | The two members are different people with different screens. Stories cover unlock, an empty-versus-started dashboard, a product path, an offering path, the public profile, and a navigation item that does not yet do the job. Criteria include a refusal or a not-yet-public state, not only the happy click. |
| 2. Shown versus real | 25 | At least five rows, each with something they tried. Payment, follower count, charts, sold or rating, wallet, and subscriptions are the strong rows. The question column asks a decision, not “is this finished?” |
| 3. Tuesday morning | 35 | Separate rules for the booking, the held message, new messages, Jonah’s view, and the wrong date of birth. Visibility is named per person. Assumptions and the three product-owner questions are specific. |

### Part 1 — points inside the 40

| Evidence in their document | Marks |
| --- | --- |
| Member B sees the unlock screen and does not see the seller navigation. Member A sees the dashboard and the seller navigation. A signed-out person cannot use the area. | 6 |
| Unlock mentions both the follower path and paid membership, including that subscribe can send the member through an adult identity check when that check is not already done. | 6 |
| Dashboard copy or cards change once a product, a category, or a booking exists. They notice the views chart is absent until then, or they say they could not prove what the bars measure. | 4 |
| Product path: add on its own page, readiness is visible, a fan sees a product only when it is Ready and the collection is shown, deactivate hides it and keeps it. | 8 |
| Offering path: category needs a background image before an offering can be added, add and edit are their own pages, publish is a choice on that page, fans see it only when the offering is ready, the category is active, and special requests are shown on the profile. | 8 |
| Banner or bio: opened from settings, a limit or a confirm-on-remove is mentioned, and they can open the public profile to check. | 4 |
| Subscriptions and My Money are named as navigation that does not yet let the seller finish a job. | 4 |

Do not require their wording to match the baseline. Do not require all 24 baseline stories.

Take marks off when they describe Wallet as a balance, the follower count as automatic verification, or the views chart as measured traffic, without saying they could not prove it. That confusion is Part 2’s job, but Part 1 should not state those as settled rules.

### Part 2 — points inside the 25

Award up to 4 marks for each strong row, to a maximum of 25. A strong row has all three cells filled with a concrete observation.

These are the observations a careful pass on 6 December 2026 can reach. The candidate does not need every row. New prototype behaviour on the day outranks this list.

| Screen | What is actually true |
| --- | --- |
| Reach 50,000 followers | The count and the bar are real follower counts. Reaching 50,000 does not verify the account. |
| Verified membership checkout | Pay marks the member verified. The card is a demonstration, including a saved Visa ending 4242. No charge is made. |
| Views charts | The bars are a sample for that seller, not measured visits. Service-request bars can also reflect completed-booking revenue. |
| Sold and Rating on the collection card | Sold is the sum of sold labels on products. Rating is the stored average. They are not orders or fan reviews. |
| Intro video tiles | The tile says the video is coming soon. There is no video. |
| Subscriptions | The page says plans are not available. No price, benefit, or member list. |
| My Money | The page says the wallet is not available. No balance or withdrawal. |
| Category view figures | Some figures are estimated from the category id. |
| Help tips | They explain the field. They do not change the saved value. |
| Buyer protection, if they open a product | It is fixed copy, not a setting the seller controls. |

A question scores when it forces a product decision. “Should 50,000 followers verify the creator, or should the screen say it does not?” scores. “Can you confirm this?” does not.

### Part 3 — points inside the 35

There is no single correct policy. Score the quality of the rules. A candidate who copies a guardian screen and stops has not done this part.

| Evidence | Marks |
| --- | --- |
| The unfinished booking is treated as its own object. They say whether it survives midnight, who can pay, who can accept, and that Nisha’s access ends or continues as an explicit choice. They do not leave it as “it depends” with no recommendation. | 8 |
| The held message is not treated as a new message sent after midnight. Allow, reject, and no decision are three different outcomes. They say what Amira sees in each case and what Jonah is told. A good answer keeps Jonah unaware that a guardian was involved. | 8 |
| Messages after midnight follow adult rules. They notice a message request can apply because Jonah does not follow Amira, and that this is separate from guardian review. They say whether guardian review stops at 18. | 5 |
| Jonah is not given Amira’s date of birth, Nisha’s name, or the reason a message was held. | 4 |
| The wrong date of birth is a correction with a direction. They say what happens to the Tuesday booking and the held message if she is 17 again, who can request the correction, and that Jonah is not briefed on the mistake. | 5 |
| Assumptions are labelled. Three questions are decisions a product owner must make. One later abuse is real: a false date of birth, a guardian racing the birthday, or a booking used to keep guardian access. | 5 |

Take marks off if they let Jonah see the guardian queue, if they delete the held message with no rule, or if turning 18 silently completes the payment.

## What to listen for in a 15-minute review after the clock

Ask them to walk Part 3 only. Use their document.

- “Nisha opens the held message at 00:05. What does she see, and what does Jonah see?”
- “Amira pays at 00:10. Is that still a minor’s purchase?”
- “Which of your Part 2 rows would you refuse to put in a contract?”

A strong candidate answers from their rules and can say which rule they would change. A weak candidate starts exploring the prototype again or adds a new happy path.

## Hiring note

Part 1 shows whether they can sit with a prototype and write a testable baseline. Part 2 shows whether they can tell a demo from a rule. Part 3 shows whether they can hold two policies at once: a purchase in progress, and a child’s safety review, at a clock boundary.

Prefer a candidate who is plain and specific over one who produces a full future specification in three hours. The second person has usually skipped the prototype.
