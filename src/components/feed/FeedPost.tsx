"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import EditPostModal from "@/components/feed/account/EditPostModal";
import AudioFeedPlayer, { resolveAudioContentType } from "@/components/feed/AudioFeedPlayer";
import { useFeedSession } from "@/context/feed/FeedSessionContext";
import { useAudioPlaybackItem, type AudioFeedContentType } from "@/context/feed/AudioPlaybackContext";
import FeedVideoViewer from "@/components/feed/FeedVideoViewer";
import FollowButton from "@/components/feed/FollowButton";
import FeedReactionButton, { type FeedReactionId } from "@/components/feed/FeedReactionButton";
import PostText from "@/components/feed/PostText";
import ShareIcon from "@/components/feed/ShareIcon";
import type { FeedAudio, FeedItem, FeedMedia, FeedMediaItem } from "@/types/feed/feed";
import { formatCount } from "@/lib/feed/format";
import { mosaicLayout } from "@/lib/feed/media-mosaic";
import { trimmedVideoSrc } from "@/lib/feed/media-trim";
import { resolveAuthorProfileSlug } from "@/lib/feed/profile-slugs";
import { getCaptionsEnabled, setCaptionTarget, setCaptionsEnabled, useCaptionsEnabled } from "@/lib/feed/captions";
import { getFeedPreviewMuted, setFeedPreviewMuted, useFeedPreviewMuted } from "@/lib/feed/preview-mute";
import { visiblePostTags } from "@/lib/feed/post-text";
import { isPlayableVideoMedia, SAMPLE_FEED_VIDEO_URL } from "@/lib/feed/sample-video";

function canOpenMediaViewer(media: NonNullable<FeedItem["media"]>, membersOnly?: boolean): boolean {
  if (membersOnly) return false;
  return media.images.length > 0 || Boolean(media.video_url) || Boolean(media.items?.length);
}

const globeSvg = (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM1.5 8a6.5 6.5 0 0 1 11.3-4.5 8.4 8.4 0 0 0-2.1 1.4 5.5 5.5 0 0 0-4.4 2.1A5.5 5.5 0 0 0 3.6 9 6.4 6.4 0 0 0 1.5 8Zm13 0a6.4 6.4 0 0 0-2.1-1.5 5.5 5.5 0 0 0 .3 1.6 5.5 5.5 0 0 0-1.2 3.6A6.5 6.5 0 0 1 14.5 8ZM8 14.5a6.4 6.4 0 0 0 2.1-1.5 5.5 5.5 0 0 0-4.2-2.1 5.5 5.5 0 0 0-1.2-3.6A6.5 6.5 0 0 1 8 14.5Z" />
  </svg>
);

const crownSvg = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M3 7.5a1 1 0 0 1 1.64-.77L9.5 11l2.06-6.19a1 1 0 0 1 1.88 0L15.5 11l4.86-4.27A1 1 0 0 1 22 7.5l-2.2 10.2a2 2 0 0 1-1.96 1.58H6.16A2 2 0 0 1 4.2 17.7L3 7.5Zm4.25 13.75a1 1 0 1 0 0 2h9.5a1 1 0 1 0 0-2h-9.5Z" />
  </svg>
);

const lockSvg = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
  </svg>
);

const subscriberPopoverText =
  "You need to activate a subscription with this creator to access exclusive content.";

type TaggedPerson = NonNullable<NonNullable<FeedItem["media"]>["tagged"]>[number];

function taggedProfileHref(person: TaggedPerson) {
  const slug = person.slug?.trim() || person.handle.replace(/^@/, "").trim();
  return slug ? `/feed/profile/${encodeURIComponent(slug)}` : null;
}

function TaggedPersonName({ person }: { person: TaggedPerson }) {
  const href = taggedProfileHref(person);
  if (!href) return <>{person.name}</>;
  return (
    <Link href={href} className="post-head__tagged-name">
      {person.name}
    </Link>
  );
}

function TaggedOthers({ people }: { people: TaggedPerson[] }) {
  const label = `${people.length} ${people.length === 1 ? "other" : "others"}`;
  return (
    <span className="post-head__others">
      <button type="button" className="post-head__others-link" aria-haspopup="true">
        {label}
      </button>
      <span className="post-head__others-popover">
        <ul className="post-head__others-list" aria-label="Other people in this post">
          {people.map((person) => {
            const href = taggedProfileHref(person);
            const handle = person.handle.replace(/^@/, "");
            const body = (
              <>
                <span className="post-head__others-name">{person.name}</span>
                {handle ? <span className="post-head__others-handle">@{handle}</span> : null}
              </>
            );
            return (
              <li key={`${person.handle}-${person.name}`}>
                {href ? (
                  <Link href={href} className="post-head__others-person">
                    {body}
                  </Link>
                ) : (
                  <span className="post-head__others-person">{body}</span>
                )}
              </li>
            );
          })}
        </ul>
      </span>
    </span>
  );
}

function formatPostContext(media: FeedItem["media"]) {
  if (!media) return null;
  const parts: React.ReactNode[] = [];
  const add = (key: string, node: React.ReactNode) => {
    parts.push(
      <span key={key}>
        {parts.length ? " · " : null}
        {node}
      </span>,
    );
  };
  if (media.feeling) {
    add(
      "feeling",
      media.feeling.kind === "activity"
        ? `is ${media.feeling.label} ${media.feeling.emoji}`
        : `is feeling ${media.feeling.label} ${media.feeling.emoji}`,
    );
  }
  if (media.location?.label) {
    add("location", `at ${media.location.label.split(",")[0]}`);
  }
  const tagged = media.tagged ?? [];
  if (tagged.length === 1) {
    add("tagged", <>with <TaggedPersonName person={tagged[0]} /></>);
  } else if (tagged.length === 2) {
    add(
      "tagged",
      <>
        with <TaggedPersonName person={tagged[0]} /> and <TaggedPersonName person={tagged[1]} />
      </>,
    );
  } else if (tagged.length > 2) {
    add(
      "tagged",
      <>
        with <TaggedPersonName person={tagged[0]} /> and <TaggedOthers people={tagged.slice(1)} />
      </>,
    );
  }
  if (!parts.length) return null;
  return <span className="post-head__context">{parts}</span>;
}

/** One in-feed preview at a time, so moving between clips stops the previous one. */
let activeClipPreview: { stop: () => void } | null = null;

function MediaCaptionButton({
  id,
  label,
  solo = false,
}: {
  id: string;
  label: string;
  /** Sit in the mute corner when this tile has no mute button. */
  solo?: boolean;
}) {
  const enabled = useCaptionsEnabled();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const onEnter = () => setCaptionTarget({ id, label });
    parent.addEventListener("pointerenter", onEnter);
    return () => parent.removeEventListener("pointerenter", onEnter);
  }, [id, label]);

  return (
    <button
      ref={ref}
      type="button"
      className={`post-media__cc${solo ? " post-media__cc--solo" : ""}${enabled ? " is-on" : ""}`}
      aria-label={enabled ? "Turn off closed captions" : "Turn on closed captions"}
      aria-pressed={enabled}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        setCaptionTarget({ id, label });
        setCaptionsEnabled(!getCaptionsEnabled());
      }}
    >
      <span aria-hidden="true">CC</span>
    </button>
  );
}

function MediaMuteButton({ muted, onToggle }: { muted: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="post-media__mute"
      aria-label={muted ? "Unmute" : "Mute"}
      aria-pressed={muted}
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        event.preventDefault();
        onToggle();
      }}
    >
      {muted ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6h3l5 4V5z" />
          <path strokeLinecap="round" d="m22 9-6 6M16 9l6 6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6h3l5 4V5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 9a5 5 0 0 1 0 6M19 7a8 8 0 0 1 0 10" />
        </svg>
      )}
    </button>
  );
}

function MutedHoverVideo({
  src,
  poster,
  start = 0,
  end = null,
  overlay = false,
  captionId,
  captionLabel,
}: {
  src: string;
  poster?: string;
  start?: number;
  end?: number | null;
  /** Cover a still image, and only show the moving picture while the pointer is over it. */
  overlay?: boolean;
  captionId: string;
  captionLabel: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const timer = useRef(0);
  const playing = useRef(false);
  const muted = useFeedPreviewMuted();

  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [muted]);

  const stop = useCallback(() => {
    window.clearTimeout(timer.current);
    playing.current = false;
    const video = ref.current;
    video?.parentElement?.classList.remove("is-previewing");
    if (activeClipPreview?.stop === stop) activeClipPreview = null;
    if (!video) return;
    video.pause();
    if (video.readyState >= 1 && Math.abs(video.currentTime - start) > 0.05) {
      video.currentTime = start;
    }
  }, [start]);

  useEffect(() => {
    const video = ref.current;
    const parent = video?.parentElement;
    if (!video || !parent) return;

    const begin = () => {
      if (activeClipPreview?.stop !== stop) return;
      playing.current = true;
      parent.classList.add("is-previewing");
      video.muted = getFeedPreviewMuted();
      const playFromStart = () => {
        if (activeClipPreview?.stop !== stop) return;
        video.currentTime = start;
        void video.play().catch(() => {
          playing.current = false;
          parent.classList.remove("is-previewing");
        });
      };
      if (video.readyState >= 2) playFromStart();
      else video.addEventListener("loadeddata", playFromStart, { once: true });
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      window.clearTimeout(timer.current);
      if (activeClipPreview && activeClipPreview.stop !== stop) activeClipPreview.stop();
      activeClipPreview = { stop };
      timer.current = window.setTimeout(begin, 180);
    };

    parent.addEventListener("pointerenter", onEnter);
    parent.addEventListener("pointerleave", stop);
    return () => {
      parent.removeEventListener("pointerenter", onEnter);
      parent.removeEventListener("pointerleave", stop);
      stop();
    };
  }, [start, stop]);

  return (
    <>
      <video
        ref={ref}
        className={overlay ? "post-media__video post-media__hover-video" : "post-media__video"}
        src={end != null ? trimmedVideoSrc(src, { start, end }) : src}
        poster={poster}
        muted={muted}
        playsInline
        preload="metadata"
        aria-hidden="true"
        onTimeUpdate={(event) => {
          if (end == null || !playing.current) return;
          if (event.currentTarget.currentTime >= end - 0.05) {
            event.currentTarget.currentTime = start;
          }
        }}
      />
      <MediaMuteButton muted={muted} onToggle={() => setFeedPreviewMuted(!getFeedPreviewMuted())} />
      <MediaCaptionButton id={captionId} label={captionLabel} />
    </>
  );
}

function SubscriberMediaLock() {
  return (
    <span className="post-media__subscriber-lock" aria-hidden="true">
      <span className="post-media__subscriber-lock-badge" tabIndex={0} aria-label="Subscriber access only">
        {lockSvg}
        <span className="post-media__subscriber-popover" role="tooltip">
          {subscriberPopoverText}
        </span>
      </span>
    </span>
  );
}

type MosaicEntry =
  | { kind: "media"; item: FeedMediaItem; mediaIndex: number }
  | { kind: "audio"; audio: FeedAudio; audioIndex: number };

/** Photos and videos that belong in the collage. Composer posts use `items`; older posts use images or one video. */
function visualMediaItems(media: FeedMedia | null): FeedMediaItem[] {
  if (!media) return [];
  if (media.items?.length) return media.items;
  if (media.video_url && media.type === "video") {
    return [
      {
        type: "video",
        url: media.video_url,
        alt: media.images[0]?.alt || "Video",
        poster: media.images[0]?.url ?? null,
      },
    ];
  }
  return media.images.map((image) => ({ type: "image" as const, url: image.url, alt: image.alt }));
}

/** Keep uploaded clips in the grid when the post has more attachments than the collage can show. */
function collageEntries(items: FeedMediaItem[], audios: FeedAudio[], visibleSlots: number): MosaicEntry[] {
  const mediaEntries: MosaicEntry[] = items.map((item, mediaIndex) => ({ kind: "media", item, mediaIndex }));
  const audioEntries: MosaicEntry[] = audios.map((audio, audioIndex) => ({ kind: "audio", audio, audioIndex }));
  const all = [...mediaEntries, ...audioEntries];
  if (all.length <= visibleSlots) return all;
  const audioSlots = Math.min(audioEntries.length, items.length ? visibleSlots - 1 : visibleSlots);
  const mediaSlots = visibleSlots - audioSlots;
  return [...mediaEntries.slice(0, mediaSlots), ...audioEntries.slice(0, audioSlots)];
}

function AudioWaveform() {
  return (
    <div className="post-media__wave" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

function MosaicAudioCell({
  postId,
  audio,
  audioIndex,
  queue,
  showName,
  contentType,
  moreCount,
  membersOnly,
  onOpen,
  previewOnHover = false,
}: {
  postId: string;
  audio: FeedAudio;
  audioIndex: number;
  queue: { itemId: string; audio: FeedAudio }[];
  showName?: string;
  contentType: AudioFeedContentType;
  moreCount: number;
  membersOnly?: boolean;
  /** Opens the post viewer on this clip. Inline playback is used when the viewer stays closed. */
  onOpen?: () => void;
  /** Play this clip while the pointer is over it, on posts that also contain video. */
  previewOnHover?: boolean;
}) {
  const itemId = `${postId}:audio:${audioIndex}`;
  const { isActive, playing, activateAndToggle } = useAudioPlaybackItem(itemId, audio);
  const isPlaying = isActive && playing && !onOpen;
  const cover = audio.thumbnail?.url;
  const previewRef = useRef<HTMLAudioElement>(null);
  const previewTimer = useRef(0);
  const [previewing, setPreviewing] = useState(false);
  const muted = useFeedPreviewMuted();

  useEffect(() => {
    if (previewRef.current) previewRef.current.muted = muted;
  }, [muted]);

  const trimStart = audio.trim_start ?? 0;
  const trimEnd = audio.trim_end ?? null;
  const interactive = !membersOnly && (Boolean(onOpen) || Boolean(audio.audio_url));
  const label = onOpen
    ? `View ${audio.title}`
    : isPlaying
      ? `Pause ${audio.title}`
      : `Play ${audio.title}`;
  const stopPreview = useCallback(() => {
    window.clearTimeout(previewTimer.current);
    setPreviewing(false);
    const clip = previewRef.current;
    if (activeClipPreview?.stop === stopPreview) activeClipPreview = null;
    if (!clip) return;
    clip.pause();
    if (clip.readyState >= 1 && Math.abs(clip.currentTime - trimStart) > 0.05) {
      clip.currentTime = trimStart;
    }
  }, [trimStart]);

  useEffect(() => {
    if (!previewOnHover || !audio.audio_url || membersOnly) return;
    const clip = previewRef.current;
    const parent = clip?.parentElement;
    if (!clip || !parent) return;

    const begin = () => {
      if (activeClipPreview?.stop !== stopPreview) return;
      setPreviewing(true);
      const playFromStart = () => {
        if (activeClipPreview?.stop !== stopPreview) return;
        clip.currentTime = trimStart;
        clip.muted = getFeedPreviewMuted();
        void clip.play().catch(() => setPreviewing(false));
      };
      if (clip.readyState >= 2) playFromStart();
      else clip.addEventListener("loadeddata", playFromStart, { once: true });
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      window.clearTimeout(previewTimer.current);
      if (activeClipPreview && activeClipPreview.stop !== stopPreview) activeClipPreview.stop();
      activeClipPreview = { stop: stopPreview };
      previewTimer.current = window.setTimeout(begin, 180);
    };

    parent.addEventListener("pointerenter", onEnter);
    parent.addEventListener("pointerleave", stopPreview);
    return () => {
      parent.removeEventListener("pointerenter", onEnter);
      parent.removeEventListener("pointerleave", stopPreview);
      stopPreview();
    };
  }, [audio.audio_url, membersOnly, previewOnHover, stopPreview, trimStart]);

  const activate = () => {
    stopPreview();
    if (onOpen) {
      onOpen();
      return;
    }
    activateAndToggle(itemId, audio, { showName, contentType, queue });
  };

  return (
    <div
      className={`post-media__cell post-media__cell--audio${previewing ? " is-previewing" : ""}`}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? (moreCount ? `${label}, plus ${moreCount} more` : label) : undefined}
      onClick={interactive ? activate : undefined}
      onKeyDown={
        interactive
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activate();
              }
            }
          : undefined
      }
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" />
      ) : (
        <span className="post-media__audio-fallback" />
      )}
      {previewOnHover && audio.audio_url ? (
        <audio
          ref={previewRef}
          src={audio.audio_url}
          preload="none"
          muted={muted}
          aria-hidden="true"
          onTimeUpdate={(event) => {
            if (trimEnd == null || !previewing) return;
            if (event.currentTarget.currentTime >= trimEnd) stopPreview();
          }}
        />
      ) : null}
      {previewOnHover && audio.audio_url ? (
        <MediaMuteButton muted={muted} onToggle={() => setFeedPreviewMuted(!getFeedPreviewMuted())} />
      ) : null}
      {moreCount === 0 && !membersOnly ? (
        <MediaCaptionButton
          id={itemId}
          label={audio.title || "Audio"}
          solo={!(previewOnHover && audio.audio_url)}
        />
      ) : null}
      {previewing ? <AudioWaveform /> : null}
      {moreCount ? (
        <span className="media-mosaic__more" aria-hidden="true">
          +{moreCount}
        </span>
      ) : null}
    </div>
  );
}

function MediaMosaic({
  items,
  audios = [],
  postId = "",
  showName,
  contentType = "audio",
  membersOnly,
  onOpenMedia,
  onOpenAudio,
}: {
  items: FeedMediaItem[];
  audios?: FeedAudio[];
  postId?: string;
  showName?: string;
  contentType?: AudioFeedContentType;
  membersOnly?: boolean;
  onOpenMedia?: (index?: number) => void;
  /** Index is the clip's place in the post's full audio list. */
  onOpenAudio?: (audioIndex: number) => void;
}) {
  const total = items.length + audios.length;
  const layout = mosaicLayout(total);
  const entries = collageEntries(items, audios, layout.visible);
  const hidden = Math.max(0, total - entries.length);
  const mediaInteractive = !membersOnly && Boolean(onOpenMedia);
  const queue = audios.map((audio, audioIndex) => ({
    itemId: `${postId}:audio:${audioIndex}`,
    audio,
  }));
  const previewAudio = audios.length > 0 && items.some((item) => item.type === "video");

  return (
    <div
      className={`post-media post-media--collage post-media--mosaic ${layout.className}${
        membersOnly ? " post-media--subscriber-locked" : ""
      }`}
    >
      {entries.map((entry, index) => {
        const moreCount = index === entries.length - 1 ? hidden : 0;
        if (entry.kind === "audio") {
          return (
            <MosaicAudioCell
              key={`${postId}-audio-${entry.audioIndex}`}
              postId={postId}
              audio={entry.audio}
              audioIndex={entry.audioIndex}
              queue={queue}
              showName={showName}
              contentType={contentType}
              moreCount={moreCount}
              membersOnly={membersOnly}
              onOpen={onOpenAudio ? () => onOpenAudio(entry.audioIndex) : undefined}
              previewOnHover={previewAudio && moreCount === 0}
            />
          );
        }

        const item = entry.item;
        const isVideo = item.type === "video";
        const thumbnail = isVideo ? item.poster : item.url;
        const label = `${isVideo ? "Play video" : "View photo"} ${entry.mediaIndex + 1} of ${items.length}`;
        return (
          <div
            key={`${item.url}-${entry.mediaIndex}`}
            className={`post-media__cell${isVideo ? " post-media__cell--video" : ""}`}
            role={mediaInteractive ? "button" : undefined}
            tabIndex={mediaInteractive ? 0 : undefined}
            aria-label={mediaInteractive ? (moreCount ? `${label}, plus ${moreCount} more` : label) : undefined}
            onClick={mediaInteractive ? () => onOpenMedia?.(entry.mediaIndex) : undefined}
            onKeyDown={
              mediaInteractive
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenMedia?.(entry.mediaIndex);
                    }
                  }
                : undefined
            }
          >
            {thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbnail} alt={item.alt} />
            ) : null}
            {isVideo && !membersOnly && !moreCount ? (
              <MutedHoverVideo
                src={item.url}
                start={item.trim?.start ?? 0}
                end={item.trim?.end ?? null}
                overlay={Boolean(thumbnail)}
                captionId={`${postId}:video:${entry.mediaIndex}`}
                captionLabel={item.alt || "Video"}
              />
            ) : null}
            {moreCount ? (
              <span className="media-mosaic__more" aria-hidden="true">
                +{moreCount}
              </span>
            ) : null}
          </div>
        );
      })}
      {membersOnly ? <SubscriberMediaLock /> : null}
    </div>
  );
}

function PostMedia({
  media,
  membersOnly,
  onOpenMedia,
}: {
  media: NonNullable<FeedItem["media"]>;
  membersOnly?: boolean;
  onOpenMedia?: (index?: number) => void;
}) {
  const showVideo = isPlayableVideoMedia(media, membersOnly);
  const canOpen = Boolean(onOpenMedia);
  const poster = media.images[0] ?? null;
  const singleTrim = media.items?.length === 1 ? media.items[0].trim : undefined;
  const videoSrc = media.video_url || SAMPLE_FEED_VIDEO_URL;
  const hasVisual = media.images.length > 0 || Boolean(media.video_url);

  if (media.items && media.items.length > 1) {
    return <MediaMosaic items={media.items} membersOnly={membersOnly} onOpenMedia={onOpenMedia} />;
  }

  if (!hasVisual) return null;

  if (media.type === "collage" && media.images.length > 1) {
    const collageClass =
      media.images.length >= 3
        ? "post-media post-media--collage post-media--collage-3"
        : "post-media post-media--collage";

    return (
      <div
        className={`${collageClass}${membersOnly ? " post-media--subscriber-locked" : ""}${
          !membersOnly && canOpen ? " post-media--collage-video" : ""
        }`}
      >
        {media.images.map((image, index) => (
          <div
            key={image.url}
            className={`post-media__cell${index === 0 ? " post-media__cell--main" : ""}`}
            role={!membersOnly && canOpen ? "button" : undefined}
            tabIndex={!membersOnly && canOpen ? 0 : undefined}
            aria-label={
              !membersOnly && canOpen
                ? showVideo
                  ? `Play video ${index + 1}`
                  : `View photo ${index + 1}`
                : undefined
            }
            onClick={
              !membersOnly && onOpenMedia
                ? () => {
                    onOpenMedia(index);
                  }
                : undefined
            }
            onKeyDown={
              !membersOnly && onOpenMedia
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onOpenMedia(index);
                    }
                  }
                : undefined
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.url} alt={image.alt} />
          </div>
        ))}
        {membersOnly ? <SubscriberMediaLock /> : null}
      </div>
    );
  }

  if (!poster && !media.video_url) return null;

  if (showVideo && onOpenMedia) {
    return (
      <div
        className="post-media post-media--video"
        role="button"
        tabIndex={0}
        aria-label="Play video"
        onClick={() => onOpenMedia(0)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenMedia(0);
          }
        }}
      >
        <MutedHoverVideo
          src={videoSrc}
          poster={poster?.url}
          start={singleTrim?.start ?? 0}
          end={singleTrim?.end ?? null}
          captionId={`video:${videoSrc}`}
          captionLabel={poster?.alt || "Video"}
        />
      </div>
    );
  }

  if (!poster) {
    return (
      <div className={`post-media post-media--video${membersOnly ? " post-media--subscriber-locked" : ""}`}>
        {membersOnly ? (
          <>
            <div className="post-media__inner" />
            <SubscriberMediaLock />
          </>
        ) : (
          <MutedHoverVideo
            src={videoSrc}
            start={singleTrim?.start ?? 0}
            end={singleTrim?.end ?? null}
            captionId={`video:${videoSrc}`}
            captionLabel="Video"
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`post-media${membersOnly ? " post-media--subscriber-locked" : ""}${
        !membersOnly && canOpen ? " post-media--photo" : ""
      }`}
      role={!membersOnly && canOpen ? "button" : undefined}
      tabIndex={!membersOnly && canOpen ? 0 : undefined}
      aria-label={!membersOnly && canOpen ? "View photo" : undefined}
      onClick={
        !membersOnly && onOpenMedia
          ? () => {
              onOpenMedia(0);
            }
          : undefined
      }
      onKeyDown={
        !membersOnly && onOpenMedia
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpenMedia(0);
              }
            }
          : undefined
      }
    >
      {membersOnly ? (
        <div className="post-media__inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster.url} alt={poster.alt} />
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster.url} alt={poster.alt} />
        </>
      )}
      {membersOnly ? <SubscriberMediaLock /> : null}
    </div>
  );
}

function formatCommentCount(value: number): string {
  if (value >= 10_000) return formatCount(value);
  return value.toLocaleString();
}

type FeedPostProps = {
  item: FeedItem;
  following?: boolean;
  onFollowingChange?: (next: boolean) => void;
  hideFollow?: boolean;
  onBookmarkChange?: (saved: boolean) => void;
};

export default function FeedPost({
  item,
  following,
  onFollowingChange,
  hideFollow = false,
  onBookmarkChange,
}: FeedPostProps) {
  const router = useRouter();
  const { author } = item;
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [localFollowing, setLocalFollowing] = useState(item.relationship.following);
  const [reaction, setReaction] = useState<FeedReactionId | null>(null);
  const [bookmarked, setBookmarked] = useState(Boolean(item.bookmarked));
  const [bookmarkBusy, setBookmarkBusy] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerMode, setViewerMode] = useState<"media" | "comments">("media");
  const [videoIndex, setVideoIndex] = useState(0);
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const deleteDialogRef = useRef<HTMLDivElement | null>(null);
  const isOwnPost = Boolean(item.is_own);
  const { firstName, verified } = useFeedSession();
  const [editOpen, setEditOpen] = useState(false);
  const audioClips = item.audios?.length ? item.audios : item.audio ? [item.audio] : [];
  const visualItems = visualMediaItems(item.media);
  const foldAudioIntoCollage = audioClips.length > 0 && (visualItems.length > 0 || audioClips.length > 1);

  useEffect(() => {
    setLocalFollowing(item.relationship.following);
  }, [item.id, item.relationship.following]);

  useEffect(() => {
    setBookmarked(Boolean(item.bookmarked));
  }, [item.id, item.bookmarked]);

  useEffect(() => {
    if (!menuOpen && !moreOpen) return;

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null;
      if (!target || toolsRef.current?.contains(target)) return;
      setMenuOpen(false);
      setMoreOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, moreOpen]);

  useEffect(() => {
    if (!deleteConfirmOpen) return;
    deleteDialogRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !actionBusy) {
        setDeleteConfirmOpen(false);
        setActionError(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [deleteConfirmOpen, actionBusy]);

  if (hidden) return null;

  async function removeFromFeed() {
    setActionBusy(true);
    setActionError(null);
    try {
      const response = await fetch("/api/feed/posts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: item.id }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Unable to remove this post from your feed.");
      }
      setMenuOpen(false);
      setHidden(true);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to remove this post from your feed.");
      setActionBusy(false);
    }
  }

  async function toggleBookmark() {
    if (bookmarkBusy) return;
    const next = !bookmarked;
    setBookmarked(next);
    setBookmarkBusy(true);
    try {
      const response = await fetch("/api/feed/bookmarks", {
        method: next ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: item.id }),
      });
      if (!response.ok) {
        setBookmarked(!next);
        return;
      }
      onBookmarkChange?.(next);
    } catch {
      setBookmarked(!next);
    } finally {
      setBookmarkBusy(false);
    }
  }

  async function confirmDeletePost() {
    setActionBusy(true);
    setActionError(null);
    try {
      const response = await fetch("/api/feed/posts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId: item.id }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "Unable to delete this post.");
      }
      setDeleteConfirmOpen(false);
      setHidden(true);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to delete this post.");
      setActionBusy(false);
    }
  }

  const handle = author.handle.startsWith("@") ? author.handle : `@${author.handle}`;
  const profileSlug = resolveAuthorProfileSlug(author.handle, author.slug);
  const creatorSlug = profileSlug;
  const isFollowing = following ?? localFollowing;
  const showFollow = !hideFollow && !isOwnPost;
  const canOpenMedia = item.media ? canOpenMediaViewer(item.media, item.members_only) : false;
  const playableVideo = item.media ? isPlayableVideoMedia(item.media, item.members_only) : false;
  // Must match the viewer's visual slides so an audio tile opens on that clip.
  const viewerVisualCount = item.media?.items?.length
    ? item.media.items.length
    : playableVideo
      ? Math.max(item.media?.images.length ?? 0, 1)
      : visualItems.length;
  const canOpenComments = !item.members_only;
  const openMedia = (index = 0) => {
    setVideoIndex(index);
    setViewerMode("media");
    setViewerOpen(true);
  };
  const openComments = () => {
    setVideoIndex(0);
    setViewerMode("comments");
    setViewerOpen(true);
  };

  const avatar = (
    <div
      className="post-head__avatar"
      style={{ "--story-color": author.avatar_color } as React.CSSProperties}
      aria-hidden="true"
    >
      {author.avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={author.avatar_url} alt="" />
      ) : (
        author.avatar_initials
      )}
    </div>
  );

  const name = <strong className="post-head__name">{author.name}</strong>;
  const context = formatPostContext(item.media);
  const displayTags = visiblePostTags(item.text, item.tags);

  return (
    <article className="post post--simple">
      <div className="post-head">
        <div className="post-head__author">
          {profileSlug ? (
            <Link href={`/feed/profile/${profileSlug}`} className="post-head__profile-link">
              {avatar}
            </Link>
          ) : (
            avatar
          )}
          <div className="post-head__identity">
            <div className="post-head__name-row">
              {profileSlug ? (
                <Link href={`/feed/profile/${profileSlug}`} className="post-head__profile-link post-head__profile-link--name">
                  {name}
                </Link>
              ) : (
                name
              )}
              {context}
              {item.relationship.subscribed ? (
                <span
                  className="post-head__badge post-head__badge--subscribed post-head__badge--icon-only"
                  title="Subscribed"
                  aria-label="Subscribed"
                >
                  <span className="post-head__badge-icon">{crownSvg}</span>
                </span>
              ) : null}
              {author.verified ? (
                <span className="post-head__badge">
                  <svg className="post-head__badge-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z" />
                  </svg>
                  Verified
                </span>
              ) : null}
              {showFollow ? (
                <FollowButton
                  following={isFollowing}
                  onFollowingChange={(next) => {
                    if (onFollowingChange) {
                      onFollowingChange(next);
                      return;
                    }
                    setLocalFollowing(next);
                  }}
                  creatorSlug={creatorSlug}
                  className="post-head__follow"
                  name={author.name}
                />
              ) : null}
            </div>
            <div className="post-head__meta-line">
              <span className="post-head__handle">{handle}</span>
              <span className="post-head__meta-dot" aria-hidden="true">
                ·
              </span>
              <time className="post-head__time">{item.posted_ago}</time>
              <span className="post-head__meta-dot" aria-hidden="true">
                ·
              </span>
              <span className="post-head__globe">{globeSvg}</span>
            </div>
          </div>
        </div>
        <div className="post-head__tools" ref={toolsRef}>
          <button
            type="button"
            className="more"
            aria-label="More options"
            aria-haspopup={isOwnPost ? "menu" : undefined}
            aria-expanded={isOwnPost ? moreOpen : undefined}
            disabled={actionBusy}
            onClick={() => {
              if (!isOwnPost) return;
              setActionError(null);
              setMenuOpen(false);
              setMoreOpen((open) => !open);
            }}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.75" />
              <circle cx="12" cy="12" r="1.75" />
              <circle cx="19" cy="12" r="1.75" />
            </svg>
          </button>
          <button
            type="button"
            className="post-head__close"
            aria-label="Close post options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            disabled={actionBusy}
            onClick={() => {
              setActionError(null);
              setMoreOpen(false);
              setMenuOpen((open) => !open);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
          {moreOpen && isOwnPost ? (
            <div className="post-head__close-menu" role="menu" aria-label="More options">
              <button
                type="button"
                className="post-head__close-menu-item"
                role="menuitem"
                disabled={actionBusy}
                onClick={() => {
                  setMoreOpen(false);
                  setActionError(null);
                  setEditOpen(true);
                }}
              >
                Edit post
              </button>
            </div>
          ) : null}
          {menuOpen ? (
            <div className="post-head__close-menu" role="menu" aria-label="Post options">
              {isOwnPost ? (
                <button
                  type="button"
                  className="post-head__close-menu-item post-head__close-menu-item--danger"
                  role="menuitem"
                  disabled={actionBusy}
                  onClick={() => {
                    setMenuOpen(false);
                    setActionError(null);
                    setDeleteConfirmOpen(true);
                  }}
                >
                  Delete my post completely
                </button>
              ) : (
                <button
                  type="button"
                  className="post-head__close-menu-item"
                  role="menuitem"
                  disabled={actionBusy}
                  onClick={() => void removeFromFeed()}
                >
                  Remove this post from my feed
                </button>
              )}
              {actionError && !deleteConfirmOpen ? (
                <p className="post-head__close-menu-error" role="alert">
                  {actionError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="post__body">
        {displayTags.length > 0 ? (
          <div className="post-tags">
            {displayTags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
        {item.text ? (
          <p>
            <PostText text={item.text} />
          </p>
        ) : null}
        {foldAudioIntoCollage ? (
          <MediaMosaic
            items={visualItems}
            audios={audioClips}
            postId={item.id}
            showName={item.author.name}
            contentType={resolveAudioContentType(item.tags)}
            membersOnly={item.members_only}
            onOpenMedia={canOpenMedia ? openMedia : undefined}
            onOpenAudio={
              canOpenMedia
                ? (audioIndex) => openMedia(viewerVisualCount + audioIndex)
                : undefined
            }
          />
        ) : (
          <>
            {audioClips.length === 1 ? (
              <AudioFeedPlayer
                itemId={item.id}
                audio={audioClips[0]}
                showName={item.author.name}
                contentType={resolveAudioContentType(item.tags)}
              />
            ) : null}
            {item.media ? (
              <PostMedia
                media={item.media}
                membersOnly={item.members_only}
                onOpenMedia={canOpenMedia ? openMedia : undefined}
              />
            ) : null}
          </>
        )}
      </div>

      <div className="post-footer">
        <div className="post-actions post-actions--engage" role="group" aria-label="Post actions">
          <FeedReactionButton
            count={item.engagement.likes}
            reaction={reaction}
            onReactionChange={setReaction}
          />
          <button
            type="button"
            className="post-action post-action--comment"
            aria-label="Comment"
            onClick={canOpenComments ? openComments : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span className="post-action__count">{formatCommentCount(item.engagement.comments)}</span>
          </button>
          <button
            type="button"
            className="post-action post-action--share"
            aria-label="Share"
            onClick={() => router.push(`/feed/post/${encodeURIComponent(item.id)}/share`)}
          >
            <ShareIcon />
          </button>
          <button
            type="button"
            className={`post-action post-action--save${bookmarked ? " is-saved" : ""}`}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
            aria-pressed={bookmarked}
            disabled={bookmarkBusy}
            onClick={() => void toggleBookmark()}
          >
            <svg
              viewBox="0 0 24 24"
              fill={bookmarked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
        </div>
      </div>

      {canOpenComments || canOpenMedia ? (
        <FeedVideoViewer
          item={item}
          slides={item.media?.images ?? []}
          items={item.media?.items}
          initialIndex={videoIndex}
          open={viewerOpen}
          mode={viewerMode}
          videoSrc={
            playableVideo ? item.media?.video_url || SAMPLE_FEED_VIDEO_URL : null
          }
          onClose={() => setViewerOpen(false)}
        />
      ) : null}

      {deleteConfirmOpen ? (
        <div
          className="modal-backdrop is-open"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`delete-post-title-${item.id}`}
          onClick={(event) => {
            if (event.target === event.currentTarget && !actionBusy) {
              setDeleteConfirmOpen(false);
              setActionError(null);
            }
          }}
        >
          <div className="modal post-delete-modal text-center" ref={deleteDialogRef} tabIndex={-1}>
            <h2 id={`delete-post-title-${item.id}`}>Delete this post?</h2>
            <p className="subtitle mt-4">
              Delete this post completely from INRCLIQ? This removes it for everyone and can’t be undone.
            </p>
            {actionError ? (
              <p className="post-delete-modal__error mt-4" role="alert">
                {actionError}
              </p>
            ) : null}
            <button
              type="button"
              className="btn btn--primary mt-8"
              onClick={() => void confirmDeletePost()}
              disabled={actionBusy}
            >
              {actionBusy ? "Deleting…" : "Yes, delete my post"}
            </button>
            <button
              type="button"
              className="btn btn--outline-info mt-3"
              onClick={() => {
                setDeleteConfirmOpen(false);
                setActionError(null);
              }}
              disabled={actionBusy}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {editOpen && isOwnPost ? (
        <EditPostModal
          item={item}
          firstName={firstName}
          verified={verified}
          onClose={() => setEditOpen(false)}
        />
      ) : null}
    </article>
  );
}
