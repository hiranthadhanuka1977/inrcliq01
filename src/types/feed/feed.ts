export interface FeedAuthor {
  name: string;
  handle: string;
  /** Public profile URL slug when known (from CreatorUser / UserProfile). */
  slug?: string | null;
  avatar_initials: string;
  avatar_color: string;
  avatar_url: string | null;
  verified: boolean;
}

export interface FeedImage {
  url: string;
  alt: string;
}

export interface FeedAudioTheme {
  accent_a: string;
  accent_b: string;
  base: [string, string, string];
  border: string;
}

export interface FeedAudio {
  title: string;
  thumbnail: FeedImage;
  current_time: string;
  duration: string;
  progress?: number;
  audio_url?: string | null;
  /** Seconds into the file where playback starts. */
  trim_start?: number;
  /** Seconds into the file where playback stops. */
  trim_end?: number;
  theme?: FeedAudioTheme;
}

/** Part of a video to play, in seconds. Applied at playback; the file itself is never cut. */
export interface FeedMediaTrim {
  start: number;
  end: number;
}

/** One photo or video in a composer post, in the order the author arranged them. */
export interface FeedMediaItem {
  type: "image" | "video";
  url: string;
  alt: string;
  /** Poster frame for videos. */
  poster?: string | null;
  caption?: string;
  trim?: FeedMediaTrim;
}

export interface FeedMedia {
  type: "image" | "collage" | "video";
  images: FeedImage[];
  /**
   * Ordered photos and videos for posts made in the composer. When present it is the source of truth;
   * `images` / `video_url` are still filled for older readers.
   */
  items?: FeedMediaItem[];
  /** Optional clip URL; feed falls back to the shared sample video when omitted. */
  video_url?: string | null;
  /** When false, image posts are photos — not sample-video cards. */
  use_sample_video?: boolean;
  location?: {
    label: string;
    lat?: number;
    lng?: number;
  };
  feeling?: {
    kind: "feeling" | "activity";
    emoji: string;
    label: string;
  };
  tagged?: {
    name: string;
    handle: string;
    slug: string | null;
  }[];
  /** Who can see the post. Optional so older posts stay unchanged. */
  audience?: {
    id: "public" | "friends" | "close_friends" | "exclude" | "include";
    friendIds?: string[];
  };
}

export interface FeedEngagement {
  likes: number;
  comments: number;
  shares: number;
}

export interface FeedRelationship {
  following: boolean;
  subscribed?: boolean;
}

export interface FeedItem {
  id: string;
  category: string;
  author: FeedAuthor;
  text: string;
  tags: string[];
  media: FeedMedia | null;
  /** First clip, kept for posts that play one audio. */
  audio?: FeedAudio | null;
  /** Every clip on the post. Shown in the collage with the other attachments. */
  audios?: FeedAudio[];
  engagement: FeedEngagement;
  relationship: FeedRelationship;
  posted_at: string;
  posted_ago: string;
  members_only?: boolean;
  /** True when the logged-in user authored this post. */
  is_own?: boolean;
  /** True when the logged-in user has saved this post. */
  bookmarked?: boolean;
}

export interface FeedData {
  version: string;
  description: string;
  generated_at: string;
  total_items: number;
  categories: string[];
  items: FeedItem[];
}
