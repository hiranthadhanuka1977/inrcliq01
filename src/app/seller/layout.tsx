import type { Metadata } from "next";
import { SellerHeader } from "@/components/seller/SellerHeader";
import { SellerNav } from "@/components/seller/SellerNav";
import { FeedSessionProvider } from "@/context/feed/FeedSessionContext";
import { redirectIfOnboardingIncomplete } from "@/lib/auth/require-finished-onboarding";
import { getSessionNavProfile } from "@/lib/feed/session-nav-profile";
import { getSellerIdentity } from "@/lib/seller/identity";

export const metadata: Metadata = {
  title: "INRCLIQ · Seller Tools",
  description: "Manage your collection and service request setup",
};

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await redirectIfOnboardingIncomplete();
  const [navProfile, identity] = await Promise.all([
    getSessionNavProfile(),
    getSellerIdentity(),
  ]);
  const firstName =
    navProfile.firstName || identity?.displayName?.split(" ")[0] || null;
  const sellerTools = Boolean(identity?.sellerTools);
  const verified = identity ? identity.verified : navProfile.verified;

  return (
    <FeedSessionProvider
      userId={navProfile.userId}
      firstName={firstName}
      avatarUrl={navProfile.avatarUrl}
      avatarColor={navProfile.avatarColor}
      verified={verified}
      isGuardian={navProfile.isGuardian}
      showFamilyCircleNav={navProfile.showFamilyCircleNav}
      profileHref={navProfile.profileHref}
    >
      <div className="seller-path-shell feed-path-shell">
        <SellerHeader />
        <div className={`seller-shell${sellerTools ? "" : " seller-shell--marketing"}`}>
          {sellerTools ? (
            <SellerNav hasSpecialRequests={Boolean(identity?.hasSpecialRequests)} />
          ) : null}
          <div className="seller-content">{children}</div>
        </div>
      </div>
    </FeedSessionProvider>
  );
}
