import PopularPostsListView from "@/components/feed/profile/PopularPostsListView";
import ProfileUnavailableView from "@/components/feed/profile/ProfileUnavailableView";
import { getOwnerPopularInsights, getPopularPostBundle, getProfileData } from "@/lib/feed/profile";

interface PopularPostsPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PopularPostsPageProps) {
  const { slug } = await params;
  const profile = await getProfileData(slug);
  if (!profile) return { title: "Popular posts · INRCLIQ" };
  return { title: `Popular posts · ${profile.name} · INRCLIQ` };
}

export default async function PopularPostsPage({ params }: PopularPostsPageProps) {
  const { slug } = await params;
  const profile = await getProfileData(slug);
  if (!profile) return <ProfileUnavailableView />;

  const bundle = await getPopularPostBundle(profile.slug).catch((error) => {
    console.error("Popular posts page failed", error);
    return null;
  });
  const posts = bundle && bundle.listed.length > 0 ? bundle.listed : profile.popular_posts;
  const insights = profile.is_own
    ? await getOwnerPopularInsights(profile.slug).catch((error) => {
        console.error("Popular posts summary failed", error);
        return null;
      })
    : null;

  return (
    <PopularPostsListView
      slug={profile.slug}
      name={profile.name}
      handle={profile.handle}
      posts={posts}
      marks={insights}
    />
  );
}
