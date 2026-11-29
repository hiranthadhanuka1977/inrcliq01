# InrCliq product requirements — 2026 prototype (comprehensive)

This is the fullest of the three prototype notes.

- `inrcliq-prd-2026.md` is the short list.
- `inrcliq-prd-2026-detailed.md` is the middle version.
- This file explains who uses each part, what they can do, and the rules the prototype enforces.

It describes what is built. It is not a roadmap.

## 1. What the prototype is

InrCliq is a social product where people post, follow, and message, and where creators sell products and bookable services. Guardians can look after linked children. Operators can review accounts.

The prototype is four surfaces that share one account system.

- **Main app.** The feed, profiles, messages, calendar, Family Circle, and Seller Tools. This is what a member uses day to day.
- **Seller Tools Pro.** A second app for the same seller catalog. It is for managing the collection, the calendar, and service requests in more detail. It opens only from Seller Tools while the creator is signed in.
- **Creator Studio.** A second app for longer projects and shows. It opens from the main navigation while the person is signed in.
- **Admin.** An operator console for accounts, onboarding, guardians, consent, and an audit log.

Checkout, membership payment, and some charts are demonstrations. They do not charge a real card and they do not read a live sales warehouse.

## 2. Who it is for

- **Member.** An adult who posts, follows, messages, saves, and buys.
- **Minor.** A younger account that may need a guardian before it can finish setup, and that can be limited by a protection level.
- **Guardian.** A parent or linked adult who approves a child, sets protection, and reviews alerts and the child’s messages.
- **Creator.** A verified member who lists products and bookable services and answers requests.
- **Operator.** A person who unlocks Admin and works the account queue.

One person can be more than one of these. A guardian can also be a creator. Family Circle appears in the main navigation only when the account is a guardian or is linked to a child.

## 3. Accounts and joining

### Purpose

No feed, shop, or message inbox is available until the person has an account and has finished the steps that apply to their age.

### Sign up and email

A new person creates an account and confirms the email address on a verify-email screen. The email is later used to sign in and to receive codes, including the password-change code.

### Onboarding sequence

After the account exists, setup continues in order.

- Set a password that meets the product’s password rules.
- Choose a public handle.
- Pick interests.
- If a parent still has to approve the account, the person waits on a waiting screen.
- When approval is recorded, an approved screen lets them into the product.

A guardian has a separate setup path. They can start a child account and approve one. Approval is also available on the guardian approval screen. A guardian who has not finished setup is still “in progress.” A child account does not approve itself.

### Sign in and recovery

Returning people sign in on the main app. Forgotten login starts recovery. Signing out of Seller Tools Pro or Creator Studio returns that person to the gate for that app until they open it again from the main app.

### Password change

From Settings, Password is a real flow. The other settings rows are listed but are not separate working screens in this prototype.

1. The account asks for a one-time code to be sent.
2. The person enters the code. A wrong or expired code is rejected.
3. They enter a new password twice. The two entries must match, and the password must meet the same rules as sign-up.
4. A notice in the product can point at a code that is still waiting.

### Adult identity

Before Seller Tools opens, an adult completes an identity step. The prototype treats passport, national ID, and driving licence as document types. The membership that follows is tied to this account and is not transferable. A minor account cannot complete this seller path.

## 4. Home and posts

### Purpose

The home feed is the signed-in home. It is where a person reads other people and publishes their own posts.

### Navigation

The left side of the main app is the map of the product.

- Home, Messages, Snaps, Photos, Videos, Audio, Saved, and Calendar are member destinations.
- Seller Tools opens the creator area.
- Creator Studio opens the studio app.
- Family Circle is inserted for guardians.
- Explore and Purchases are labelled in the menu and do not open a screen.

A compact navigation is used on a small screen. The feed can be switched between light and dark, and that choice is part of the feed theme.

### A post

A post has an author, text, and optional media. On the card a person can react, open comments, and share. Share goes to a page for that post. Opening the post itself goes to a page that shows only that post.

The header can add context in front of the text.

- A feeling, written as an activity or as “feeling …”, with its emoji.
- A place, using the first part of the place name.
- Tagged people.

### Tagging

A post can name up to eight people. The first named person is a link to their profile, using their profile slug or their handle. When more than two people are tagged, the rest are collapsed to “N others.” That phrase is a control. Hover or keyboard focus opens the remaining names and handles, each linking to a profile. The list is kept inside the post card so it is not cut off.

### Creating a post

The composer publishes a post into the feed and onto the author’s profile. Text, media, a feeling, and a place can be included, and people can be tagged from the same post.

## 5. Media shelves and saved

Snaps, Photos, Videos, and Audio are shelves of one kind of post, so a person can browse that kind without the mixed home feed. Videos can be opened on their own, including a video that was attached to a post. Saved is a private list of posts the person chose to keep. It is not a tab on the public profile.

## 6. Profiles

### Public profile

A profile shows the person’s name, handle, and posts. A share page exists so the profile can be passed on. A profile can also open a related list, such as people connected to that account.

If the person is a creator and has turned selling on, the same profile is where a fan finds the collection and the service-request page. Those links appear only when the creator has enabled them.

### Editing yourself

The signed-in person edits name, handle, and email on separate screens under their own account. Settings sits with the account menu, before logout. Settings lists account, privacy and safety, notifications, and preferences. In this prototype the working item in that list is the password change described above. Email is shown as the address used for sign-in and codes.

## 7. Messages

### Purpose

Messages are private, one-to-one chats. They are not a group room and they are not a public comment thread.

### How a chat is stored

Each person has their own copy of the conversation. When a message is delivered, the sender’s copy and the other person’s copy share an identity, so a later edit or delete can find both. A brand-new request does not get that shared identity until it is accepted. Old messages that were sent before this sharing existed can still be matched when the text and the time line up.

### Inbox

The inbox lists conversations. Opening one shows the thread and a composer. A thread that is still a request is not treated as a normal delivered chat.

### Sending and safety

Sending a text message runs a safety check.

- A clean message is delivered to both people.
- A warning can stop the send until the person chooses Send anyway. If they do, the other person’s copy stays masked.
- A message held for review cannot be edited while that hold is still pending.
- Some messages are not plain text: an attachment, a shared post, a booking card, or a booking note. Those do not get the text edit menu.

The same check runs again when a message is edited.

### Message requests

A first message that has not been accepted stays on the sender’s side. Declined messages and messages that were not delivered also stay local. They are not edited or deleted “for everyone,” because there is no second copy.

### Edit

On a text bubble, hover opens a menu with Edit and Delete.

Edit puts that text back into the composer and shows that the thread is editing. Save runs the safety check. If the text is clean, both copies update, any mask is cleared, and the bubble shows that it was edited, next to the time. If the person sends anyway after a warning, the masked copy on the other side remains masked. Cancelling edit returns the composer to a normal new message.

### Delete

Delete asks “Delete message?” and offers three choices.

- **Delete for everyone.** Removes this copy and the other person’s copy when one exists, then refreshes both thread previews.
- **Delete for you.** Removes only this account’s copy.
- **Cancel.** Leaves the message as it is.

The dialog says the delete cannot be undone.

### Report and clearing a chat

A person can report the other person from the thread. Clearing the chat removes it from this inbox. That does not delete the other person’s copy of the whole chat. Only “Delete for everyone” on a single message removes that one message from both sides.

### Guardians and messages

A child’s protection level can turn direct messages off, limit them to approved contacts, or allow them with normal moderation. A message that breaks a rule can raise a safety alert for the guardian. The guardian reads that thread from Family Circle, not from their own inbox.

## 8. Calendar and bookings

The main-app calendar is the list of service-request bookings a fan made or a creator received. The month grid where a creator blocks days is in Seller Tools Pro, not here.

### What a booking shows

Each booking has a reference, a status, the requester, a price and currency, and a date. The date is either when the fan asked for the work or the delivery date. The label a person sees is one of: Received, New offer, Counter offer, Awaiting acceptance, Accepted, In Progress, Delivered, Declined, or Cancelled.

### How a booking moves

A step is only allowed from the status that matches it.

- A received booking can be given a new offer, or accepted immediately when the offering does not need an offer.
- A new offer can be countered, declined, or taken to balance payment.
- A counter offer can be accepted or declined.
- After the offer is accepted and any balance is paid, the booking can be accepted.
- Accepted work can move to in progress and then to delivered.
- Decline and cancel stop the booking.

The product refuses a step that does not match the current status, and it says what the status is now.

### Delivery and balance

The creator opens a delivery screen to mark the work delivered. A balance screen shows what is still owed and a checkout for that amount. Checkout is a demo. It does not charge a real card.

## 9. Buying from a creator

### Collection

When the creator has enabled the collection, the profile lists products that are live. A product page shows the photo, the price, a compare-at price when one was set, the description, an offer, and size or colour choices when the creator added them. Checkout is a demo for either a physical item or a digital one.

A product fans cannot buy stays off this page: drafts, products that still need a photo or a price, and paused products.

### Service requests

When the creator has enabled service requests, the profile opens a request page. The fan reads the introduction, picks a category, and chooses a live offering with a price. Categories that are drafts, empty, paused, or still being set up are hidden. Checkout records a booking in the creator’s inbox.

A day the creator has blocked cannot be booked. A day that already has a request stays visible to the creator.

## 10. Family Circle

### Who can open it

Family Circle is for a guardian account, and also for an adult account that has at least one linked child. The navigation item is hidden otherwise.

### Overview

The overview is the guardian’s home. It shows the linked children and the work that is still open, so the guardian can see who needs attention before opening one child.

### Linked accounts

Accounts lists every linked child and opens one child’s page. That page shows the child’s protection and is the way into that child’s messages.

### Protection

Each child has one protection level, or none yet.

- **Strict.** Curated creators, direct messages off, comments hidden, and the guardian is told about safety concerns.
- **Standard.** Direct messages limited to approved contacts, a comment filter that blocks harmful content, and the guardian is told about safety concerns.
- **Relaxed.** Direct messages allowed with ordinary moderation, standard content moderation, and the guardian is told about safety concerns.
- **Not set.** No level has been chosen.

Strict and standard are treated as in good shape. Relaxed, or no level, is the case that still needs a decision. An open safety alert does not change the level by itself. The alert and the control are separate facts.

### Alerts

Alerts are unresolved safety events, such as a direct message that was flagged. The guardian sees which child it concerns and what kind of event it is. The alert remains until it is resolved.

### Requests

Requests is the list of guardian work that is waiting, including approving a child account.

### A child’s messages

From a child, the guardian can open one direct-message thread. It is that child’s conversation, shown for review. It does not appear as a thread in the guardian’s own inbox.

## 11. Seller Tools

### Who can enter

Seller Tools is the creator area on the main app. Someone who is not verified sees the identity and membership path instead of the shop. After identity is confirmed, they review the plan: what it unlocks, the price, the billing period, and the rules. The listed unlocks are Seller Tools for the collection, service requests, and fan subscriptions; a verified badge; and bookings and payouts on this adult account. Checkout is a demo. No card is charged. Completing it opens Seller Tools. Cancelling is described as available from Seller Tools, with access lasting to the end of the period already paid.

### Dashboard

The dashboard greets the creator. If nothing has been listed yet, it offers two starts: a collection, or a service fans can book. Once either exists, it shows collection figures (products, physical and digital split, sold, rating, how many are on offer) and service-request figures (waiting, completed, earnings, live offerings, live categories). A bar chart shows daily service-request views for the current month, with revenue on a day’s detail. Days still ahead in the month are empty.

### Collection

The creator lists products, filters them, creates one, and edits one. A product is physical or digital. Fans see it only when it is live, which requires a name, price, description, and photo. The catalog is the same one Seller Tools Pro edits.

### Service requests

The creator defines categories and priced offerings, then works requests fans have sent. Those requests use the booking statuses in the calendar section.

### Subscriptions, wallet, and settings

Subscriptions is the place for fan memberships. Wallet is labelled My Money. Seller settings include a public-profile screen where the creator personalises what fans see.

## 12. Seller Tools Pro

### How it opens

Seller Tools Pro is a separate app on its own address. The creator starts it from Seller Tools while signed in. The main app creates a one-time code, and Pro exchanges that code for its own session. Opening Pro with no session shows a gate: open it from InrCliq. Signing out of Pro drops that session.

The left navigation is Dashboard, Collection, Calendar, and Service Requests. The brand mark returns to Dashboard. A link in the top bar returns to Seller Tools on the main app.

### Dashboard

Dashboard is the default page. It welcomes the creator by first name.

Six figures, each linking to the screen that owns it:

- **Needs a decision.** Requests still received, waiting to be accepted or declined.
- **In progress.** Accepted work that is not delivered, declined, or cancelled.
- **This week.** Requests booked in the next seven days. The hint is how many days are blocked.
- **Earnings.** Money from accepted requests, in the booking currency.
- **Live products.** Products fans can buy, with how many are in the collection.
- **Live offerings.** Bookable services, with how many categories are live.

Three charts sit under the figures.

- Requests opened on each day of the current month. A blue bar is a day a request was opened. Later days in the month stay pale.
- A ring of where all requests stand: needs a decision, in progress, delivered, and closed. Closed means declined or cancelled.
- Two bars for the collection and the month. The collection splits into live, in progress, and paused. The month splits into booked days, blocked days, and open days. A day that is both booked and blocked counts as booked.

**Do next** is a list of real work, up to six items.

- Decide requests, naming up to two fans.
- Finish accepted work that is not delivered.
- Check bookings in the next seven days before blocking time.
- Finish products that are still drafts or missing setup.
- Finish categories that have no offering or are not ready.
- Write the introduction fans read on the request page, if it is empty.
- Show a hidden collection that already has live products.
- Show a hidden request page that already has live offerings.

If none of that is waiting, the list offers adding a product and opening the calendar. The calendar hint says how many days are already blocked.

### Collection landing

Products can be shown as tiles or as a list, and filtered to all, live, in progress, or paused. Tiles are large: a taller photo, the name, the price, the kind, a small bar chart, and the status. There is no “sample interest” caption on the tile.

Above the tiles, the page shows counts for how many products are listed, how many are live, sample interest over seven days, how many are physical versus digital, how many are on offer, and the average rating. Two sample charts show a ranking of products in demand and a week of collection interest. Those charts are sample numbers so the layout can be seen. They are not live sales. The page says so.

### Storefront

From the collection, Storefront edits the title fans see above the products and can hide the whole collection. Hidden means live products stay off the profile until the creator shows the storefront again.

### Product detail

Opening a product does not open the editor. It opens a detail view.

The top shows the photo, name, kind, price, compare-at price, status, short description, offer, and headline when the headline is different from the name. A three-dot menu contains Edit. All products returns to the collection.

The statistics on this screen are not the collection-landing statistics. They are orders, page views, conversion, revenue, rating, and refunds. Orders use the sold label when that label contains a number. Otherwise the orders figure is a sample, and the view says so. Views, conversion inputs, and refunds are samples for that product. Revenue is the numeric price times orders, or a dash when the price is not a number. Rating and review count use the product’s own rating and reviews when they exist.

Two charts follow: orders across 14 days, and where attention went (viewed, added, ordered, refunded). A facts list shows kind, colours, sizes, where it ships from, returns, and warranty. Empty facts say they are not set.

### Product editing

Edit in the three-dot menu opens the editing screen for that product. Back to product returns to the detail view without requiring a save. Save returns to the detail view. Remove asks for confirmation, deletes the product, and returns to the collection. New product uses the same form and, after save, opens the new product’s detail view.

Fields:

- Name and the button label fans see, such as “Add to bag.”
- Physical or digital. Digital hides sizes, colours, and delivery. Switching back to physical keeps those fields if they were already filled.
- Price, shown as typed, and an optional compare-at price.
- Sold label and rating.
- Short description, photo description, and the main photo. Photos are uploaded as JPG, PNG, WebP, or GIF.
- Visibility: draft (saved, hidden), live (fans can buy), or paused (hidden until it is brought back). Live is refused until name, price, description, and photo are all present.
- Offer badge, offer detail, and discount. If all three are blank, no offer is saved.
- Product-page headline and long description.
- Gallery images, each with alt text, added and removed one at a time.
- For a physical product: sizes with a hint, colours with a swatch, ship-from, standard fee, returns, warranty, and cash on delivery.

### Calendar

Calendar is its own left-navigation item and the page that opens for service requests when no other section is chosen. It is a full-page month, not a small widget.

The creator moves to the previous or next month. Clicking a day blocks it or opens it again. Fans cannot book a blocked day. A booked day shows up to three fan names, and a count if there are more. Today is outlined. A line under the month explains that a click blocks the day and that a name means a request is already booked.

### Requests

Service Requests in the left navigation opens the inbox, not the calendar. Requests are cards. They can be filtered to needs a decision, in progress, finished, and all. Needs a decision means status Received. Finished means declined, cancelled, or delivered. Everything else still open is in progress.

The creator accepts a request or declines it. A decline includes a short reason, and that reason stays on the card. The Requests tab shows how many are waiting. Opening the full brief uses the booking on the main app.

### Offerings

Offerings are what fans can book, grouped into categories. A category is live, paused, a draft, missing an offering, or still needing setup. The creator adds a category and edits one category’s offerings and prices. Leaving a category, or removing one, returns to offerings. It does not drop the creator on the calendar.

### Request page

This is the introduction fans read before they pick a category. The creator edits the introduction (each line becomes its own paragraph), how fast they reply, and a guarantee. A switch shows or hides service requests on the profile. The screen tells the creator to turn the page on only after a category has a photo and at least one live offering. Preview opens the public page when a preview link exists.

## 13. Creator Studio

Creator Studio is a separate app for longer work. It opens from the main navigation in a signed-in session. With no session, it shows a gate. The person can sign out of the studio.

- **Library.** Projects filtered by all, draft, scheduled, published, or hidden, as tiles or as a list. A project that is due can be released into the library.
- **A project.** Open one, edit one, or start a new one.
- **Collections.** Shows grouped as collections. A show can be opened, edited, or created.

## 14. Admin

Admin is an operator console with its own unlock step. It is not a member session.

What is built is account administration.

- **Dashboard.** Onboarding, guardian approval, and account work.
- **Onboarding queue.** Accounts that have not finished setup.
- **Directory.** Every registered account, and a page for one account where the operator can act on it.
- **Guardians.** Parent and guardian accounts.
- **Consent register.** Parent approval requests.
- **Audit log.** Operator actions on accounts, so a later review can see what was done.

The console also names Feed, Payments, Creators, Audio, Shop, Requests, Messaging, Safety, Subscriptions, Notifications, Analytics, and Support. Each has a title and a one-line summary. Those pages are not finished workflows in this prototype.

## 15. Rules that cut across the product

- **Age and role.** Minors, adults, and guardians are different account types. Seller setup is an adult path. Family Circle is a guardian path.
- **Hidden until ready.** Fans do not see draft, paused, or unfinished products, categories, or offerings. A whole collection or request page can be hidden even when items inside it are live.
- **One step at a time.** A booking action is rejected when the booking is not in the status that action expects.
- **Two copies of a message.** Edit and delete-for-everyone change both copies only when a second copy exists.
- **Safety is separate from settings.** A guardian alert does not rewrite the child’s protection level. A blocked selling day does not delete a request already on that day.
- **Demo money.** Membership, shop checkout, and booking balance do not charge a real card.
- **Sample numbers.** Seller Tools Pro collection demand, weekly interest, and most product-detail statistics are samples. Orders on the product detail use the sold label when it contains a number. The dashboard figures for requests, products, offerings, and earnings are taken from the creator’s real catalog and bookings.

## 16. Not in this prototype

- Explore and Purchases.
- Settings screens other than the password change. The list of privacy, notifications, appearance, and payment rows is visible only.
- Finished admin workflows outside users, the queue, the directory, guardians, consent, and the audit log.
- Live per-product sales analytics. The collection and product-detail charts that are marked as samples are not a sales report.
- Real payment capture.
