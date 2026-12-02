# Public profile — user stories

**Product:** InrCliq  
**Area:** Public profile (/feed/profile/{slug} and the screens opened from it)  
**Status:** As built  
**Audience:** Product, design, and engineering  
**Date:** 1 December 2026

This document describes the public profile landing: what a visitor or signed-in member can see and do today on someone else’s page, and what a profile owner sees when they open that same public URL. Stories that are visible but incomplete are called out so they are not treated as finished features.

The private account hub at /feed/me is covered separately in account-profile-user-stories.

## 1. Purpose

The public profile is the page other people open to learn who a member is and what they publish.

From here a visitor or signed-in member can:

- Open a profile by slug and see public identity (photo, cover when present, name, handle, bio, verified mark).
- Read follower, following, subscriber (when offered), and post counts, and open the matching directories.
- Follow or unfollow, subscribe and set notify preference, message the person, or share the profile into messages.
- Browse popular posts and the profile feed, or see a clear empty state.
- Preview Collection and open Special Requests when those surfaces are available.

A profile owner opening their own public URL can also update their photo, and when verified update the banner, share the page, and create a first post from an empty profile.

## 2. Actors

| Actor | Who they are | What changes for them |
| --- | --- | --- |
| Visitor | Anyone opening `/feed/profile/{slug}` while signed in to the feed shell (session required by middleware) | Sees identity, counts, feed, collection, and requests. Can share when signed in. Follow, subscribe, and message appear only when the profile is not their own. |
| Signed-in member | Session user viewing someone else’s profile | Follow / unfollow, subscribe and notify, message, share. |
| Profile owner (not verified) | `is_own` and creator is not verified | Sees the public page without Follow / Subscribe / Message. Can edit avatar and share. No empty-banner upload slot on this page. |
| Verified creator (owner) | `is_own` and verified | Same as owner, plus verified badge, banner add/update entry, share, and first-post prompt when the feed is empty. |
| Missing profile | Slug does not resolve | Sees the unavailable profile state instead of a broken page. |

Guest traffic without a session is sent away from `/feed/*` by middleware. This area assumes the feed shell session gate.

## 3. Map

| Screen | Path | Story |
| --- | --- | --- |
| Public profile landing | `/feed/profile/{slug}` | PP-01 to PP-15 |
| Share profile | `/feed/profile/{slug}/share` | PP-07 |
| Followers directory | `/feed/profile/{slug}/followers` | PP-03 |
| Following directory | `/feed/profile/{slug}/following` | PP-03 |
| Subscribers directory | `/feed/profile/{slug}/subscribers` | PP-03 |
| Collection | `/feed/profile/{slug}/collection` (+ product, checkout) | PP-10 |
| Special Requests | `/feed/profile/{slug}/requests` (+ choose, checkout) | PP-11 |
| Unavailable profile | same landing when slug missing | PP-16 |

## 4. Business rules that apply across stories

1. The public profile is keyed by `{slug}` (handle / creator slug). A missing profile shows the unavailable state.
2. Cover / banner content shows when a cover URL exists. The empty “add banner” control on the public page is for **own + verified** only.
3. Subscriber count and Subscribe controls appear only when the profile offers a subscription.
4. Follow, Subscribe, and Message are hidden on the owner’s own public view. Share and Saved remain available to the owner as implemented.
5. Counts for followers, following, and subscribers are live. Posts count scrolls to the profile feed on the same page.
6. Popular posts are a showcase strip. Opening an individual popular card is not wired as a post navigation today.
7. Collection and Special Requests entry points respect availability / public toggles. Owners may still see Special Requests entry when the public toggle is off.
8. Share into InrCliq messages requires a signed-in session on the share screen. Owner “share on social” copy is paste text only; network icons are labels.
9. Account Profile (`/feed/me`) remains the private hub. This document covers the public landing only.

---

## 5. Public profile landing

### PP-01 — Open a member’s public profile

**As a** visitor, **I want to** open a member’s public profile, **so that** I can see who they are.

**Acceptance criteria**

- Opening `/feed/profile/{slug}` for a known profile shows the feed shell, profile header, and profile body.
- The page uses the public profile title pattern for that member.
- An unknown slug shows the unavailable profile experience instead of a blank or error shell.
- Avatar and name on feed posts can navigate here for that author.

### PP-02 — See public identity

**As a** visitor, **I want to** see their photo, cover (when verified / when a cover exists), name, handle, bio, and verified badge, **so that** I recognize their public identity.

**Acceptance criteria**

- The header shows the profile photo, or initials on the avatar color when there is no photo.
- Name is shown as the primary heading. Handle is shown with `@`.
- Bio is shown when present.
- A verified creator shows the verified mark and Verified labelling.
- A cover image is shown when a cover URL is stored. An empty cover upload slot on this page is offered only to the verified owner.
- Non-verified profiles do not show a verified badge.

### PP-03 — See activity counts

**As a** visitor, **I want to** see their follower, following, subscriber, and post counts, **so that** I can judge how active they are.

**Acceptance criteria**

- Followers, Following, and Posts counts are shown.
- Subscribers is shown when the profile has a subscription offering.
- Followers, Following, and Subscribers open the matching directory pages under `/feed/profile/{slug}/…`.
- Posts scrolls to the profile feed section on the landing page.
- Directory pages support search and empty copy when a list has no people.

### PP-04 — Follow or unfollow

**As a** signed-in member, **I want to** follow or unfollow the profile, **so that** their posts can show in my feed.

**Acceptance criteria**

- On someone else’s profile, a Follow control reflects the current follow state.
- Following succeeds through the follows API for that slug and updates the control.
- Unfollow asks for confirmation before removing the follow.
- The owner does not see Follow on their own public profile.

### PP-05 — Subscribe and notification preferences

**As a** signed-in member, **I want to** subscribe and choose notification preferences, **so that** I control what I hear about them.

**Acceptance criteria**

- When the profile offers a subscription and the member is not subscribed, a Subscribe control is shown (with price labelling when provided).
- Subscribing creates the subscription for that slug.
- When subscribed, the member can change notify level among All, Personalized, and None, and can unsubscribe.
- Subscribe controls are hidden on the owner’s own public profile and when the profile does not offer a subscription.

### PP-06 — Message from the profile

**As a** signed-in member, **I want to** message them from the profile, **so that** I can start a conversation.

**Acceptance criteria**

- A message control is shown on someone else’s profile.
- Choosing it opens Messages with that profile’s slug so a conversation can start.
- The owner does not see Message on their own public profile.
- Existing messaging and safety rules still apply once the inbox opens.

### PP-07 — Share the profile

**As a** visitor, **I want to** share the profile, **so that** I can send it to someone else.

**Acceptance criteria**

- Share from the header opens `/feed/profile/{slug}/share`.
- A signed-in member can pick people and send the profile through messages.
- A signed-out visitor on the share screen is told to sign in to share.
- The owner also has Share on their public header.

### PP-08 — Browse popular posts and the profile feed

**As a** visitor, **I want to** browse their popular posts and profile feed, **so that** I can see what they have published.

**Acceptance criteria**

- When popular posts exist, a Popular posts strip is shown with thumbnails and titles (members-only items can show a lock treatment).
- The profile feed lists the member’s public posts using the same post card patterns as the feed.
- Own posts on the owner’s public view are marked as own (follow hidden on those cards).
- Clicking a popular-post card does not yet navigate to that post (showcase only). Full posts are available in the profile feed below.

### PP-09 — Empty profile feed

**As a** visitor, **I want to** see a clear empty state when they have not posted yet, **so that** I know the profile is not broken.

**Acceptance criteria**

- When the profile has no posts, visitors see an empty message that names the profile rather than a blank feed.
- The page still shows identity and counts.
- The owner’s empty state can additionally offer create-first-post (see PP-15).

### PP-10 — Preview Collection

**As a** visitor, **I want to** preview their Collection and open it when it is available, **so that** I can browse what they sell.

**Acceptance criteria**

- When collection items are available, a Collection preview appears on the landing with a way to open the full collection.
- Opening Collection goes to `/feed/profile/{slug}/collection` (and product / checkout routes from there).
- When Collection is disabled or unavailable, the visitor is not sent into a broken shop; an unavailable treatment is shown instead.
- A bag / cart entry can appear in the header when Collection is enabled.

### PP-11 — Open Special Requests

**As a** visitor, **I want to** open Special Requests when they are available, **so that** I can book a personalised service.

**Acceptance criteria**

- When Special Requests are available, an entry control on the profile opens `/feed/profile/{slug}/requests`.
- Choose and checkout flows continue under that path as implemented for service requests.
- When Special Requests are not available to the public, the visitor sees an unavailable treatment rather than an empty broken page.
- Owners may still see the entry when the public toggle is off, as implemented.

### PP-12 — View my public page when I am not verified

**As the** owner of a profile that is not verified, **I want to** view my profile the way other people see it, **so that** I know what is public.

**Acceptance criteria**

- Opening my own `/feed/profile/{slug}` shows the same public layout visitors get for identity and feed.
- Follow, Subscribe, and Message are hidden because the profile is mine.
- I can still change my avatar from this page and use Share / Saved as implemented.
- I do not get the verified-only empty-banner upload slot on this page.
- Verified badge is not shown.

### PP-13 — Update banner and share as a verified creator

**As a** verified creator, **I want to** update my banner and share my profile, **so that** my public page stays current.

**Acceptance criteria**

- On my own verified public profile, an empty cover offers an add-banner path into public profile / seller settings for the banner.
- When a cover exists, it is shown to visitors and to me.
- Share opens the share flow for my slug.
- After I have posts, an on-page share-on-social prompt can offer copy-paste invite text (network names are labels; they do not open those apps).

### PP-14 — Create a first post from an empty verified profile

**As a** verified creator with an empty profile, **I want to** create my first post from that page, **so that** visitors have something to see.

**Acceptance criteria**

- When I view my own public profile and I have no posts, a first-post prompt is shown.
- Creating a post opens the create-post composer from that page.
- After a post is published, the empty state is replaced by the profile feed.
- Non-verified owners can also see a first-post empty prompt as built; verification mainly affects banner edit and the verified flag passed into create.

### PP-15 — Saved shortcut on my public profile

**As a** profile owner, **I want** a shortcut to Saved from my public page, **so that** I can reach bookmarks without going through the private hub first.

**Acceptance criteria**

- On my own public profile, a Saved control is available as implemented.
- It opens `/feed/saved`.
- Visitors do not get this owner shortcut.

### PP-16 — Unavailable profile

**As a** visitor, **I want** a clear unavailable state when the profile does not exist, **so that** I know the link is wrong rather than the product failed.

**Acceptance criteria**

- An unknown slug renders the unavailable profile view.
- The visitor can return to the feed from that state.

---

## 6. Not yet delivered / partial

| Item | Current behaviour |
| --- | --- |
| Popular post open | Strip is display-only; cards do not navigate to the post. |
| External social share | Owner prompt copies invite text. Facebook / Instagram / X / LinkedIn are labels only. |
| Guest (no session) public browse | Feed middleware requires a session for `/feed/*`. |
| Banner edit for non-verified owners | No add-banner slot on the public page. |

## 7. Out of scope for this area

- Private account hub, profile information, password, and settings (`/feed/me/**`) — see `account-profile-user-stories`.
- Full Collection commerce and Special Request lifecycle detail — see main feed and service-request baselines.
- Home feed ranking, mute/captions, and post composer limits — see active / main feed baselines.
- DM safety holds after Message opens the inbox — see messaging / DM safety baselines.
- Seller Tools membership verification beyond the verified badge and banner entry used here.
