import Link from "next/link";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import PageBodyClass from "@/components/feed/PageBodyClass";
import type { ProfilePopularPost } from "@/types/feed/profile";

function PopularPostTile({ post }: { post: ProfilePopularPost }) {
  const meta = `${post.likes} likes · ${post.posted_ago}`;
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
      </span>
      <span className="popular-yt__body">
        <span className="popular-yt__title">{post.title}</span>
        <span className="popular-yt__meta">{meta}</span>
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
}: {
  slug: string;
  name: string;
  handle: string;
  posts: ProfilePopularPost[];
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
                      <PopularPostTile post={post} />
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
