import Link from "next/link";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import PageBodyClass from "@/components/feed/PageBodyClass";
import type { ProfilePopularPost } from "@/types/feed/profile";

export type PopularPostMarks = {
  trendingId: string | null;
  trendingTitle: string | null;
  topId: string | null;
  topTitle: string | null;
};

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

function PopularPostTile({
  post,
  marks,
}: {
  post: ProfilePopularPost;
  marks: PopularPostMarks | null;
}) {
  const trending = marks ? samePost(post, marks.trendingId, marks.trendingTitle) : false;
  const top = marks ? samePost(post, marks.topId, marks.topTitle) : false;
  const stats = [
    `${post.likes} likes`,
    `${post.comments} comments`,
    post.shares ? `${post.shares} shares` : null,
    post.posted_ago,
  ].filter((part): part is string => Boolean(part));
  const body = (
    <>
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
        {marks ? (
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
        ) : (
          <span className="popular-yt__meta">{`${post.likes} likes · ${post.posted_ago}`}</span>
        )}
      </span>
    </>
  );

  if (!post.id) {
    return <article className="popular-yt__card">{body}</article>;
  }

  return (
    <Link href={`/feed/post/${encodeURIComponent(post.id)}`} className="popular-yt__card">
      {body}
    </Link>
  );
}

export default function PopularPostsListView({
  slug,
  name,
  handle,
  posts,
  marks = null,
}: {
  slug: string;
  name: string;
  handle: string;
  posts: ProfilePopularPost[];
  marks?: PopularPostMarks | null;
}) {
  return (
    <>
      <PageBodyClass pageClass="page-profile" />
      <div className="app-shell page-profile">
        <LeftNav />
        <main className="main-content profile-page" id="main">
          <div className="profile-page__inner">
            <section className="popular-posts-page" aria-labelledby="popular-posts-page-title">
              <Link href={`/feed/profile/${slug}`} className="profile-directory__back">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
                </svg>
                {name}
              </Link>
              <h1 id="popular-posts-page-title">Popular posts</h1>
              <p className="profile-directory__handle">{handle}</p>
              {posts.length === 0 ? (
                <p className="profile-directory__empty">{`${name} doesn’t have popular posts yet.`}</p>
              ) : (
                <ul className="popular-yt">
                  {posts.map((post) => (
                    <li key={post.id ?? post.title}>
                      <PopularPostTile post={post} marks={marks} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </main>
        <MobileNav />
      </div>
    </>
  );
}
