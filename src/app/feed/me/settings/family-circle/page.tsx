import { redirect } from "next/navigation";
import FamilyCircleIntroView from "@/components/feed/account/FamilyCircleIntroView";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import { getAccountProfile } from "@/lib/feed/account-profile";
import { getFamilyCircleSettingsState } from "@/lib/guardian/family-circle-settings";
import { getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Family Circle · Settings · INRCLIQ",
};

export default async function FamilyCircleSettingsPage({
  searchParams,
}: {
  searchParams?: Promise<{ enable?: string }>;
}) {
  const [profile, user, params] = await Promise.all([
    getAccountProfile(),
    getSessionUser(),
    searchParams ?? Promise.resolve({} as { enable?: string }),
  ]);
  if (!profile || !user) redirect("/");
  if (profile.accountType === "MINOR") redirect("/feed/me/settings");

  const state = await getFamilyCircleSettingsState(user);

  return (
    <div className="app-shell">
      <LeftNav firstName={profile.firstName} />
      <FamilyCircleIntroView initialState={state} autoEnable={params.enable === "1"} />
      <MobileNav />
    </div>
  );
}
