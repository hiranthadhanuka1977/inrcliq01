import { randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ensureCreatorUserForAuthUser } from "@/lib/feed/creator-user-bridge";
import { formatContentModerationError } from "@/lib/moderation/evaluate-predictions";
import { moderatePostText } from "@/lib/moderation/server-text-moderation";
import { isStoredUploadUrl } from "@/lib/uploads/store-upload";
import type { ImageModerationBlock } from "@/lib/moderation/image-moderation-types";
import { normalizeMediaTrim } from "@/lib/feed/media-trim";
import { MAX_MEDIA_CAPTION_LENGTH, MAX_POST_AUDIO_ITEMS, MAX_POST_MEDIA_ITEMS } from "@/lib/feed/media-limits";
import { DEFAULT_AUDIO_THEME } from "@/lib/feed/audio-theme";
import { hashtagsInText } from "@/lib/feed/post-text";
import type { FeedAudio, FeedMedia, FeedMediaItem } from "@/types/feed/feed";

const MAX_TEXT_LENGTH = 2000;

function newId() {
  return `c${randomBytes(12).toString("hex")}`;
}

function tagsFromText(text: string) {
  return hashtagsInText(text).slice(0, 8);
}

export function normalizePostText(value: unknown) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim();
}

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseImages(value: unknown): FeedMedia["images"] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as { url?: unknown; alt?: unknown };
      const url = asString(row.url);
      if (!url) return null;
      return { url, alt: asString(row.alt) || "Post image" };
    })
    .filter((item): item is FeedMedia["images"][number] => item !== null)
    .slice(0, 6);
}

function parseFeeling(value: unknown): FeedMedia["feeling"] {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { kind?: unknown; emoji?: unknown; label?: unknown };
  const kind = row.kind === "activity" ? "activity" : row.kind === "feeling" ? "feeling" : null;
  const emoji = asString(row.emoji);
  const label = asString(row.label);
  if (!kind || !emoji || !label) return undefined;
  return { kind, emoji, label };
}

function parseLocation(value: unknown): FeedMedia["location"] {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { label?: unknown; lat?: unknown; lng?: unknown };
  const label = asString(row.label);
  if (!label) return undefined;
  const lat = typeof row.lat === "number" ? row.lat : undefined;
  const lng = typeof row.lng === "number" ? row.lng : undefined;
  return { label, lat, lng };
}

function parseTagged(value: unknown): NonNullable<FeedMedia["tagged"]> {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as { name?: unknown; handle?: unknown; slug?: unknown };
      const name = asString(row.name);
      const handle = asString(row.handle);
      if (!name || !handle) return null;
      return { name, handle, slug: asString(row.slug) || null };
    })
    .filter((item): item is NonNullable<FeedMedia["tagged"]>[number] => item !== null)
    .slice(0, 8);
}

type ParsedItems = { ok: true; items: FeedMediaItem[] } | { ok: false; error: string };

function parseMediaItems(value: unknown): ParsedItems {
  if (!Array.isArray(value)) return { ok: true, items: [] };
  const items: FeedMediaItem[] = [];
  for (const raw of value.slice(0, MAX_POST_MEDIA_ITEMS)) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const url = asString(row.url);
    if (!url) continue;
    const caption = asString(row.caption).slice(0, MAX_MEDIA_CAPTION_LENGTH) || undefined;

    if (row.type === "video") {
      if (!isStoredUploadUrl(url)) {
        return { ok: false, error: "That video upload is not valid. Upload it again." };
      }
      const poster = asString(row.poster);
      const trim = normalizeMediaTrim(row.trim);
      items.push({
        type: "video",
        url,
        alt: asString(row.alt) || "Video",
        poster: poster && isStoredUploadUrl(poster) ? poster : null,
        caption,
        ...(trim ? { trim } : {}),
      });
    } else {
      items.push({ type: "image", url, alt: asString(row.alt) || "Post image", caption });
    }
  }
  return { ok: true, items };
}

type ParsedAudio = { ok: true; audio: FeedAudio | null } | { ok: false; error: string };
type ParsedAudios = { ok: true; audios: FeedAudio[] } | { ok: false; error: string };

function parseOneAudio(value: unknown): ParsedAudio {
  if (value == null) return { ok: true, audio: null };
  if (typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "That audio clip is not valid. Upload it again." };
  }
  const row = value as Record<string, unknown>;
  const audioUrl = asString(row.audioUrl) || asString(row.audio_url);
  if (!audioUrl) return { ok: true, audio: null };
  if (!isStoredUploadUrl(audioUrl)) {
    return { ok: false, error: "That audio upload is not valid. Upload it again." };
  }
  const coverUrl = asString(row.coverUrl) || asString(row.cover_url);
  if (coverUrl && !isStoredUploadUrl(coverUrl)) {
    return { ok: false, error: "That cover photo is not valid. Upload it again." };
  }
  const title = asString(row.title).slice(0, 140) || "Audio";
  const duration = asString(row.duration).slice(0, 16) || "0:00";
  const trimStart = typeof row.trimStart === "number" ? row.trimStart : typeof row.trim_start === "number" ? row.trim_start : undefined;
  const trimEnd = typeof row.trimEnd === "number" ? row.trimEnd : typeof row.trim_end === "number" ? row.trim_end : undefined;
  const theme = row.theme && typeof row.theme === "object" ? (row.theme as FeedAudio["theme"]) : DEFAULT_AUDIO_THEME;
  return {
    ok: true,
    audio: {
      title,
      thumbnail: { url: coverUrl, alt: coverUrl ? `${title} cover` : "" },
      current_time: "0:00",
      duration,
      progress: 0,
      audio_url: audioUrl,
      ...(trimStart != null ? { trim_start: trimStart } : {}),
      ...(trimEnd != null ? { trim_end: trimEnd } : {}),
      theme,
    },
  };
}

function parseAudios(value: unknown): ParsedAudios {
  if (value == null) return { ok: true, audios: [] };
  const rows = Array.isArray(value)
    ? value
    : typeof value === "object" && Array.isArray((value as { clips?: unknown }).clips)
      ? (value as { clips: unknown[] }).clips
      : [value];
  const audios: FeedAudio[] = [];
  for (const row of rows.slice(0, MAX_POST_AUDIO_ITEMS)) {
    const parsed = parseOneAudio(row);
    if (!parsed.ok) return parsed;
    if (parsed.audio) audios.push(parsed.audio);
  }
  return { ok: true, audios };
}

function audioJsonFor(audios: FeedAudio[]): Prisma.InputJsonValue | undefined {
  if (!audios.length) return undefined;
  if (audios.length === 1) return audios[0] as unknown as Prisma.InputJsonValue;
  return { clips: audios } as unknown as Prisma.InputJsonValue;
}

/** Legacy fields derived from ordered items, so readers that only know `images` / `video_url` keep working. */
function legacyMediaFields(items: FeedMediaItem[]) {
  const images = items.flatMap((item) => {
    if (item.type === "image") return [{ url: item.url, alt: item.alt }];
    return item.poster ? [{ url: item.poster, alt: item.alt }] : [];
  });
  if (items.length === 1 && items[0].type === "video") {
    return { type: "video" as const, images, videoUrl: items[0].url };
  }
  return { type: items.length > 1 ? ("collage" as const) : ("image" as const), images, videoUrl: null };
}

const AUDIENCE_IDS = ["public", "friends", "close_friends", "exclude", "include"] as const;

function parseAudience(value: unknown): NonNullable<FeedMedia["audience"]> | undefined {
  if (!value || typeof value !== "object") return undefined;
  const row = value as { id?: unknown; friendIds?: unknown };
  if (typeof row.id !== "string" || !AUDIENCE_IDS.includes(row.id as (typeof AUDIENCE_IDS)[number])) {
    return undefined;
  }
  const friendIds = Array.isArray(row.friendIds)
    ? row.friendIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0).slice(0, 50)
    : [];
  return { id: row.id as NonNullable<FeedMedia["audience"]>["id"], friendIds };
}

function buildMediaJson(payload: {
  type: FeedMedia["type"] | null;
  images: FeedMedia["images"];
  videoUrl: string | null;
  items: FeedMediaItem[];
  feeling: FeedMedia["feeling"];
  location: FeedMedia["location"];
  tagged: NonNullable<FeedMedia["tagged"]>;
}): FeedMedia | null {
  const { images, videoUrl, items, feeling, location, tagged } = payload;
  if (!images.length && !videoUrl && !items.length && !feeling && !location && tagged.length === 0) {
    return null;
  }

  const type: FeedMedia["type"] =
    payload.type ?? (videoUrl ? "video" : images.length > 1 ? "collage" : "image");
  return {
    type,
    images,
    items: items.length ? items : undefined,
    video_url: videoUrl,
    use_sample_video: false,
    feeling,
    location,
    tagged: tagged.length ? tagged : undefined,
  };
}

type PostWriteResult =
  | {
      ok: true;
      text: string;
      tags: string[];
      media: FeedMedia | null;
      audios: FeedAudio[];
      membersOnly: boolean;
      canPostExclusive: boolean;
    }
  | {
      ok: false;
      status: number;
      error: string;
      moderation?: Pick<ImageModerationBlock, "title" | "message" | "category" | "confidence" | "verificationFailed">;
    };

/** Shared checks for creating and editing a post the signed-in user owns. */
async function assembleOwnPostWrite(userId: string, raw: unknown): Promise<PostWriteResult> {
  const payload = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const text = normalizePostText(payload.text);
  if (text.length > MAX_TEXT_LENGTH) {
    return {
      ok: false as const,
      status: 400,
      error: `Keep your post under ${MAX_TEXT_LENGTH} characters.`,
    };
  }

  const parsedItems = parseMediaItems(payload.items);
  if (!parsedItems.ok) {
    return { ok: false as const, status: 400, error: parsedItems.error };
  }
  const items = parsedItems.items;

  let videoUrl = asString(payload.videoUrl) || asString(payload.video_url) || null;
  if (!items.length && videoUrl && !isStoredUploadUrl(videoUrl)) {
    return { ok: false as const, status: 400, error: "That video upload is not valid. Upload it again." };
  }

  let images: FeedMedia["images"];
  let mediaType: FeedMedia["type"] | null = null;
  if (items.length) {
    const legacy = legacyMediaFields(items);
    images = legacy.images;
    videoUrl = legacy.videoUrl;
    mediaType = legacy.type;
  } else if (videoUrl) {
    // A video post carries only its poster frame; the feed card renders it before playback.
    const posterUrl = asString(payload.videoPosterUrl);
    images = posterUrl && isStoredUploadUrl(posterUrl)
      ? [{ url: posterUrl, alt: asString(payload.videoAlt) || "Video thumbnail" }]
      : [];
  } else {
    images = parseImages(payload.images);
    const gifUrl = asString(payload.gifUrl);
    if (gifUrl && !images.some((image) => image.url === gifUrl)) {
      images.unshift({ url: gifUrl, alt: asString(payload.gifAlt) || "GIF" });
    }
  }

  const parsedAudio = parseAudios(payload.audio);
  if (!parsedAudio.ok) {
    return { ok: false as const, status: 400, error: parsedAudio.error };
  }
  const audios = parsedAudio.audios;

  const feeling = parseFeeling(payload.feeling);
  const location = parseLocation(payload.location);
  const tagged = parseTagged(payload.tagged);
  const media = buildMediaJson({ type: mediaType, images, videoUrl, items, feeling, location, tagged });
  const audience = parseAudience(payload.audience);
  if (media && audience) media.audience = audience;
  const wantsExclusive =
    payload.membersOnly === true ||
    payload.members_only === true ||
    payload.exclusive === true;

  if (!text && !media && audios.length === 0) {
    return { ok: false as const, status: 400, error: "Write an update or add something to your post." };
  }

  const textToModerate = [text, ...items.map((item) => item.caption ?? "")].filter(Boolean).join("\n\n");
  if (textToModerate) {
    const moderation = await moderatePostText(textToModerate);
    if (!moderation.allowed) {
      return {
        ok: false as const,
        status: 422,
        error: formatContentModerationError(moderation),
        moderation: {
          title: moderation.title,
          message: moderation.message,
          category: moderation.category,
          confidence: moderation.confidence,
          verificationFailed: moderation.verificationFailed,
        } satisfies Pick<
          ImageModerationBlock,
          "title" | "message" | "category" | "confidence" | "verificationFailed"
        >,
      };
    }
  }

  const creator = await ensureCreatorUserForAuthUser(userId);
  if (!creator) {
    return {
      ok: false as const,
      status: 409,
      error: "Finish setting up your profile before posting.",
    };
  }

  const profileVerified = await prisma.userProfile.findUnique({
    where: { userId },
    select: { verified: true },
  });
  const canPostExclusive = Boolean(profileVerified?.verified || creator.verified);
  const membersOnly = wantsExclusive && canPostExclusive;

  return {
    ok: true as const,
    text,
    tags: tagsFromText(text),
    media,
    audios,
    membersOnly,
    canPostExclusive,
  };
}

export async function createOwnTextPost(userId: string, raw: unknown) {
  const assembled = await assembleOwnPostWrite(userId, raw);
  if (!assembled.ok) return assembled;

  const creator = await ensureCreatorUserForAuthUser(userId);
  if (!creator) {
    return {
      ok: false as const,
      status: 409,
      error: "Finish setting up your profile before posting.",
    };
  }

  const postId = newId();
  await prisma.feedPost.create({
    data: {
      id: postId,
      category: "personal",
      text: assembled.text,
      tags: assembled.tags,
      mediaJson: assembled.media as unknown as Prisma.InputJsonValue | undefined,
      audioJson: audioJsonFor(assembled.audios),
      likes: 0,
      comments: 0,
      shares: 0,
      following: false,
      membersOnly: assembled.membersOnly,
      postedAt: new Date(),
      postedAgo: "Just now",
      sortOrder: 0,
      creatorId: creator.id,
      userId,
    },
  });

  const profile = await prisma.userProfile.findUnique({
    where: { userId },
    select: { pinnedFeedPostIds: true, postsCountLabel: true, slug: true },
  });

  if (profile) {
    const pinned = profile.pinnedFeedPostIds.includes(postId)
      ? profile.pinnedFeedPostIds
      : [postId, ...profile.pinnedFeedPostIds];
    await prisma.userProfile.update({
      where: { userId },
      data: {
        pinnedFeedPostIds: pinned,
        postsCountLabel: Math.max(1, (profile.postsCountLabel ?? 0) + 1),
      },
    });
  }

  return {
    ok: true as const,
    postId,
    profileHref: creator.slug
      ? `/feed/profile/${creator.slug}`
      : profile?.slug
        ? `/feed/profile/${profile.slug}`
        : null,
  };
}

export async function updateOwnFeedPost(userId: string, postId: string, raw: unknown) {
  const id = postId.trim();
  if (!id) {
    return { ok: false as const, status: 400, error: "Post id is required." };
  }

  const post = await prisma.feedPost.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      membersOnly: true,
      creator: { select: { userId: true } },
    },
  });
  if (!post) {
    return { ok: false as const, status: 404, error: "Post not found." };
  }
  const ownsPost = post.userId === userId || post.creator.userId === userId;
  if (!ownsPost) {
    return { ok: false as const, status: 403, error: "You can only edit your own posts." };
  }

  const assembled = await assembleOwnPostWrite(userId, raw);
  if (!assembled.ok) return assembled;

  await prisma.feedPost.update({
    where: { id },
    data: {
      text: assembled.text,
      tags: assembled.tags,
      mediaJson: assembled.media
        ? (assembled.media as unknown as Prisma.InputJsonValue)
        : Prisma.DbNull,
      audioJson: audioJsonFor(assembled.audios) ?? Prisma.DbNull,
      membersOnly: assembled.canPostExclusive ? assembled.membersOnly : post.membersOnly,
    },
  });

  return { ok: true as const, postId: id };
}
