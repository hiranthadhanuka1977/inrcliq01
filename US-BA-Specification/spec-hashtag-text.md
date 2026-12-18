# Hashtagged caption text — behaviour specification

| Document | `spec-hashtag-text.md` |
| --- | --- |
| Audience | Business analysis and development. This records the behaviour the prototype already applies. |
| Module | Feed posts: caption text, stored tags, and tag chips |
| Based on | The prototype as of 18 December 2026 |
| Updated | 18 December 2026 |
| Actors | Member publishing or editing a post, Partner sending a post, Reader viewing a post |
| Primary surfaces | Post card on the feed and profile, full-screen post viewer |
| Related specs | `us-active-feed.md` (what a post can contain), `inrcliq-prototype-features.md` (prototype status) |

---

## 1. What this covers

A caption can mix ordinary sentences, line breaks, web addresses, and hashtags. The reader sees the author’s words, with line breaks kept, hashtags coloured in the sentence, and web addresses as links. A hashtag is not repeated as a chip above the caption.

A tag that was saved on the post but was never written with a `#` in the caption — for example an audio or category label — still appears as a chip.

This is display and storage behaviour. It does not open a hashtag page, and a hashtag is not a link.

---

## 2. Where it applies

| Surface | What the reader sees |
| --- | --- |
| Post card | Chips, if any remain, then the caption. |
| Full-screen viewer | The same chips, then the same caption. |
| Create and edit, signed-in member | The caption is saved as typed, apart from the tidy-up in HT-02. Tags saved with the post are read from that caption. |
| Partner post | The caption follows the same reading rules. The tags saved with the post follow the narrower partner rule in section 6. |

The same rules apply on the home feed and on a profile, because both show the post card.

---

## 3. The caption the reader sees

**HT-01.** The caption is shown in the author’s order. Blank lines and line breaks stay. Text wraps, and a long word may break so it does not widen the card.

**HT-02.** Before a caption is saved, a Windows line ending is stored as a normal line break, and space at the very start and end is removed. The words and the line breaks in the middle are not rewritten.

**HT-03.** A caption is at most 2,000 characters. A longer caption is refused with “Keep your post under 2000 characters.” The partner path uses the same limit.

**HT-04.** The caption is split in this order:

1. Web addresses are taken out first.
2. Hashtags are found only in the text that is left.
3. Everything else stays ordinary text.

A `#` that sits inside a web address is never a hashtag.

**HT-05.** A web address is recognised only when it starts with `http://` or `https://` and continues to the next space. It is shown in the brand colour, underlined, and opens in a new tab.

**HT-06.** The fragment stays inside the address. `https://example.com/page#section` is one link. `#section` is not coloured as a hashtag and is not saved as a tag.

**HT-07.** A trailing `. , ; : ! ? ' "` is left outside the link. A closing `)`, `]`, or `}` is left outside the link only when it has no matching opener inside the address. `Visit https://example.com/page#section, we are #1!` links `https://example.com/page#section` and leaves the comma outside it.

**HT-08.** A hashtag in the caption is the brand colour and heavier than the sentence. It is not underlined, and it is not a link. Choosing it does nothing.

**HT-09.** The hashtag keeps the spelling the author typed. `#Srilanka` is not rewritten to `#srilanka` on screen.

---

## 4. What counts as a hashtag

**HT-10.** A hashtag is a `#` plus a tag word. The `#` must not be attached to a letter, digit, or `_` immediately before it. `word#tag` is ordinary text. A `#` at the start of the caption, or after a space or punctuation, can start a hashtag.

**HT-11.** The first character after `#` must be a letter in any language, or `_`. After that, the tag may continue with letters, combining marks (including Sinhala vowel signs), digits, `_`, and the zero-width joiner used inside some words. The tag word is at most 60 of those characters.

**HT-12.** The tag word must contain at least one letter. These are ordinary text, not hashtags:

| Written | Why it is not a hashtag |
| --- | --- |
| `#1` | The character after `#` is a digit. |
| `#1st` | Same. The whole token stays ordinary text. |
| `we are #1!` | `#1` stays ordinary text. The `!` is not part of a tag. |
| `#_` and `#__` | `_` is allowed, but there is no letter. |
| `word#Srilanka` | The `#` is attached to the word in front of it. |

**HT-13.** If a tag word is longer than 60 allowed characters, the first 60 are the hashtag and the rest stays ordinary caption text, with no space inserted.

**HT-14.** `#ශ්‍රීලංකා` is a hashtag. The Sinhala letters, vowel signs, and joiner are part of the tag word. It is coloured in the caption like any other hashtag.

**HT-15.** Two hashtags that differ only by case are the same tag. `#Srilanka` and `#srilanka` are one tag. The first spelling is the one shown, and it is the one used when a tag is saved.

---

## 5. Tags saved when a member posts

**HT-16.** When a signed-in member publishes or edits a post, the tags saved on the post are taken only from the caption. They are not typed in a separate tag box.

**HT-17.** Each saved tag is the tag word in lower case, without the `#`. Order is the order they first appear. A repeat is not saved again.

**HT-18.** At most 8 tags are saved. A 9th distinct hashtag still shows in the caption. It is not saved.

**HT-19.** A web-address fragment is not saved. `#1` and any other text that fails section 4 is not saved.

**HT-20.** Editing a post replaces the saved tag list with a fresh reading of the caption. A label that was on the old post, but is not a hashtag in the new caption, is not kept by that save.

For the sample caption in section 8, a member’s post saves `srilanka` and `ශ්‍රීලංකා`, in that order.

---

## 6. Tags saved on a partner post

The partner path is stricter about what may be stored. The caption the reader sees still follows sections 3 and 4, so a Sinhala hashtag is still coloured even when it is not stored.

**HT-21.** A partner may send a caption of up to 2,000 characters and up to 8 tags.

**HT-22.** A partner tag must be 1 to 30 characters of English letters, digits, or `_`. A single leading `#` is allowed and does not count toward the 30. Any other character, including Sinhala, is rejected with “Use 1-30 letters, digits or '_'.”

**HT-23.** When the partner sends tags, those tags are saved. The caption is not mined for extra tags. Each saved tag is stored with one leading `#`. The partner’s spelling is kept. `#Srilanka` and `srilanka` are the same tag; the first one is kept.

**HT-24.** When the partner omits tags, tags are read from the caption with the same rules as section 4, then any tag that fails HT-22 is dropped. For the sample caption, only `#Srilanka` is saved. `#srilanka` is the same tag. `#ශ්‍රීලංකා` is shown in the caption and is not saved. `#section` inside the address is not a tag. `#1` is not a tag.

**HT-25.** A partner tag that is not written in the caption is still saved, and the reader sees it as a chip (section 7).

---

## 7. Chips above the caption

**HT-26.** Chips are a separate row above the caption, on the post card and in the viewer. A chip shows the saved wording exactly, including a `#` if one was stored. Chips are not links.

**HT-27.** A saved tag is not shown as a chip when the caption already contains that hashtag, ignoring case and an optional `#` on the saved value. `#Srilanka` in the sentence is enough. The chip is not added above it.

**HT-28.** A saved tag is also hidden when the caption contains `#` plus that tag word, even if that `#` is not a valid hashtag. This drops a saved `1` when the caption says `#1`, and a saved `section` when the caption contains `#section`, including inside `https://example.com/page#section`.

**HT-29.** A saved tag that never appears after a `#` in the caption stays as a chip. Audio and category labels such as Podcast, Audiobook, Music, and Audio, and other labels such as animation or sampleclip, stay when they were saved that way and were not typed as hashtags.

**HT-30.** If every saved tag is hidden by HT-27 or HT-28, the chip row is not shown. The caption still shows its hashtags.

---

## 8. Worked example

Caption as published:

```
Hey everyone
#Srilanka #srilanka #ශ්‍රීලංකා
Visit https://example.com/page#section, we are #1!
```

| Piece | What the reader sees | Saved by a member | Saved by a partner who omits tags |
| --- | --- | --- | --- |
| The two line breaks | Kept | Kept in the caption | Kept in the caption |
| `#Srilanka` | Brand colour, author’s spelling, not a link | `srilanka` | `#Srilanka` |
| `#srilanka` | Brand colour, in the sentence | Not saved again | Not saved again |
| `#ශ්‍රීලංකා` | Brand colour, in the sentence | `ශ්‍රීලංකා` | Not saved |
| `https://example.com/page#section` | One underlined link, opening in a new tab | Not a tag | Not a tag |
| `#1` | Ordinary text | Not a tag | Not a tag |
| Chips for those hashtags | None | None | None |

If that same post already has saved labels `animation` and `sampleclip`, and those words are not written with a `#` in the caption, those two chips remain above the caption. The hashtags do not join them.

---

## 9. Edge cases

| Case | Result |
| --- | --- |
| Nine different hashtags | All nine are coloured. Only the first eight are saved. |
| The same tag in different case | Coloured each time it appears. Saved once, from the first spelling. |
| Hashtag longer than 60 allowed characters | The first 60 are coloured. The rest is ordinary text on the same line. |
| `#` at the end of a sentence, with nothing after it | Ordinary text. |
| `https://example.com/#section` | One link. `#section` is not a hashtag. |
| `/#section` with no `http://` or `https://` | Not a link. `#section` is a hashtag, because `/` does not attach the `#` to a word. |
| `www.example.com` | Ordinary text. It is not turned into a link. |
| Hashtag inside a comment or a direct message | Out of scope. This colouring is the post caption only. |
| Member edits a post that had an audio label chip | The saved tags become whatever hashtags are in the new caption. The old label is dropped (HT-20). |
| Partner sends `#ශ්‍රීලංකා` in the tag list | The post is rejected. The same hashtag typed only in the caption is shown and, if tags were omitted, not stored (HT-24). |

---

## 10. Out of scope

- Tapping a hashtag does not open a hashtag page, a search, or another post.
- The composer does not suggest hashtags.
- `@mentions` are not part of this rule. Tagging a person is a separate post action.
- Comments, direct messages, and product listings do not use this hashtag colouring.
- Chips are not a place to add tags. On a member’s post they are only the labels that were not written as hashtags.
- This specification does not define ranking, trending hashtags, or a hashtag directory.
