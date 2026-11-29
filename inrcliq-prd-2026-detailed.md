# InrCliq product requirements — 2026 prototype (detailed)

This is the longer version of `inrcliq-prd-2026.md`. It covers the same prototype, with a short description of how each piece behaves. It describes what is built, not a future backlog.

InrCliq is a social product for fans and creators. People post, message, and follow. Creators sell products and bookable services. Guardians look after linked children. Operators review accounts. Two extra apps sit beside the main one: Seller Tools Pro for day-to-day selling, and Creator Studio for longer projects. Both open only from a signed-in session on the main app.

## 1. Accounts and joining

A person needs an account before the feed, messages, or shop. Setup is a sequence of screens, and some accounts cannot finish until a parent agrees.

- **Sign up and email check.** A new person creates an account and must confirm the email address before the account is fully usable. The verify-email screen completes that step.
- **Onboarding.** After sign-up the person sets a password, chooses a public handle, and picks interests. If the account still needs a parent, they land on a waiting screen. When approval is done, they see an approved screen and can enter the product.
- **Parent onboarding.** A guardian can start the path for a child and approve a child account. Approval is also available from the guardian approval screen.
- **Sign in and recovery.** Returning people sign in on the main app. Forgotten login starts a recovery flow. Changing the password asks for a one-time code so the change is confirmed by the account owner. A notice in the product points the person to that code when one is waiting.
- **Adult identity.** An adult account can complete an identity check. Seller Tools stays closed until that check and the verified membership are done. The check belongs to this account only.

## 2. Home and posts

The home feed is the signed-in home. It is a stream of posts, and the same post can also be opened on its own.

- **Home feed.** The feed shows posts for the signed-in person. Each post has an author, text, and any media. The left navigation is the way around the product: Home, Messages, media shelves, Saved, Calendar, Seller Tools, Creator Studio, and Family Circle when the person is a guardian.
- **Create a post.** From the feed, a person opens a composer and publishes a post. A post can include text, media, a feeling, and a place. The post then appears in the feed and on the author’s profile.
- **Tag people.** A post can tag up to eight people. The header names the first person as a link to their profile. If more than two are tagged, the rest are written as “N others.” That phrase is a control: hover or keyboard focus opens a list of the remaining people, each with a name, handle, and profile link. The list stays inside the post card.
- **A single post.** Opening a post goes to its own page. A share page exists for that post so it can be passed on. Comments and reactions follow the post on the feed card.
- **Light and dark.** A theme switch on the feed changes the product between light and dark. The choice applies across the feed screens that use the feed theme.

## 3. Media shelves

Posts are also grouped by the kind of media, so a person can browse one type without scrolling the mixed home feed.

- **Snaps.** Snaps has its own shelf for short visual posts.
- **Photos.** Photos has its own shelf for photo posts.
- **Videos.** Videos lists video posts. A person can open one video, including a video that was attached to a post.
- **Audio.** Audio has its own shelf for audio posts.
- **Saved.** Saved is a personal list of posts the person chose to keep. It is not a public profile tab.

Explore and Purchases appear in the left navigation but do not open a screen in this prototype.

## 4. Profiles

A profile is the public face of an account. Creators use the same profile to sell.

- **Profile page.** Opening a person shows their name, handle, and posts. From here a fan can also reach that creator’s collection and service-request page when those are turned on.
- **Share a profile.** A profile has a share page so the link can be copied or sent on.
- **Directories.** A profile can open a related list, such as people connected to that account.
- **Edit your profile.** The signed-in person edits their own account from “me”: name, handle, and email each have their own edit screen. Settings sits with the account menu, before logout.

## 5. Messages

Messages are one-to-one chats. Each person keeps their own copy of the thread. A new message is stored for the sender and mirrored to the other person, and the two copies share an identity so a later edit or delete can find both.

- **Inbox.** The inbox lists conversations. Opening one shows the thread, the other person’s name, and the composer. Threads with a message still waiting are separate from normal chats.
- **Send a message.** Sending adds the text to the sender’s thread and, when delivery is allowed, to the other person’s thread. Direct messages are checked for safety. A warning can block send until the person chooses to send anyway. A clean message is delivered. A message held for review cannot be edited while that hold is still pending. Structured messages — an attachment, a shared post, a booking card, or a booking note — are not edited from the text menu.
- **Message requests.** A first message from someone who is not yet accepted stays as a request. It does not get a paired copy on the other side until it is accepted. Declined or undelivered messages stay on the sender’s side only.
- **Edit one message.** On a text bubble, hover opens a menu with Edit and Delete. Edit puts that text back in the composer and marks the thread as editing. Save runs the same safety check as a new message. If it is clean, both copies update and the mask is cleared. If the person sends anyway after a warning, the message stays masked for the other person. The bubble shows that it was edited. A message that never had a peer copy is updated only locally.
- **Delete one message.** Delete opens a dialog with two actions. “Delete for you” removes only this account’s copy. “Delete for everyone” also removes the other person’s copy when one exists, and both thread previews refresh. Cancel leaves the message in place.
- **Report or leave a chat.** From the thread, a person can report the other person. Clearing or deleting the chat removes it from this inbox only. That does not by itself delete the other person’s copy, except when a single message is deleted for everyone.

## 6. Calendar and bookings

The calendar in the main app is the fan and creator view of service-request bookings, not the seller’s blocked-day calendar. That second calendar lives in Seller Tools Pro.

- **Booking list.** Bookings are listed with a reference, status, who asked, the price, and the requested date. Status moves through received, a new offer, a counter offer, offer accepted, accepted, in progress, and delivered. A request can also be declined or cancelled.
- **Offers.** A received request can be answered with a new offer. A counter offer can be accepted or declined. Only the status that matches the step can move forward. Paying the remaining balance is available when the booking is at the offer stage that requires it.
- **Deliver work.** After a booking is accepted, the creator can open the delivery step and mark the work delivered.
- **Balance.** A booking can show the amount still to pay and a checkout for that balance. Checkout in this prototype does not charge a real card.

## 7. Buying from a creator

Fans buy from the creator’s profile. Nothing is shown for sale until the creator has published it and turned the page on.

- **Collection.** If the creator’s collection is enabled, the profile lists live products. A product page shows the photo, price, description, offer, and options such as size or colour when those were set. Checkout is a demo flow for a physical or digital item.
- **Service requests.** If service requests are enabled, the profile links to the request page. The fan reads the introduction, picks a category, and chooses a live offering. Draft, empty, or paused categories stay hidden. Checkout records the request for the creator’s inbox.
- **What the fan is allowed to book.** A blocked day on the creator’s calendar cannot be booked. A day that already has a request stays marked for the creator.

## 8. Family Circle

Family Circle is available when the account is a guardian, or when the account is linked to a child as a guardian. It is not shown for a normal adult with no children.

- **Overview.** The overview is the guardian’s home. It summarises linked children and points at alerts and requests that are still open. The guardian uses it to see who needs attention before opening one child.
- **Linked accounts.** Accounts lists every linked child and opens one child’s page. That page is the place to see that child’s standing and to go deeper into their messages when allowed.
- **Controls.** Each child has a protection level. Strict and standard are treated as healthy settings. Relaxed, or no level set, is the case that still needs a decision. A safety alert does not by itself change the protection level.
- **Safety alerts.** Alerts are unresolved safety events, such as a direct message that was flagged. The guardian sees who the alert is about and the kind of event. An open alert stays until it is resolved.
- **Requests.** Requests collects guardian work that is waiting, including approval of a child account.
- **A child’s messages.** From a child, the guardian can open one direct-message thread. The thread is the child’s conversation, shown so the guardian can review it. This is separate from the guardian’s own inbox.

## 9. Seller Tools

Seller Tools is the creator area on the main app. It is locked until the person is a verified member. Someone who is not verified sees the path to identity check and membership instead of the shop.

- **Dashboard.** The dashboard greets the creator and shows whether a collection or service requests have been started. Once they have, it shows product counts, items sold, rating, requests waiting, completed requests, earnings, and live offerings. A bar chart shows daily service-request views for the current month. Empty areas offer a start action: start a collection, or set up a service.
- **Collection.** The creator manages products here: list, filter, create, and edit. A product is physical or digital. Fans only see it when it is live, which requires a name, price, description, and photo. Paused products stay hidden. The same catalog is what Seller Tools Pro edits.
- **Service requests.** The creator defines categories and offerings, then works the requests fans have sent. An offering needs a price and a finished setup before it is bookable. Incoming requests use the same booking statuses as the calendar.
- **Subscriptions.** A section for fan memberships sold by the creator.
- **Wallet.** A section for the creator’s money, labelled My Money.
- **Seller settings.** Seller settings cover the selling account. Public profile is where the creator personalises what fans see on the selling profile.
- **Verified membership.** After identity is confirmed, the creator reviews the plan: what it unlocks, the price, the billing period, and the rules. Checkout is a demo. No card is charged. Completing it marks the account verified and opens Seller Tools. The membership is for this account only and is not transferable. Cancelling is described as available from Seller Tools, with access lasting until the end of the paid period.

## 10. Seller Tools Pro

Seller Tools Pro is a second app for the same seller catalog. The creator opens it from Seller Tools while signed in. The main app issues a one-time code and the Pro app signs the creator in. Visiting Pro directly, with no session, shows a gate that tells them to open it from InrCliq.

The left navigation is Dashboard, Collection, Calendar, and Service Requests. Dashboard is the default.

- **Dashboard.** The first screen welcomes the creator by name and shows six figures: requests that need a decision, requests in progress, bookings in the next seven days, earnings from accepted requests, live products, and live offerings. Each figure links to the screen that owns it. Charts show requests opened each day this month, how requests split between waiting, in progress, delivered, and closed, how the collection splits between live, in progress, and paused, and how the month splits between booked, blocked, and open days. A “Do next” list is built from real work: decide requests, finish accepted work, check this week’s calendar, finish products or categories, write the request-page introduction, or turn a hidden collection or request page back on. If nothing is waiting, it offers adding a product and opening the calendar.
- **Collection.** The collection landing lists products as large tiles or as a list, with filters for all, live, in progress, and paused. Above the tiles, sample charts show which products rank as in demand and a week of sample interest, plus counts for listed products, sample interest, physical versus digital, offers, and average rating. The sample charts are layout only. They are not live sales. Each tile shows the photo, name, price, kind, a small bar chart, and status. The “sample interest” caption is not shown on the tile.
- **Storefront.** From the collection, the creator edits the storefront title fans see and can hide the whole collection until it is ready.
- **Product detail.** Opening a tile shows a full product view: photo, price, compare-at price, kind, status, short description, and offer. Statistics on this screen are different from the collection landing: orders, page views, conversion, revenue, rating, and refunds, plus a 14-day orders chart and a split of views, adds, orders, and refunds. Orders use the product’s sold label when one is set. The other figures are samples for that product. A facts list shows colours, sizes, where it ships from, returns, and warranty.
- **Product actions.** A three-dot menu on the detail view contains Edit. Edit opens the editing screen for that product only. Saving, or Back to product, returns to the detail view. Remove deletes the product after a confirmation and returns to the collection.
- **Product editing.** The editor includes the fields fans can see. Name, button label, physical or digital, price, compare-at price, sold label, rating, short description, photo description, and photo. Visibility is draft, live, or paused. Live still requires a name, price, description, and photo. Offer fields are badge, detail, and discount. The product page has a headline, a long description, and a gallery of extra photos. Physical products also have sizes with hints, colours with swatches, ship-from, standard fee, returns, warranty, and cash on delivery. Digital products do not show size, colour, or delivery fields.
- **New product.** Creating a product uses the same editor. After it is saved, the creator lands on that product’s detail view.
- **Calendar.** Calendar is its own item in the left navigation and the default service-request tab. It is a full-page month. The creator moves between months and clicks a day to block or unblock it. Fans cannot book a blocked day. A booked day shows the fan’s name on the cell. Today is outlined. A note under the month explains the click behaviour.
- **Requests.** Service Requests in the left navigation opens the inbox. Requests are cards that can be filtered to those that need a decision, those in progress, finished ones, and all. The creator accepts a request or declines it with a short reason written on the card. A count of requests waiting shows on the Requests tab.
- **Offerings.** Offerings group bookable services into categories. A category can be live, paused, still a draft, missing an offering, or needing setup. The creator adds a category and edits one category’s offerings and prices. Links back from category editing return to offerings, not to the calendar.
- **Request page setup.** The page section edits what fans read first: an introduction, how fast the creator replies, and a guarantee. A switch shows or hides service requests on the profile. The note on that screen is to turn the page on only after a category has a photo and at least one live offering.

## 11. Creator Studio

Creator Studio is a separate app for longer creative work, opened from the main navigation while signed in. Without a session it shows a gate. The navigation is Library, Collections, and New project.

- **Library.** The library lists the person’s projects and filters them by draft, scheduled, published, or hidden. The same list can be shown as tiles or as a list.
- **A project.** A project can be opened and edited. New project starts a blank one. A project can be released when it is due.
- **Collections.** Collections are shows. The creator can open a show, edit it, or create a new show.

## 12. Admin

Admin is an operator console, opened with its own unlock step. The part that is built is account administration. The portal also names Feed, Payments, Creators, Audio, Shop, Requests, Messaging, Safety, Subscriptions, Notifications, Analytics, and Support. Those sections are present as labelled pages with a short summary. They are not finished workflows in this prototype.

- **Unlock.** An operator enters the console through an unlock screen. The console is separate from a normal member session.
- **Dashboard.** The users dashboard is the home for onboarding, guardian approval, and account administration.
- **Onboarding queue.** Lists accounts that are still moving through setup, so an operator can see who has not finished.
- **Directory.** Lists registered accounts and opens one account’s detail, where operator actions on that account are available.
- **Guardians.** Lists parent and guardian accounts.
- **Consent register.** Lists parent approval requests tied to child accounts.
- **Audit log.** Records operator actions taken on accounts, so a later review can see who changed what.

## Out of scope for this prototype

These items are visible in navigation or named in the admin portal, but they are not completed features.

- Explore and Purchases in the main left navigation.
- Admin sections other than users, the onboarding queue, the directory, guardians, consent, and the audit log.
- Live sales analytics on Seller Tools Pro collection tiles and product detail. Those charts are sample figures.
- Real card charges. Membership, shop, and booking checkout are demo flows.
