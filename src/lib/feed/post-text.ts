import { splitMessageLinks } from "@/lib/feed/message-links";

export type PostTextPart =
  | { type: "text"; text: string }
  | { type: "link"; text: string; href: string }
  | { type: "hashtag"; text: string; tag: string };

/** A hashtag starts with a letter, may include marks (Sinhala vowel signs), digits, "_" and ZWJ. */
const HASHTAG = /(?<![\p{L}\p{N}_])#([\p{L}_][\p{L}\p{M}\p{N}_\u200D]{0,59})/gu;

function splitHashtags(text: string): PostTextPart[] {
  const parts: PostTextPart[] = [];
  let cursor = 0;

  for (const match of text.matchAll(HASHTAG)) {
    const raw = match[0];
    const index = match.index ?? 0;
    if (index < cursor) continue;
    if (!/\p{L}/u.test(raw)) continue;
    if (index > cursor) parts.push({ type: "text", text: text.slice(cursor, index) });
    parts.push({ type: "hashtag", text: raw, tag: raw.slice(1).toLowerCase() });
    cursor = index + raw.length;
  }

  if (cursor < text.length) parts.push({ type: "text", text: text.slice(cursor) });
  return parts.length > 0 ? parts : [{ type: "text", text }];
}

/** Split post copy into plain text, links, and hashtags. Fragments inside a URL stay part of the link. */
export function splitPostText(text: string): PostTextPart[] {
  const parts: PostTextPart[] = [];
  for (const part of splitMessageLinks(text, [])) {
    if (part.type === "link") {
      parts.push({ type: "link", text: part.text, href: part.href });
      continue;
    }
    parts.push(...splitHashtags(part.text));
  }
  return parts;
}

/** Hashtags in the order they appear, keeping the first spelling of each tag. `#1` and URL fragments are skipped. */
export function matchHashtags(text: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const part of splitPostText(text)) {
    if (part.type !== "hashtag" || seen.has(part.tag)) continue;
    seen.add(part.tag);
    tags.push(part.text);
  }
  return tags;
}

export function hashtagsInText(text: string): string[] {
  return matchHashtags(text).map((tag) => tag.slice(1).toLowerCase());
}

/**
 * Hashtags already appear in the caption, so they are not repeated as chips.
 * URL fragments and ranks such as `#1` are dropped too.
 * Tags that never appear as a hash in the text, such as audio labels, stay.
 */
export function visiblePostTags(text: string, tags: string[]): string[] {
  const real = new Set(hashtagsInText(text));
  return tags.filter((tag) => {
    const key = tag.replace(/^#/, "").toLowerCase();
    if (real.has(key)) return false;
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const mentioned = new RegExp(`#${escaped}(?![\\p{L}\\p{N}_\\u200D])`, "iu").test(text);
    return !mentioned;
  });
}
