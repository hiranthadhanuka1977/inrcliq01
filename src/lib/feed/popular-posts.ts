import { formatCount } from "@/lib/feed/format";
import { readFeedAudios } from "@/lib/feed/read-audios";
import { prisma } from "@/lib/prisma";
import type { FeedMedia, FeedMediaItem } from "@/types/feed/feed";
import type { ProfilePopularPost } from "@/types/feed/profile";

export const POPULAR_FEATURED_LIMIT = 3;
export const POPULAR_POOL_LIMIT = 10;

const POPULAR_FETCH_LIMIT = 40;

export type PopularPostSet = {
  featured: ProfilePopularPost[];
  listed: ProfilePopularPost[];
  editorPosts: ProfilePopularPost[];
  selectedIds: string[];
};

type RankedPost = ProfilePopularPost & {
  id: string;
  score: number;
  postedAt: number;
};

type PostRow = {
  id: string;
  text: string;
  mediaJson: unknown;
  audioJson: unknown;
  likes: number;
  comments: number;
  shares: number;
  membersOnly: boolean;
  postedAt: Date;
  postedAgo: string | null;
};

const POST_SELECT = {
  id: true,
  text: true,
  mediaJson: true,
  audioJson: true,
  likes: true,
  comments: true,
  shares: true,
  membersOnly: true,
  postedAt: true,
  postedAgo: true,
} as const;

/** Saved choice is `{ featured_ids: string[] }`. Older rows store showcase cards and count as unset. */
export function readFeaturedPopularIds(value: unknown): string[] | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = (value as { featured_ids?: unknown }).featured_ids;
  if (!Array.isArray(raw)) return null;
  const ids = raw.filter((id): id is string => typeof id === "string" && id.trim().length > 0);
  return [...new Set(ids)].slice(0, POPULAR_FEATURED_LIMIT);
}

function popularityScore(post: { likes: number; comments: number; shares: number }) {
  return post.likes + post.comments * 2 + post.shares;
}

function normalizedText(text: string) {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

function postTitle(text: string) {
  const line = text.replace(/\s+/g, " ").trim();
  if (!line) return "Post";
  if (line.length <= 72) return line;
  return `${line.slice(0, 69).trimEnd()}…`;
}

function formatPostedAgo(postedAt: Date, postedAgo: string | null) {
  const stored = postedAgo?.trim();
  if (stored) return stored;
  const days = Math.floor((Date.now() - postedAt.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months <= 1) return "1 month ago";
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(months / 12);
  return years <= 1 ? "1 year ago" : `${years} years ago`;
}

function stillFromItem(item: FeedMediaItem | undefined) {
  if (!item) return "";
  if (item.type === "image" && item.url.trim()) return item.url;
  return item.poster?.trim() || "";
}

function postMedia(mediaJson: unknown, audioJson: unknown) {
  const media = (mediaJson as FeedMedia | null) ?? null;
  const items = media?.items ?? [];
  const fromItems = items.map((item) => stillFromItem(item)).find((url) => url) || "";
  const fromImages = media?.images?.[0]?.url?.trim() || "";
  const audioThumb =
    readFeedAudios(audioJson).find((clip) => clip.thumbnail?.url?.trim())?.thumbnail.url.trim() || "";
  const hasVideo = Boolean(
    media &&
      (media.type === "video" ||
        media.video_url ||
        items.some((item) => item.type === "video")),
  );
  return {
    image: fromItems || fromImages || audioThumb,
    hasVideo,
  };
}

function toRanked(row: PostRow): RankedPost {
  const media = postMedia(row.mediaJson, row.audioJson);
  return {
    id: row.id,
    title: postTitle(row.text),
    posted_ago: formatPostedAgo(row.postedAt, row.postedAgo),
    likes: formatCount(row.likes),
    comments: formatCount(row.comments),
    shares: formatCount(row.shares),
    image: media.image,
    members_only: row.membersOnly,
    has_video: media.hasVideo,
    score: popularityScore(row),
    postedAt: row.postedAt.getTime(),
  };
}

function toPublic(post: RankedPost): ProfilePopularPost {
  return {
    id: post.id,
    title: post.title,
    posted_ago: post.posted_ago,
    likes: post.likes,
    comments: post.comments,
    shares: post.shares,
    image: post.image,
    members_only: post.members_only,
    has_video: post.has_video,
  };
}

function ownerWhere(userId: string, creatorId: string | null) {
  return creatorId ? { OR: [{ userId }, { creatorId }] } : { userId };
}

export type OwnerPopularInsights = {
  trendingId: string | null;
  trendingTitle: string | null;
  topId: string | null;
  topTitle: string | null;
};

type InsightRow = {
  id: string;
  text: string;
  likes: number;
  comments: number;
  shares: number;
  postedAt: Date;
  postedAgo: string | null;
};

/** Which posts to mark as trending and the all-time top post. Duplicate captions count once. */
export async function loadOwnerPopularInsights(
  userId: string,
  creatorId: string | null,
): Promise<OwnerPopularInsights> {
  const rows = await prisma.feedPost.findMany({
    where: ownerWhere(userId, creatorId),
    select: {
      id: true,
      text: true,
      likes: true,
      comments: true,
      shares: true,
      postedAt: true,
      postedAgo: true,
    },
  });

  const seenText = new Map<string, InsightRow>();
  for (const row of rows) {
    const key = normalizedText(row.text) || row.id;
    const current = seenText.get(key);
    if (!current || popularityScore(row) > popularityScore(current)) {
      seenText.set(key, row);
    }
  }

  const unique = [...seenText.values()];
  const byScore = [...unique].sort(
    (a, b) => popularityScore(b) - popularityScore(a) || b.postedAt.getTime() - a.postedAt.getTime(),
  );
  const top = byScore[0];
  const latest = [...unique]
    .sort((a, b) => b.postedAt.getTime() - a.postedAt.getTime())
    .slice(0, 5)
    .sort((a, b) => popularityScore(b) - popularityScore(a))[0];

  return {
    trendingId: latest?.id ?? null,
    trendingTitle: latest ? postTitle(latest.text) : null,
    topId: top?.id ?? null,
    topTitle: top ? postTitle(top.text) : null,
  };
}

export async function loadPopularPostSet(
  userId: string,
  creatorId: string | null,
  popularPostsJson: unknown,
): Promise<PopularPostSet> {
  const where = ownerWhere(userId, creatorId);
  const rows = await prisma.feedPost.findMany({
    where,
    orderBy: [{ likes: "desc" }, { comments: "desc" }, { postedAt: "desc" }],
    take: POPULAR_FETCH_LIMIT,
    select: POST_SELECT,
  });

  const stored = readFeaturedPopularIds(popularPostsJson);
  const have = new Set(rows.map((row) => row.id));
  const missing = (stored ?? []).filter((id) => !have.has(id));
  if (missing.length > 0) {
    const extras = await prisma.feedPost.findMany({
      where: { AND: [where, { id: { in: missing } }] },
      select: POST_SELECT,
    });
    rows.push(...extras);
  }

  const seenText = new Map<string, string>();
  const duplicateOf = new Map<string, string>();
  const ranked = rows
    .slice()
    .sort(
      (a, b) =>
        popularityScore(b) - popularityScore(a) ||
        b.postedAt.getTime() - a.postedAt.getTime() ||
        a.id.localeCompare(b.id),
    )
    .filter((row) => {
      const key = normalizedText(row.text) || row.id;
      const keptId = seenText.get(key);
      if (keptId) {
        duplicateOf.set(row.id, keptId);
        return false;
      }
      seenText.set(key, row.id);
      return true;
    })
    .map(toRanked);
  const top = ranked.slice(0, POPULAR_POOL_LIMIT);
  const byId = new Map(ranked.map((post) => [post.id, post]));
  const chosenIds = new Set<string>();
  const chosen = (stored ?? [])
    .map((id) => byId.get(duplicateOf.get(id) ?? id))
    .filter((post): post is RankedPost => {
      if (!post || chosenIds.has(post.id)) return false;
      chosenIds.add(post.id);
      return true;
    })
    .slice(0, POPULAR_FEATURED_LIMIT);
  const featured = stored?.length && chosen.length ? chosen : top.slice(0, POPULAR_FEATURED_LIMIT);
  const featuredIds = new Set(featured.map((post) => post.id));
  const rest = top.filter((post) => !featuredIds.has(post.id));
  const listed = [...featured, ...rest].slice(0, POPULAR_POOL_LIMIT);
  const editorPosts = [...featured, ...rest].slice(0, POPULAR_POOL_LIMIT);

  return {
    featured: featured.map(toPublic),
    listed: listed.map(toPublic),
    editorPosts: editorPosts.map(toPublic),
    selectedIds: featured.map((post) => post.id),
  };
}
