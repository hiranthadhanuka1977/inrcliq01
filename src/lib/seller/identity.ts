import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { SPECIAL_REQUESTS_OWNER_SLUG } from "@/lib/seller/constants";
import {
  expireCancelledMembership,
  reconcileVerifiedMembership,
  resolveSellerAccess,
} from "@/lib/seller/membership";
import { ensureSpecialRequestCatalogForUser } from "@/lib/seller/service-requests-store";

export const SELLER_MANAGEMENT_LOCKED_MESSAGE =
  "Your subscription has expired. Reactivate Seller Tools to make changes.";

export type SellerIdentity = {
  userId: string;
  slug: string;
  displayName: string;
  hasSpecialRequests: boolean;
  catalogId: string | null;
  /** Public verified badge. False while a cancelled membership is expired. */
  verified: boolean;
  /** Seller shell and left menu stay available after expiry. */
  sellerTools: boolean;
  /** False when a cancelled membership has expired or a renewal is past due. */
  canManage: boolean;
  membershipExpired: boolean;
  membershipPastDue: boolean;
};

/**
 * Resolve the logged-in seller's profile + Special Requests ownership.
 * Verified creators are auto-provisioned a blank catalog so Seller Tools
 * shows Service requests even before they configure offerings.
 */
export async function getSellerIdentity(): Promise<SellerIdentity | null> {
  const user = await getSessionUser();
  if (!user) return null;

  await reconcileVerifiedMembership(user.id);
  await expireCancelledMembership(user.id);

  const [profile, creator, catalog, membership] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: user.id },
      select: { slug: true, displayName: true, specialRequests: true, verified: true },
    }),
    prisma.creatorUser.findFirst({
      where: { userId: user.id },
      select: { slug: true, name: true, verified: true },
    }),
    prisma.specialRequestCatalog.findUnique({
      where: { userId: user.id },
      select: { id: true, enabled: true },
    }),
    prisma.verifiedMembership.findUnique({
      where: { userId: user.id },
      select: { status: true, currentPeriodEnd: true },
    }),
  ]);

  const slug = profile?.slug || creator?.slug || null;
  if (!slug) return null;

  const displayName = profile?.displayName || creator?.name || user.firstName || "Creator";
  const access = resolveSellerAccess({
    membership,
    profileVerified: Boolean(profile?.verified),
    creatorVerified: Boolean(creator?.verified),
  });

  let catalogId = catalog?.id ?? null;
  let hasSpecialRequests = Boolean(catalog);

  if (!hasSpecialRequests && access.canManage) {
    await ensureSpecialRequestCatalogForUser(user.id, { displayName });
    const refreshed = await prisma.specialRequestCatalog.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });
    catalogId = refreshed?.id ?? null;
    hasSpecialRequests = Boolean(catalogId);
  }

  return {
    userId: user.id,
    slug,
    displayName,
    hasSpecialRequests,
    catalogId,
    verified: access.publicVerified,
    sellerTools: access.sellerTools,
    canManage: access.canManage,
    membershipExpired: access.membershipExpired,
    membershipPastDue: access.membershipPastDue,
  };
}

export async function requireSellerSpecialRequestsIdentity(): Promise<SellerIdentity | null> {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools || !identity.hasSpecialRequests) return null;
  return identity;
}

/** Sellers with Seller Tools access can open Collection, including after expiry. */
export async function requireSellerCollectionIdentity(): Promise<SellerIdentity | null> {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools) return null;
  return identity;
}

export function isSpecialRequestsOwnerSlug(slug: string) {
  return slug === SPECIAL_REQUESTS_OWNER_SLUG;
}
