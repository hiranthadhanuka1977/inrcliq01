import Link from "next/link";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import PageBodyClass from "@/components/feed/PageBodyClass";
import ProfilePopularPosts from "@/components/feed/profile/ProfilePopularPosts";
import type { ProfilePopularPost } from "@/types/feed/profile";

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
            <section className="profile-directory popular-posts-page" aria-labelledby="popular-posts-page-title">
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
                <ProfilePopularPosts posts={posts} slug={slug} variant="list" />
              )}
            </section>
          </div>
        </main>
        <MobileNav />
      </div>
    </>
  );
}
