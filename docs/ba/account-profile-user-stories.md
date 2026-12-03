# Account profile — user stories

**Product:** InrCliq  
**Area:** Account profile (`/feed/me` and the screens opened from it)  
**Status:** As built  
**Audience:** Product, design, and engineering  
**Date:** 3 December 2026

This document describes the signed-in account profile: what a member can see and do today. Stories that are listed in the interface but have no behavior are called out as not yet delivered, so they are not treated as working features.

## 1. Purpose

The account profile is the member’s private home for identity and relationships. It is distinct from the public profile other people visit.

From here a member can:

- See who they are on InrCliq (name, handle, account type, privacy, verification).
- Finish setup: password, handle, photo, first post, and, for adults and guardians, age confirmation.
- Review and edit the details used on the profile.
- See followers, people they follow, and active subscriptions, and act on the first two.
- Change their password from Settings.

## 2. Actors

| Actor | Who they are | What changes for them |
| --- | --- | --- |
| Adult | Account type Adult | Sees a Not-verified chip until age is confirmed. Age confirmation is part of profile completion. |
| Guardian | Account type Guardian | Family Circle shortcut on the name. Age confirmation is part of profile completion. No child-guardian row. |
| Minor | Account type Minor | Guardian name and a message link when a guardian is linked. Privacy shows the guardian’s protection level, or “Not set”. Age confirmation is not offered. `/feed/me/adult` sends them back to the profile. |
| Signed-out visitor | No session | Every screen in this area sends them to `/`. |

A **verified creator badge** (star and Verified chip) means the profile or linked creator record is verified. It is not email verification and it is not adult identity confirmation.

## 3. Map

| Screen | Path | Story |
| --- | --- | --- |
| Your profile | `/feed/me` | AP-01 to AP-12 |
| Profile information | `/feed/me/edit` | AP-13 to AP-14 |
| Change name | `/feed/me/edit/name` | AP-16 |
| Change or set handle | `/feed/me/edit/handle` | AP-17 |
| Change email | `/feed/me/edit/email` | AP-18 |
| Email updated (after verification link) | `/account/email-changed` | AP-15 |
| Profile completion | `/feed/me/completion` | AP-19 to AP-20 |
| Set a password | `/feed/me/password` | AP-21 |
| Confirm you are an adult | `/feed/me/adult` | AP-22 |
| Settings | `/feed/me/settings` | AP-23 to AP-25 |

Deep link: `/feed/me?tab=followers`, `following`, or `subscriptions`. Any other value opens Subscriptions.

## 4. Business rules that apply across stories

1. Only a signed-in member can open these screens.
2. The display name prefers the profile display name, then the linked creator name, then first and last name.
3. A handle is stored without the `@`. The interface shows `@handle`. With no handle, the profile says “No handle set”.
4. A password counts as set only when the member chose one. A system placeholder hash does not count.
5. Adult identity counts as complete when status is `submitted` or `accepted`. `rejected` blocks a new attempt and shows an error.
6. Minors are excluded from the adult-identity completion item. Adults and guardians include it. Completion percent is completed items divided by the items that apply, rounded.
7. Prompts on the profile are remembered per member in this browser. Dismissing one does not dismiss the others.
8. Only one setup prompt appears at a time, in this order: no handle or a temporary handle (`inrcliq` + digits, assigned when handle setup is skipped in onboarding) → set or change handle; a chosen handle and no posts → first post; a chosen handle and at least one post → share. The adult prompt can appear above that prompt for an unverified adult.
9. The public-profile shortcut appears only when a public profile link exists and a handle is set.
10. Settings rows other than Password are visible and do nothing.

---

## 5. Your profile

### AP-01 — Open my account profile

**As a** signed-in member, **I want** a private profile page, **so that** I can see my account without leaving the feed shell.

**Acceptance criteria**

- Opening `/feed/me` shows the left navigation, the profile card, and mobile navigation.
- The page title is “Your profile · INRCLIQ”.
- A signed-out visitor is sent to `/`.
- “Back to feed” returns to `/feed`.

### AP-02 — See who I am

**As a** member, **I want** my name, handle, and account status on the profile, **so that** I know how InrCliq presents me.

**Acceptance criteria**

- The heading is the resolved full name.
- A verified creator shows a star labelled “Verified creator” and a Verified chip.
- A guardian shows a Family Circle icon that opens `/family-circle`. Adults and minors do not.
- The handle line shows `@handle`, or “No handle set” with a Set now action.
- Chips show the account type (Adult, Guardian, or Minor).
- An adult who has not confirmed their age also shows “Not-verified”.
- A privacy chip shows “Privacy:” plus Strict, Standard, Relaxed, Not set, or Standard for non-minors with no guardian tier.
- A minor with a linked guardian sees the guardian’s name, handle, and a message action to that guardian’s messages. Other account types do not see this row.

### AP-03 — Update my profile photo

**As a** member, **I want** to replace my photo from the profile, **so that** people see a picture instead of an initial.

**Acceptance criteria**

- The avatar shows the photo, or the initial on the avatar color when there is no photo.
- “Edit profile photo” opens a file picker limited to JPEG, PNG, WebP, and GIF.
- A non-image file shows “Choose an image file.” and does not open the editor.
- A valid image opens “Edit profile photo”, defaulting to a square crop.
- Cancel closes the editor and does not change the photo.
- Save uploads the cropped image. The new photo replaces the initial without a full reload of the page, and the completion bar updates.
- A failed upload shows the error from the service, or “Unable to update profile photo.”

### AP-04 — Reach my public profile, edit, and settings

**As a** member, **I want** shortcuts from the profile header, **so that** I can view, edit, or configure the account.

**Acceptance criteria**

- A globe, labelled “View public profile”, is shown only when a public link exists and a handle is set. It opens that public profile.
- A pencil, labelled “Edit profile”, opens `/feed/me/edit`.
- A cog, labelled “Settings”, opens `/feed/me/settings`.

### AP-05 — See how complete my profile is

**As a** member, **I want** a completion bar on the profile, **so that** I know how much setup is left.

**Acceptance criteria**

- The bar shows “Profile completion” and a percent.
- The control is labelled with the percent and opens `/feed/me/completion`.
- The percent uses the same items as the completion screen, including a photo or handle just saved on this page.

### AP-06 — Be asked to confirm I am an adult

**As an** adult who has not confirmed their age, **I want** a prompt on my profile, **so that** I know the next identity step.

**Acceptance criteria**

- The prompt is shown only for account type Adult while identity is not complete.
- Title uses the first name when one exists: “{name}, confirm you are an adult”.
- Copy says to confirm with an ID and a selfie that they are 18 or older.
- “Confirm you are an Adult” opens `/feed/me/adult`.
- “Later” or dismiss hides the prompt on this browser for this member.
- Guardians and minors do not see this prompt. A verified or submitted adult does not see it.

### AP-07 — Be asked to change a temporary handle

**As a** member with a temporary handle, **I want** a prompt to change it, **so that** people can find and mention me by a name I chose.

A **temporary handle** is assigned when the member skips handle setup in onboarding, so skipping always leaves an @name on the account. It is `inrcliq` followed only by digits (stored without `@`). Any other stored handle is a **chosen handle**. A temporary handle is unfinished for setup and for profile completion.

**Acceptance criteria**

- The prompt is the first setup step. It appears when the stored handle is temporary, and it has not been dismissed on this browser for this member.
- Eyebrow: “Profile setup · First step”.
- Title is “{first name}, change your temporary @handle”, or “Change your temporary @handle” when there is no first name.
- Copy: “We gave you a temporary handle so you can keep going. Pick your own @name so people can find and mention you easily.”
- Primary action is **Change handle**. It opens the handle dialog on this page (AP-08). The profile does not navigate away.
- **Later** or dismiss hides the prompt for this member on this browser. Dismissing it does not dismiss the other setup prompts.
- The first-post and share prompts do not appear while this prompt is the active setup step. After a chosen handle is saved, the next prompt is the first post when there are no posts, or share when there is at least one post.
- On the profile card, a temporary handle shows `@handle` and **Change**, which opens the same dialog. A chosen handle shows `@handle` with no action.
- Profile completion leaves Handle setup open until a chosen handle is saved. The checklist intro is “Replace your temporary @name with one you choose.” and the action is **Change handle**, which opens `/feed/me/edit/handle`.

### AP-08 — Change your handle

**As a** member, **I want** to change my @handle from the profile or from profile information, **so that** people find and mention me by the name I chose.

Every account already has a handle: a temporary one, or a chosen one. The dialog and the page use the same form.

**Acceptance criteria**

- From `/feed/me`, **Change** on a temporary handle and **Change handle** on the setup prompt (AP-07) open the dialog on this page.
- From profile information (AP-17), the pencil opens `/feed/me/edit/handle`. The page title is “Change handle · INRCLIQ”.
- A temporary handle uses the heading “Change your temporary handle”. A chosen handle uses “Change your handle”.
- The field is labelled Handle and shows an `@`. A chosen handle is filled in. A temporary handle is replaced by a suggestion from the member’s name.
- A handle has no spaces, is at most 24 characters, and uses only letters, numbers, underscores, and periods. An empty or invalid value is not saved, and the field says why.
- **Save handle** replaces the stored handle. While it saves, the form cannot be edited or cancelled.
- From the dialog, saving a chosen handle updates the profile card and ends the temporary-handle prompt. From the page, save returns to profile information with the new handle.
- A taken handle shows “This handle is already taken.” Any other failure shows the service error, or “Unable to save handle.”
- Cancel closes the dialog, or returns to profile information, without saving.

### AP-09 — Be asked to share a first post

**As a** member who has a handle and no posts, **I want** a prompt to post, **so that** visitors have something to read.

**Acceptance criteria**

- The prompt appears only after a handle exists and the member has zero posts, and only if it has not been dismissed.
- “Create post” opens the create-post dialog.
- “Maybe later” or dismiss hides it for this member on this browser.
- Publishing a post removes this step. The share prompt becomes the next setup prompt.

### AP-10 — Share my profile outside InrCliq

**As a** member who has a handle and at least one post, **I want** a ready-to-paste invite, **so that** I can tell people on other networks.

**Acceptance criteria**

- The prompt names Facebook, Instagram, X, and LinkedIn. Those names are labels. They do not open those sites.
- “Share” copies a message with the member’s name, handle, and absolute public profile link.
- After a successful copy, the button reads “Copied” and the hint tells the member to paste it.
- If there is no public link, the prompt shows “Your public profile link isn’t ready yet.”
- If the clipboard is blocked, it shows “Couldn’t copy. Select the text manually and copy it.”
- “Maybe later” or dismiss hides it for this member on this browser.

### AP-11 — Review my network

**As a** member, **I want** counts and lists for followers, following, and subscriptions, **so that** I can see my relationships in one place.

**Acceptance criteria**

- Three tabs show a count and a label: Followers, Following, Subscriptions.
- The selected tab is Subscriptions unless the address asks for followers or following.
- Each list shows name, handle, avatar or initials, and a verified mark when that person or creator is verified.
- A row with a public profile links to `/feed/profile/{slug}`. A row without one is not a link.
- Subscription rows also show the notify level: All, Personalized, or None.
- Empty lists say:
  - Followers: “When people follow you, they’ll show up here.”
  - Following: “Follow creators from the feed or their profile — they’ll show up here.”
  - Subscriptions: “Subscribe to a creator from their profile to see them here.”
- Counts use the member’s locale grouping. The list updates when someone is unfollowed or removed, including the count.

### AP-12 — Unfollow someone, or remove a follower

**As a** member, **I want** to leave a creator or remove someone who follows me, **so that** my network matches who I want connected.

**Acceptance criteria**

- Following rows with a creator slug show a follow control that is already following. Turning it off removes that row and reduces the Following count.
- Follower rows show a remove control. It asks “Remove {name}?” before it removes them.
- Confirming removal deletes that follower and reduces the Followers count. Cancel or Escape leaves them in the list.
- Subscription rows have no unfollow or remove action on this screen.

---

## 6. Profile information

### AP-13 — Read my account details

**As a** member, **I want** a profile information page, **so that** I can see the details behind the profile card.

**Acceptance criteria**

- `/feed/me/edit` is titled “Profile information · INRCLIQ”.
- The page shows the current handle, or the full name when there is no handle, and a small avatar.
- Basic information shows full name, handle or “Not set”, email, email status (Verified or Not verified), date of birth or “Not provided”, age in years or “Not provided”, location or “Not provided”, and member since (month and year).
- Date of birth, age, location, email status, and member since are read-only on this page.
- “Back to profile” returns to `/feed/me`.

### AP-14 — See my account type and start age confirmation

**As an** adult, **I want** my verification state next to my account type, **so that** I can start age confirmation from my details.

**Acceptance criteria**

- The account type chip matches the profile.
- An adult who is not identity-verified also sees “Not-verified” and “Confirm you are an Adult”, which opens `/feed/me/adult`.
- A verified adult, a guardian, and a minor do not see that link on this page.

### AP-15 — Know that my email change finished

**As a** member who just confirmed a new email, **I want** a dedicated success screen before I sign back in, **so that** I know the change worked and why I was signed out.

**Acceptance criteria**

- After a successful verification link, the change is committed, every session for the account is destroyed, and the browser is redirected to `/account/email-changed` (not directly to sign-in).
- The page is available without a signed-in session and uses the same signed-out account layout as other authentication screens. The document title is “Email updated · INRCLIQ”.
- The heading is “Email updated” with subtitle “Your sign-in email change is complete.”
- Status copy explains that the account now uses the confirmed new address and that every active session was signed out, including the browser used to open the link.
- When the verify redirect includes a masked new address, copy says “Sign in with your new address: {masked}.” Otherwise it says “Sign in with your new email address.”
- A primary **Sign in** control links to `/` (the normal sign-in entry). Success is not confirmed only by landing on sign-in with a query flag such as `emailChanged=1`.
- After signing in with the new address, profile information shows the masked new email.
- Opening the verification link does not return to profile information with an “email updated” banner; that path is not used for this flow.

### AP-16 — Change my name

**As a** member, **I want** to change my first and last name, **so that** the profile shows the name I use.

**Acceptance criteria**

- The pencil on Full name opens `/feed/me/edit/name` with the current names filled in.
- Both names are required. Each must be 40 characters or fewer.
- Save updates the name and returns to profile information.
- Cancel returns to profile information without saving.
- A failed save shows the service error, or “Unable to save your name.”

### AP-17 — Set or change my handle

**As a** member, **I want** to set or change my @handle from profile information, **so that** my public name stays accurate.

**Acceptance criteria**

- The pencil opens `/feed/me/edit/handle`. Field, validation, save, cancel, and errors follow AP-08.
- Save returns to profile information with the handle field updated.

### AP-18 — Change my email

**As a** member, **I want** to change my sign-in email only after I prove it is me and confirm the new address, **so that** nobody else can change it or lock me out.

**Acceptance criteria**

- The pencil on Email on profile information opens `/feed/me/edit/email`.
- On profile information and throughout the change flow, the current email is shown masked.
- Before choosing a new email, the member completes step-up reauthentication:
  - With a password on the account: enter the current password, or switch to a one-time code sent to the current email.
  - Without a password: request a one-time code to the current email (`Send code` / `Send code again`, with cooldown between sends).
  - Successful verification continues to the new-email step. **Cancel** on reauth returns to profile information.
- On the new-email step, the member enters a valid new address. Empty or invalid addresses are rejected. The current address is rejected with “That is already your email address.”
- **Send verification email** submits the new address with step-up proof (the password or code from reauth) on the change request.
- After send succeeds, the sent state explains that a link was sent to the new address, the masked current address still applies for sign-in, and the masked current address was emailed about the request.
- The sent state shows a note with icon: if the verification email was not received, start over and request a new one.
- The sent state offers **Back to profile information** and **Start over** (returns to reauth). It does not offer “Use a different email.”
- In prototype builds, a control-support inbox notice may show a clickable verification link (the change API may also return that URL).
- The verification link goes to the new address only. The old address receives a request alert email when the change is requested.
- Opening a valid verification link confirms the change, destroys all sessions for the account, and redirects to `/account/email-changed` with the masked new address in the query string when available (see AP-15). The member is not sent straight to sign-in at `/` with only a query parameter as confirmation.
- Opening an invalid or expired link shows “That verification link is invalid or has expired.” on the change-email page while the session still applies.
- If another account claims the address before confirmation, the page shows “That email was claimed by another account before you confirmed it.”
- After confirmation, the old address also receives a completed-change alert email.

---

## 7. Profile completion

### AP-19 — See what is left to finish

**As a** member, **I want** a checklist of setup tasks, **so that** I can finish the profile in any order.

**Acceptance criteria**

- `/feed/me/completion` shows “{done} of {total} complete · {percent}%”.
- Adults and guardians see five items: Password setup, Handle setup, Shared your first post, Profile photo, Confirm you are an adult.
- Minors see the same list without Confirm you are an adult.
- A finished item shows a done tick and no action.
- An open item shows its action:

| Item | Meaning of done | Action |
| --- | --- | --- |
| Password setup | Member chose a password | Set a password → `/feed/me/password` |
| Handle setup | A chosen handle is stored (not temporary) | Set handle or Change handle → `/feed/me/edit/handle` |
| Shared your first post | At least one post | Create post, on this page |
| Profile photo | A photo is stored | Add photo, on this page |
| Confirm you are an adult | Identity submitted or accepted | Confirm → `/feed/me/adult` |

- “Back to profile” returns to `/feed/me`.

### AP-20 — Finish a photo or a post from the checklist

**As a** member, **I want** to add a photo or publish a first post from the checklist, **so that** those items can be completed without hunting for another screen.

**Acceptance criteria**

- Add photo uses the same file types, crop, and save behavior as AP-03. Success refreshes the checklist and marks Profile photo done.
- Create post opens the composer. Closing it refreshes the checklist. A published post marks Shared your first post done.

### AP-21 — Set a password for the first time

**As a** member who still signs in with an email code, **I want** to choose a password, **so that** I can sign in without waiting for a code.

**Acceptance criteria**

- `/feed/me/password` explains that a password lets the member sign in without an email code.
- If a chosen password already exists, the page says so and does not show the form. Changing an existing password is AP-25, from Settings.
- The password must be at least 8 characters and include a letter and a number. The requirement line shows when that is met.
- Save stores the password and returns to the completion checklist, where Password setup is done.
- A failed save shows the service error, or “Unable to save password.”

### AP-22 — Confirm I am 18 or older

**As an** adult or guardian, **I want** to confirm my age with an ID and a selfie, **so that** the account is marked 18 or older.

**Acceptance criteria**

- `/feed/me/adult` is available only when identity is not already complete. A completed member, and every minor, is returned to `/feed/me`.
- A rejected identity sees “Identity verification was rejected. You cannot continue until it is accepted.” and cannot start capture.
- The flow is: introduction, ID type and capture, selfie, a verification wait, then a review of name, date of birth, country, email, and ID type.
- Back on the introduction returns to the completion checklist. Back on later capture steps returns to the previous step.
- “Finish verification” saves the identity. Failure shows the service error, or “Unable to save age verification.”, and stays on the review.
- Success shows “Verification complete” and “Your age is confirmed. This account is marked 18 or older.” Choosing that result returns to `/feed/me`.
- After success, the Not-verified chip and the adult prompt are gone, and the completion item is done.

---

## 8. Settings

### AP-23 — See the settings that belong on this account

**As a** member, **I want** settings grouped the way I manage the account, **so that** I can find password and the other account controls.

**Acceptance criteria**

- `/feed/me/settings` opens on a Settings list. Refreshing the page stays on the list.
- The groups and rows are:

| Group | Row | What the row says |
| --- | --- | --- |
| Account | Email | Address used to sign in and receive codes |
| Account | Password | Change the password for this account |
| Privacy and safety | Privacy | Who can see your profile, posts, and activity |
| Privacy and safety | Blocked accounts | People you have blocked |
| Notifications | Notifications | Follows, comments, bookings, and email alerts |
| Notifications | Messages | Who can message you |
| Preferences | Appearance | Light or dark mode |
| Preferences | Payment methods | Cards and payouts for purchases and bookings |

- Only Password is actionable. The other rows are visible and do not navigate, send anything, or open a panel.
- “Back to profile” returns to `/feed/me`.

### AP-24 — Open password change only when I choose it

**As a** member, **I want** the password screen to wait for me, **so that** opening Settings does not email a code.

**Acceptance criteria**

- Choosing Password replaces the list with “Change password” and does not send a code.
- “All settings” returns to the list.
- The send step says a one-time code will be emailed to the current address and tells the member to open the notification to copy it.
- “Email me a code” is the only way to send the first code.
- A failed send shows the service error, or “Unable to send the password code.”, and stays on the send step.

### AP-25 — Change my password with a one-time code

**As a** member, **I want** to prove I control the email and then set a new password, **so that** someone with the open profile cannot change it silently.

**Acceptance criteria**

- After a code is sent, the corner notification control appears and holds the code for this browser session. It is not shown before the member asks for a code.
- The member enters a 6-digit code. Continue stays unavailable until 6 digits are entered.
- A wrong or expired code shows the service error, or “That code is incorrect or has expired.”
- “Send again” requests a new code.
- After a valid code, the member enters and retypes a password. The same 8-character letter-and-number rule applies. A mismatch shows “Passwords do not match.”
- Confirm saves the password, clears the code notice, and shows “Your password is updated. Use it the next time you sign in.”
- That success state has one “Back to profile” action, in the card footer.
- A failed update shows the service error, or “Unable to update the password.”

---

## 9. Not yet delivered

These rows are on the Settings list so the information architecture is visible. They are not stories that can be accepted against the current product.

| Row | Intended outcome, not built |
| --- | --- |
| Email | Change or confirm the sign-in email from Settings. Email change already exists from Profile information (AP-18), not from this row. |
| Privacy | Choose who can see the profile, posts, and activity. |
| Blocked accounts | See and unblock people. |
| Notifications | Choose alerts for follows, comments, bookings, and email. |
| Messages | Choose who can message the member. |
| Appearance | Choose light or dark mode from Settings. Theme can still be changed from the existing theme control elsewhere in the shell. |
| Payment methods | Add or remove cards and payout methods. |

## 10. Out of scope for this area

- The public profile at `/feed/profile/{slug}`, except as the destination of the globe and of network rows.
- Seller Tools membership, including its own ID and selfie path.
- Family Circle, except the guardian shortcut and the minor’s guardian row.
- Feed, messages, and creator profiles, except where this area links to them.
- Signing in, signing up, and resetting a forgotten password from the signed-out screens.
