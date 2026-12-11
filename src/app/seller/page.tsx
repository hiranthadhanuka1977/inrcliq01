import { SellerDashboard } from "@/components/seller/SellerDashboard";
import { SellerVerifyMarketingView } from "@/components/seller/SellerVerifyMarketingView";
import { hasCompletedAdultIdentity } from "@/lib/auth/adult-identity";
import { getCreatorCollectionRaw } from "@/lib/feed/collection";
import { getSessionUser } from "@/lib/session";
import { listSellerBookings } from "@/lib/seller/bookings";
import {
  getCollectionSummaryStats,
  getServiceRequestsSummaryStats,
} from "@/lib/seller/dashboard-stats";
import { countInboundFollowersForUser } from "@/lib/seller/follower-count";
import { getSellerIdentity } from "@/lib/seller/identity";
import { getSellerServiceRequestsConfigForUser } from "@/lib/seller/service-requests-store";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage() {
  const [user, identity] = await Promise.all([getSessionUser(), getSellerIdentity()]);
  const firstName = user?.firstName ?? identity?.displayName?.split(" ")[0] ?? null;

  if (!identity?.sellerTools) {
    const followerCount = user?.id ? await countInboundFollowersForUser(user.id) : 0;
    return (
      <SellerVerifyMarketingView
        firstName={firstName}
        followerCount={followerCount}
        identityVerified={hasCompletedAdultIdentity(user?.guardianIdentityStatus)}
      />
    );
  }

  const slug = identity.slug;

  const [collection, serviceRequestsConfig, bookings] = await Promise.all([
    getCreatorCollectionRaw(slug),
    identity.hasSpecialRequests && identity.userId
      ? getSellerServiceRequestsConfigForUser(identity.userId)
      : Promise.resolve(null),
    identity.hasSpecialRequests ? listSellerBookings(slug) : Promise.resolve([]),
  ]);

  const collectionStats = getCollectionSummaryStats(collection, slug);
  const serviceRequestsStats =
    serviceRequestsConfig != null
      ? getServiceRequestsSummaryStats(serviceRequestsConfig.content, bookings, slug)
      : null;
  const collectionStarted = collectionStats.products > 0;
  const serviceRequestsStarted =
    (serviceRequestsConfig?.content.categories.length ?? 0) > 0 || bookings.length > 0;

  return (
    <SellerDashboard
      firstName={firstName}
      membershipExpired={identity.membershipExpired}
      membershipPastDue={identity.membershipPastDue}
      hasSpecialRequests={Boolean(identity.hasSpecialRequests)}
      collectionStarted={collectionStarted}
      serviceRequestsStarted={serviceRequestsStarted}
      collectionStats={collectionStats}
      serviceRequestsStats={serviceRequestsStats}
    />
  );
}
