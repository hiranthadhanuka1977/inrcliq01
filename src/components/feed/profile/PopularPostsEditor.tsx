"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import PageBodyClass from "@/components/feed/PageBodyClass";
import type { PopularPostMarks } from "@/components/feed/profile/PopularPostsListView";
import type { ProfilePopularPost } from "@/types/feed/profile";

const FEATURED_LIMIT = 3;

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.2 2.2c.4 2.8-.4 4.6-1.6 6.2-1 1.3-1.5 2.2-1.3 3.4.2.8.8 1.4 1.6 1.6.3-1.3.9-2.2 1.8-3.2.4 2.6-.2 4.6-1.6 6.2-1.6 1.8-4.1 2.8-6.6 2.4 1.8 2.6 5 4 8.3 3.4 4-.8 6.8-4.4 6.8-8.4 0-2.4-1-4.2-2.2-6-.6 1.5-1.5 2.4-2.4 2.4-.2-2.4-.8-4.6-2.8-8z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.6l2.5 6.3 6.8.6-5.2 4.4 1.6 6.6L12 17.8 6.3 20.5l1.6-6.6L2.7 9.5l6.8-.6L12 2.6z" />
    </svg>
  );
}

function samePost(post: ProfilePopularPost, id: string | null, title: string | null) {
  if (id && post.id === id) return true;
  return Boolean(title && post.title === title);
}

function GripIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="7" r="1.4" />
      <circle cx="15" cy="7" r="1.4" />
      <circle cx="9" cy="12" r="1.4" />
      <circle cx="15" cy="12" r="1.4" />
      <circle cx="9" cy="17" r="1.4" />
      <circle cx="15" cy="17" r="1.4" />
    </svg>
  );
}

export default function PopularPostsEditor({
  slug,
  name,
  handle,
  posts: initialPosts,
  selectedIds,
  marks = null,
}: {
  slug: string;
  name: string;
  handle: string;
  posts: ProfilePopularPost[];
  selectedIds: string[];
  marks?: PopularPostMarks | null;
}) {
  const router = useRouter();
  const dragId = useRef<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [posts, setPosts] = useState(initialPosts.filter((post): post is ProfilePopularPost & { id: string } => Boolean(post.id)));
  const [selected, setSelected] = useState(() => new Set(selectedIds));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedCount = posts.filter((post) => selected.has(post.id)).length;
  const atLimit = selectedCount >= FEATURED_LIMIT;

  function move(id: string, direction: -1 | 1) {
    setPosts((current) => {
      const index = current.findIndex((post) => post.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = current.slice();
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setMessage("");
  }

  function reorder(fromId: string, overId: string) {
    if (!fromId || fromId === overId) return;
    setPosts((current) => {
      const from = current.findIndex((post) => post.id === fromId);
      const to = current.findIndex((post) => post.id === overId);
      if (from < 0 || to < 0 || from === to) return current;
      const next = current.slice();
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setMessage("");
  }

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
        return next;
      }
      if (next.size >= FEATURED_LIMIT) return current;
      next.add(id);
      return next;
    });
    setMessage("");
    setError("");
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const ids = posts.filter((post) => selected.has(post.id)).map((post) => post.id);
    if (ids.length === 0) {
      setError("Choose at least one post to show on your profile.");
      return;
    }
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/feed/profile/popular-posts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error || "Could not save your popular posts.");
        return;
      }
      setMessage("Saved. These posts now show on your profile.");
      router.refresh();
    } catch {
      setError("Could not save your popular posts.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <PageBodyClass pageClass="page-profile" />
      <div className="app-shell page-profile">
        <LeftNav />
        <main className="main-content profile-page" id="main">
          <div className="profile-page__inner">
            <section className="popular-posts-page popular-posts-editor" aria-labelledby="popular-posts-editor-title">
              <Link href={`/feed/profile/${slug}`} className="profile-directory__back">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
                {name}
              </Link>
              <h1 id="popular-posts-editor-title">Popular posts</h1>
              <p className="profile-directory__handle">{handle}</p>
              <p className="popular-posts-editor__intro">
                {posts.length === 0
                  ? "Post something first. Your most popular posts will show up here, and you can pick three for your profile."
                  : `These are your ${posts.length === 1 ? "most popular post" : `${posts.length} most popular posts`}. Check up to ${FEATURED_LIMIT} to show on your profile, and drag to set their order.`}
              </p>

              {posts.length > 0 ? (
                <form onSubmit={onSubmit}>
                  <p className="popular-posts-editor__count" aria-live="polite">
                    {selectedCount} of {FEATURED_LIMIT} selected
                    {atLimit ? ". Uncheck one to choose a different post." : ""}
                  </p>
                  <ul className="popular-yt">
                    {posts.map((post, index) => {
                      const checked = selected.has(post.id);
                      const trending = marks ? samePost(post, marks.trendingId, marks.trendingTitle) : false;
                      const top = marks ? samePost(post, marks.topId, marks.topTitle) : false;
                      const stats = [
                        `${post.likes} likes`,
                        `${post.comments} comments`,
                        post.shares ? `${post.shares} shares` : null,
                        post.posted_ago,
                      ].filter((part): part is string => Boolean(part));
                      return (
                        <li
                          key={post.id}
                          className={`popular-edit__item${checked ? " is-selected" : ""}${overId === post.id ? " is-drop-target" : ""}`}
                          onDragOver={(event) => {
                            event.preventDefault();
                            if (dragId.current && dragId.current !== post.id) setOverId(post.id);
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            if (dragId.current) reorder(dragId.current, post.id);
                            dragId.current = null;
                            setOverId(null);
                          }}
                        >
                          <article className="popular-yt__card">
                            <span className={`popular-yt__thumb${post.image ? "" : " is-empty"}`}>
                              {post.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={post.image} alt="" width={640} height={360} />
                              ) : (
                                <span className="popular-yt__empty" aria-hidden="true">
                                  <svg viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </span>
                              )}
                              {post.members_only ? <span className="popular-yt__badge">Members</span> : null}
                              {post.has_video && !post.members_only ? <span className="popular-yt__time">Video</span> : null}
                              {trending || top ? (
                                <span className="popular-yt__marks">
                                  {trending ? (
                                    <span className="popular-yt__mark popular-yt__mark--trending" aria-label="Trending">
                                      <FlameIcon />
                                    </span>
                                  ) : null}
                                  {top ? (
                                    <span className="popular-yt__mark popular-yt__mark--top" aria-label="Top">
                                      <StarIcon />
                                    </span>
                                  ) : null}
                                </span>
                              ) : null}
                            </span>
                            <span className="popular-yt__body">
                              <span className="popular-yt__title">{post.title}</span>
                              <span className="popular-yt__summary">
                                {trending ? (
                                  <span className="popular-yt__pill popular-yt__pill--trending" aria-label="Trending">
                                    <FlameIcon />
                                  </span>
                                ) : null}
                                {top ? (
                                  <span className="popular-yt__pill popular-yt__pill--top" aria-label="Top">
                                    <StarIcon />
                                  </span>
                                ) : null}
                                <span>{stats.join(" · ")}</span>
                              </span>
                              <span className="popular-edit__bar">
                                <label className="popular-edit__check">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={!checked && atLimit}
                                    onChange={() => toggle(post.id)}
                                  />
                                  <span className="sr-only">{`Show “${post.title}” on your profile`}</span>
                                </label>
                                <span
                                  className="popular-edit__handle"
                                  draggable
                                  aria-label={`Drag to reorder “${post.title}”`}
                                  onDragStart={(event) => {
                                    dragId.current = post.id;
                                    event.dataTransfer.effectAllowed = "move";
                                    event.dataTransfer.setData("text/plain", post.id);
                                  }}
                                  onDragEnd={() => {
                                    dragId.current = null;
                                    setOverId(null);
                                  }}
                                >
                                  <GripIcon />
                                </span>
                                <span className="popular-edit__move">
                                  <button
                                    type="button"
                                    aria-label={`Move “${post.title}” up`}
                                    disabled={index === 0}
                                    onClick={() => move(post.id, -1)}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Move “${post.title}” down`}
                                    disabled={index === posts.length - 1}
                                    onClick={() => move(post.id, 1)}
                                  >
                                    ↓
                                  </button>
                                </span>
                              </span>
                            </span>
                          </article>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="popular-posts-editor__actions">
                    <button className="btn btn--primary" type="submit" disabled={pending || selectedCount === 0}>
                      {pending ? "Saving…" : "Save"}
                    </button>
                    {error ? (
                      <p className="popular-posts-editor__error" role="alert">
                        {error}
                      </p>
                    ) : null}
                    {message ? (
                      <p className="popular-posts-editor__saved" role="status">
                        {message}{" "}
                        <Link href={`/feed/profile/${slug}`}>View profile</Link>
                      </p>
                    ) : null}
                  </div>
                </form>
              ) : null}
            </section>
          </div>
        </main>
        <MobileNav />
      </div>
    </>
  );
}
