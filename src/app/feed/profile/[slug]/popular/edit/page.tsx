import { redirect } from "next/navigation";
import PopularPostsEditor from "@/components/feed/profile/PopularPostsEditor";
import ProfileUnavailableView from "@/components/feed/profile/ProfileUnavailableView";
import { getOwnerPopularInsights, getPopularPostBundle, getProfileData } from "@/lib/feed/profile";

interface PopularPostsEditPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PopularPostsEditPageProps) {
  const { slug } = await params;
  const profile = await getProfileData(slug);
  if (!profile) return { title: "Popular posts · INRCLIQ" };
  return { title: `Choose popular posts · ${profile.name} · INRCLIQ` };
}

export default async function PopularPostsEditPage({ params }: PopularPostsEditPageProps) {
  const { slug } = await params;
  const profile = await getProfileData(slug);
  if (!profile) return <ProfileUnavailableView />;
  if (!profile.is_own) redirect(`/feed/profile/${profile.slug}/popular`);

  const [bundle, marks] = await Promise.all([
    getPopularPostBundle(profile.slug).catch((error) => {
      console.error("Popular posts editor failed", error);
      return null;
    }),
    getOwnerPopularInsights(profile.slug).catch((error) => {
      console.error("Popular posts editor marks failed", error);
      return null;
    }),
  ]);

  return (
    <PopularPostsEditor
      slug={profile.slug}
      name={profile.name}
      handle={profile.handle}
      posts={bundle?.editorPosts ?? []}
      selectedIds={bundle?.selectedIds ?? []}
      marks={marks}
    />
  );
}
