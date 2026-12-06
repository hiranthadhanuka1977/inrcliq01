# Seller Tools — User Story Baseline

| Document | `us-seller-tools.md` |
| --- | --- |
| Audience | Business Analyst — starting point to expand the requirement |
| Module | Seller Tools: unlock, dashboard, collection, special-request setup, and seller settings |
| Based on | The product as implemented in December 2026 |
| Updated | 6 December 2026 |
| Actors | Seller, Fan, Platform |
| Primary surfaces | `/seller`, Collection, Service requests, Settings, Verified membership |
| Related specs | `us-service-requests.md` (how a fan books, and how a booking moves from request to delivery) |

---

## 1. How to use this document

This is a **baseline of what Seller Tools already covers**, written as user stories. It is not a full future specification.

Each story says what a seller can do today and the acceptance criteria that match the current behaviour. The last section lists behaviour that is **shown in the interface but is not a finished product rule yet**. Those items are the natural places to expand.

Seller Tools is the signed-in place where a verified creator runs a storefront and special requests. It is not the fan’s public profile, and it is not the fan’s booking checkout. When a story says a product or an offering is public, the fan still sees it only on that creator’s profile, and only when the matching storefront switch is on.

Booking status names, payment of a booking fee, and the fan’s accept-offer steps stay in `us-service-requests.md`. This document covers the seller’s screens for those same bookings.

---

## 2. Actors

| Actor | Who they are |
| --- | --- |
| **Seller** | A signed-in member who has finished onboarding. The full tools open only when their profile or linked creator record is verified. |
| **Unverified member** | A signed-in member who is not verified. They can open Seller Tools, but they see how to unlock it instead of the dashboard. |
| **Fan** | Someone looking at the seller’s public profile. They can buy a Ready product when the collection is live, and book a Ready offering when special requests are live. |
| **Platform** | Stores the catalog, decides what is public, and records bookings. It does not yet take a real card payment for Verified membership, and it does not yet measure storefront traffic. |

A person who is not signed in cannot use Seller Tools. They are sent home to sign in. A member who has not finished onboarding is sent back to finish it before these screens open.

---

## 3. Where the seller comes in

| Way in | What happens |
| --- | --- |
| **Seller Tools** in the left navigation | Opens `/seller`. A verified seller sees the dashboard. Anyone else sees the unlock screen. |
| Dashboard cards | **Start a collection** or **Set up a service** when that area is still empty. After the first product or category, the card becomes a summary. |
| Seller navigation | Dashboard, Collection, Subscriptions, My Money (Wallet), and Settings. **Service requests** is added for a verified seller, because a blank special-request catalog is created for them. |
| Settings | Shortcuts into the public banner, the short bio, collection setup, service requests, and the member’s own account page. |

On a narrow screen the seller navigation uses shorter names (Home, Requests, Subs, Wallet). The same destinations stay available.

---

## 4. Unlocking Seller Tools

### US-SEL-01 — Open Seller Tools

**As a** signed-in member  
**I want to** open Seller Tools from the main navigation  
**So that** I can reach my store without leaving InrCliq.

**Acceptance criteria**

- Seller Tools is in the left navigation and opens `/seller`.
- A person who is not signed in is sent to `/`.
- A member who has not finished onboarding is sent to finish it.
- A verified seller sees the seller header, the seller navigation, and the dashboard.
- A member who is not verified does not see the seller navigation. They see the unlock screen (US-SEL-02).

### US-SEL-02 — See how to unlock Seller Tools

**As an** unverified member  
**I want** to see what verification gives me and how to get it  
**So that** I know Seller Tools is not open yet.

**Acceptance criteria**

- The screen is titled “Unlock Seller Tools” and welcomes the member by first name.
- It explains that Seller Tools is for verified creators who can sell more widely, publish exclusives, and take custom bookings.
- Path 1 shows progress toward 50,000 followers and a link back to the feed. The count is the member’s inbound followers.
- Path 2 offers Verified membership at $12.99 a month and a **Subscribe** action.
- Four benefits are listed: merchandise, custom service requests, fan subscriptions, and exclusive content.
- Reaching 50,000 followers on this screen does not by itself turn verification on. See the last section.

### US-SEL-03 — Confirm I am an adult before I subscribe

**As an** unverified member who has not confirmed my age  
**I want** to complete the usual ID and selfie check before membership  
**So that** only an adult can pay to unlock Seller Tools.

**Acceptance criteria**

- **Subscribe** opens age verification when identity is not already submitted or accepted.
- The check is the same ID and selfie flow used elsewhere to confirm an adult.
- A rejected identity cannot continue until it is accepted.
- After a successful check, the member continues to the membership plan.
- A member who is already confirmed skips this step and opens the plan directly.
- A member who is already verified never stays on the membership screens. Those pages send them to the dashboard.

### US-SEL-04 — Subscribe to Verified membership

**As an** adult who is not yet verified  
**I want** to review the plan and subscribe  
**So that** Seller Tools opens without waiting for 50,000 followers.

**Acceptance criteria**

- The plan screen shows the $12.99 monthly Verified membership and continues to checkout.
- Checkout asks the member to accept the membership terms.
- The member can use the saved demonstration card, or type a new card number, expiry, and security code, plus a country.
- Pay is refused until the terms are accepted, and until a new card has a long enough number, a four-digit expiry, and a security code.
- A successful pay marks the member verified and returns them to Seller Tools.
- The card is not charged by a payment provider. See the last section.

---

## 5. Dashboard

### US-SEL-05 — Start from an empty dashboard

**As a** verified seller with nothing listed  
**I want** the dashboard to tell me where to begin  
**So that** I am not shown charts before I have a catalog.

**Acceptance criteria**

- The title is “Start selling” while there are no collection products and no special-request categories or bookings.
- The welcome uses the seller’s first name and says sales will show up after a collection or a service is set up.
- A collection card offers **Start a collection**.
- When the seller has special requests, a second card offers **Set up a service**.
- The views charts are hidden until at least one of those areas has been started.

### US-SEL-06 — See how the catalog is doing

**As a** verified seller who has started selling  
**I want** a short summary of the collection and of service requests  
**So that** I can see what needs attention without opening each area.

**Acceptance criteria**

- The title becomes “Seller dashboard” once a product exists, or a special-request category or booking exists.
- The collection card shows how many products there are, how many are physical and how many are digital, a sold total, and an average rating.
- The sold total comes from the sold labels on the products. It is not a count of paid orders.
- The service-request card is shown only when the seller has a special-request catalog.
- That card shows how many bookings are awaiting a response, how many are completed, earnings from completed bookings, how many categories are live, and how many offerings are live.
- Each card still links into Collection or Service requests.

### US-SEL-07 — See a views chart

**As a** verified seller who has started a collection or service requests  
**I want** a daily views chart on the dashboard  
**So that** I can see a month of activity at a glance.

**Acceptance criteria**

- A collection with at least one product shows a views chart for the current month, only through today. Later days in the month have no bar.
- Service requests show the same kind of chart when that area has been started. A bar can also show revenue when that day has completed-booking revenue.
- Pointing at a bar shows the day and the view count.
- These bars are a repeatable sample for that seller. They are not measured visits. See the last section.

---

## 6. Collection

### US-SEL-08 — Open my collection

**As a** verified seller  
**I want** one place for my storefront  
**So that** I can see whether it is public and how many products are ready.

**Acceptance criteria**

- Collection is in the seller navigation and opens `/seller/collection`.
- An unverified member cannot manage the collection.
- The summary shows Storefront as Live or Hidden, the number of products, how many are Ready, and how many are Inactive.
- Two tabs split the work: **Products** and **Setup**.
- The first time the catalog is empty, an introduction replaces those tabs until the seller dismisses it. The introduction includes a video tile that says the video is coming soon.

### US-SEL-09 — Name the storefront and show or hide it

**As a** verified seller  
**I want** to set the collection title and whether fans can see it  
**So that** the public store matches what I intend to sell.

**Acceptance criteria**

- Setup asks for a storefront title and a subtitle, and can be saved.
- **Show Collection on profile** turns the public storefront on or off immediately.
- While the switch is off, fans do not get the live collection, even if individual products are Ready.
- Settings includes a Collection setup shortcut that opens this tab.

### US-SEL-10 — Find a product

**As a** verified seller  
**I want** to search and filter the product list  
**So that** I can find one item in a long catalog.

**Acceptance criteria**

- A search box under Products matches the name, description, price, kind, offer badge, and readiness label.
- No match says to try a different name, price, or status.
- **Active only** hides Inactive and Draft products. Ready, Needs setup, and Archived products stay in the list.
- With Active only on and nothing left, the empty text tells the seller to turn it off to see drafts and deactivated products.
- Turning Active only off shows the full list again, still narrowed by any search text.

### US-SEL-11 — See whether a product can be bought

**As a** verified seller  
**I want** each product to show a readiness label  
**So that** I know what fans can actually buy.

**Acceptance criteria**

- Readiness is decided in this order: Archived, then Inactive, then Needs setup, then Draft, then Ready.
- Needs setup means the name, price, description, or image is missing.
- Draft means those fields are present and the product is not published.
- Ready means it is not archived, it is active, it is published, and the core fields are present.
- Only a Ready product appears on the public collection, and only while the collection itself is live.
- The list tells the seller to use the product menu. There is no separate Manage button on the row.

### US-SEL-12 — Add a product

**As a** verified seller  
**I want** to add a product on its own page  
**So that** I can fill in the listing without a popup over the list.

**Acceptance criteria**

- **Add product** opens `/seller/collection/products/new`.
- The seller can leave without saving and return to the product list.
- A new product is not public until it is Ready and the collection is live.

### US-SEL-13 — View a product and update it separately

**As a** verified seller  
**I want** a product’s public view and its edit form on separate tabs  
**So that** I can check what fans see before I change it.

**Acceptance criteria**

- Opening a product from the menu goes to `/seller/collection/products/{id}`.
- **View** shows the image, price, compare price, discount, badge, headline, kind, and the longer description.
- **Update** is the edit form and a save action.
- If the product is not Ready, View says fans cannot see it until it is Ready and the collection is live.
- The product menu can archive the product. An archived product is hidden from the store. Publishing is unavailable until it is unarchived.

### US-SEL-14 — Deactivate or activate a product

**As a** verified seller  
**I want** to take a product off sale without deleting it  
**So that** I can bring it back later.

**Acceptance criteria**

- Deactivate asks for confirmation. The product becomes Inactive and is hidden from the public collection.
- Activate asks for confirmation. The product is active again, and it is public only when it is also Ready and the collection is live.
- Inactive products are counted in the summary and are hidden by Active only.

---

## 7. Service requests

Fans booking a creator, paying a deposit, and answering a new offer are specified in `us-service-requests.md`. The stories here are the seller’s catalog and the seller’s inbox.

### US-SEL-15 — Open service requests

**As a** verified seller  
**I want** one place for special requests  
**So that** I can set up what fans book and answer what they have already booked.

**Acceptance criteria**

- Service requests appears in the seller navigation for a verified seller.
- An unverified member, or a seller with no catalog, cannot open the management pages.
- The summary shows whether the special-request storefront is Live or Hidden, how many offerings exist, how many bookings are awaiting a response, and the “starting from” price.
- Four tabs split the work: **Calendar**, **Offerings**, **Inbox**, and **Setup**.
- The first time there are no categories, an introduction is shown until the seller dismisses it. Its video tile says the video is coming soon.

### US-SEL-16 — Show or hide special requests on my profile

**As a** verified seller  
**I want** to turn the public special-request page on or off  
**So that** fans only see it when I am ready to be booked.

**Acceptance criteria**

- Setup includes **Show Special Requests on profile**.
- Turning it on shows the booking entry fans use. Turning it off hides that entry.
- The switch saves immediately.
- Offerings that are not Ready stay hidden even when the page is on.

### US-SEL-17 — Manage a category

**As a** verified seller  
**I want** a category page split between the category itself and its offerings  
**So that** I am not editing the title and the offering list in one long form.

**Acceptance criteria**

- Each category opens on its own page, with **Category** and **Offerings** tabs. A link can open the Offerings tab directly.
- Category covers the title, intent, icon, short blurb, background image, whether it is marked popular, and instant booking.
- Each of those fields has a short help tip.
- Instant booking means a paid request can be approved immediately. Other requests stay pending until the seller responds.
- A category cannot gain an offering until it has a background image. **Add offering** stays unavailable, and the new-offering page explains why.
- The seller can deactivate a category. An inactive category is not a public booking choice. Activate brings it back.

### US-SEL-18 — Add an offering on its own page

**As a** verified seller  
**I want** to add an offering on a new screen  
**So that** I can set it up without a popup, and without a second popup asking me to publish.

**Acceptance criteria**

- **Add offering** opens `/seller/service-requests/categories/{category}/offerings/new`.
- The seller names the offering, adds the required preview image, sets the price range, and writes the short description and the longer details.
- **Publish and make live** is on this page. Leaving it off saves a draft.
- Save returns to the category’s Offerings tab.
- Cancel or the back link returns to that same tab without adding the offering.
- A new offering is not bookable until it is published, has a preview image, the category has its image, the category is active, and special requests are shown on the profile.

### US-SEL-19 — Edit an offering and its delivery formats

**As a** verified seller  
**I want** to edit one offering on its own page  
**So that** the formats fans can personalize are clear.

**Acceptance criteria**

- Edit opens `/seller/service-requests/categories/{category}/offerings/{offering}`.
- The same fields as add are available, including publish.
- Delivery formats are Text, Audio, and Video. Each can be turned on or off.
- When a format is on, the seller chooses what fans can personalize: length, tone, framing, and captions. Each choice explains what the fan is picking.
- When length is on, the seller names each length and sets an add-on price. The add-on is charged on top of the minimum price.
- Save returns to the Offerings tab. Back and Cancel do the same without saving.

### US-SEL-20 — Block days on the booking calendar

**As a** verified seller  
**I want** a calendar of bookings and days I am unavailable  
**So that** I can see the month and close days I cannot deliver.

**Acceptance criteria**

- The Calendar tab lists the seller’s bookings and the days marked unavailable.
- The seller can mark or clear an unavailable day.
- Fans cannot book a special request on a day the seller has closed.

### US-SEL-21 — Answer a request from the inbox

**As a** verified seller  
**I want** the waiting bookings in an inbox  
**So that** I can accept, decline, or send a new offer from Seller Tools.

**Acceptance criteria**

- Inbox shows bookings that are waiting for the seller. The tab count matches that number.
- Opening a booking shows its details.
- Accept, decline with a reason, send a new offer, and mark completed follow the same status rules as `us-service-requests.md`.
- A creator cannot book a special request with themselves. That block is on the fan’s booking path, not a second control in this inbox.

---

## 8. Settings

### US-SEL-22 — Open seller settings

**As a** verified seller  
**I want** a settings list for how I appear as a seller  
**So that** I can jump to the public profile, the collection, and special requests.

**Acceptance criteria**

- Settings welcomes the seller by first name.
- The list links to the public banner, the short bio, collection setup, and the member’s account page.
- Service request tools appear in the list only when the seller has a special-request catalog.
- Subscriptions and My Money stay in the seller navigation, but they are not finished settings. See the last section.

### US-SEL-23 — Change the public profile banner

**As a** verified seller  
**I want** to change the banner fans see at the top of my profile  
**So that** the public page matches my current look.

**Acceptance criteria**

- Personalise public profile opens from Settings.
- The seller can choose an image, crop it, and save it as the cover.
- The seller can remove the cover after confirming.
- A link opens the public profile so the seller can check the result.
- The page does not add a separate back button above the settings eyebrow.

### US-SEL-24 — Change my short bio

**As a** verified seller  
**I want** to edit the short description under my name  
**So that** fans read a current bio on my public profile.

**Acceptance criteria**

- Short bio opens from Settings.
- The text is limited to 280 characters, and the remaining count is shown.
- Save stores the trimmed bio. A failure shows an error and leaves the previous bio in place.
- A link opens the public profile.

---

## 9. Shown in the product, not a finished rule yet

Use this list when expanding the requirement. These items appear in Seller Tools, but they are not the full behaviour a later story might assume.

| What the seller sees | What is actually true |
| --- | --- |
| Path 1, “Reach 50,000 followers” | The screen counts inbound followers and draws a progress bar. Hitting the number does not verify the account. Verification today is the membership path, or a verified flag already stored on the profile or creator. |
| Verified membership checkout | Pay marks the member verified. The card form is a demonstration, including a saved Visa ending 4242. No bank or card network is charged. |
| Collection and service-request **Views** charts | The bars are a stable sample for that seller and month, with a weekend bump. Service-request bars also add a bump from bookings that day and can show completed-booking revenue. They are not storefront analytics. |
| Collection **Sold** and **Rating** | Sold is the sum of the sold labels typed on products. Rating is the average stored on those products. Neither is calculated from orders or fan reviews in Seller Tools. |
| “Video coming soon” on the collection and service-request introductions | The tile is a placeholder. There is no video. |
| **Subscriptions** | The page explains that plans are not available yet. The seller cannot create a price, a benefit, or a member list here. |
| **My Money (Wallet)** | The page explains that the wallet is not available yet. There is no balance, payout, or bank withdrawal. |
| Category “views” inside special requests | Some category figures are estimated from the category id. They are not a traffic report. |
| Help tips on category and offering fields | The tips explain the field. They do not change what is saved. |

Also out of this baseline, and useful for a later expansion:

- A real follower threshold that verifies the creator when the count is reached.
- A real membership charge, renewal, cancellation, and failed payment.
- Measured views, orders, and reviews on the dashboard.
- Wallet balance, fees, and withdrawals.
- Fan subscription plans and members-only posts.
- The intro videos for Collection and Service requests.
- Shipping, tax, and inventory counts on collection products. The listing can describe a physical or digital item, but Seller Tools does not fulfill an order.

---

## 10. Suggested expansion order

1. Decide whether 50,000 followers should verify the creator, or whether the progress path should say it is not automatic.
2. Replace the membership demonstration card with a real charge, and define what happens when the payment fails or the month ends.
3. Replace the sample views charts with measured visits, and say whose visit counts.
4. Decide whether Sold and Rating on the dashboard should come from orders and fan reviews.
5. Specify the wallet and subscription pages before treating those navigation items as delivered features.
6. Keep the fan booking lifecycle in `us-service-requests.md` unless a Seller Tools story explicitly changes accept, decline, offer, or delivery.
