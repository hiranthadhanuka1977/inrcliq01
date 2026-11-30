import { redirect } from "next/navigation";
import AccountSettingsView from "@/components/feed/account/AccountSettingsView";
import LeftNav from "@/components/feed/LeftNav";
import MobileNav from "@/components/feed/MobileNav";
import { getAccountProfile } from "@/lib/feed/account-profile";
import { getFamilyCircleSettingsState } from "@/lib/guardian/family-circle-settings";
import { getSessionUser } from "@/lib/session";

export const metadata = {
  title: "Settings · INRCLIQ",
};

export default async function AccountSettingsPage() {
  const [profile, user] = await Promise.all([getAccountProfile(), getSessionUser()]);
  if (!profile || !user) redirect("/");

  const familyCircle =
    profile.accountType === "MINOR" ? null : await getFamilyCircleSettingsState(user);

  return (
    <div className="app-shell">
      <LeftNav firstName={profile.firstName} />
      <AccountSettingsView email={profile.email} familyCircle={familyCircle} />
      <MobileNav />
    </div>
  );
}
