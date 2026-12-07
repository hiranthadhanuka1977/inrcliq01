import { ensureCreatorUserForAuthUser } from "@/lib/feed/creator-user-bridge";
import { prisma } from "@/lib/prisma";
import {
  addMembershipPeriod,
  MEMBERSHIP_CANCEL_REASONS,
  membershipQuote,
  parseMembershipCancelReason,
  parseMembershipInterval,
  type MembershipInterval,
} from "@/lib/seller/constants";
import { ensureSpecialRequestCatalogForUser } from "@/lib/seller/service-requests-store";

/**
 * Mock Verified membership activation — marks the seller as verified and
 * provisions Seller Tools catalog access. No real payment processor.
 */
export async function activateVerifiedMembership(
  userId: string,
  intervalInput?: string,
) {
  const interval = parseMembershipInterval(intervalInput);
  const creator = await ensureCreatorUserForAuthUser(userId);
  if (!creator) {
    throw new Error("Unable to prepare your creator profile for membership.");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      firstName: true,
      lastName: true,
      handle: true,
      profile: { select: { displayName: true, slug: true } },
    },
  });
  if (!user) {
    throw new Error("Account not found.");
  }

  const displayName =
    user.profile?.displayName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    creator.name ||
    "Creator";

  const quote = membershipQuote(interval);
  const startedAt = new Date();
  const currentPeriodEnd = addMembershipPeriod(startedAt, interval);

  await prisma.$transaction([
    prisma.verifiedMembership.upsert({
      where: { userId },
      create: {
        userId,
        interval,
        status: "active",
        amountCents: quote.dueTodayCents,
        monthlyCents: quote.monthlyCents,
        startedAt,
        currentPeriodEnd,
      },
      update: {
        interval,
        status: "active",
        amountCents: quote.dueTodayCents,
        monthlyCents: quote.monthlyCents,
        startedAt,
        currentPeriodEnd,
        cancelledAt: null,
        cancelReason: null,
      },
    }),
    prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        slug: creator.slug,
        displayName,
        handle: user.handle?.startsWith("@")
          ? user.handle
          : `@${user.handle || creator.slug || userId.slice(-6)}`,
        avatarInitials: displayName.slice(0, 2).toUpperCase(),
        avatarColor: "#6b9fff",
        verified: true,
        source: "membership",
      },
      update: { verified: true },
    }),
    prisma.creatorUser.update({
      where: { id: creator.id },
      data: { verified: true },
    }),
  ]);

  await ensureSpecialRequestCatalogForUser(userId, { displayName });

  return {
    slug: creator.slug || user.profile?.slug || null,
    displayName,
    redirectTo: "/seller",
  };
}

export type SellerBillingDetails = {
  interval: MembershipInterval;
  /** Cancellation is scheduled and the paid period has not ended. */
  cancelled: boolean;
  /** Cancelled membership whose currentPeriodEnd has passed. */
  expired: boolean;
  planName: string;
  intervalLabel: string;
  priceLabel: string;
  priceDetail: string;
  statusLabel: string;
  startedLabel: string;
  periodCaption: string;
  periodValue: string;
  demoNote: string;
};

/** Cancelled Seller Tools membership whose paid period is over. Active rows never expire here. */
export function isExpiredCancelledMembership(row: {
  status: string;
  currentPeriodEnd: Date;
}) {
  return row.status === "cancelled" && row.currentPeriodEnd.getTime() <= Date.now();
}

export type SellerAccessState = {
  /** Public verified badge. Off after a cancelled membership expires. */
  publicVerified: boolean;
  /** Seller shell and left menu, including after expiry. */
  sellerTools: boolean;
  /** Create, edit, delete, activate, hide, and save. Off only when expired. */
  canManage: boolean;
  membershipExpired: boolean;
};

/**
 * Seller Tools access is separate from the public verified flag.
 * No membership and no verified profile stays on the unlock screen.
 * Active memberships stay usable even after currentPeriodEnd.
 * A cancelled membership stays usable until currentPeriodEnd, then expires.
 */
export function resolveSellerAccess(input: {
  membership: { status: string; currentPeriodEnd: Date } | null;
  profileVerified: boolean;
  creatorVerified: boolean;
}): SellerAccessState {
  const membershipExpired = input.membership
    ? isExpiredCancelledMembership(input.membership)
    : false;
  const publicVerified =
    (input.profileVerified || input.creatorVerified) && !membershipExpired;
  const sellerTools = publicVerified || Boolean(input.membership);
  return {
    publicVerified,
    sellerTools,
    canManage: sellerTools && !membershipExpired,
    membershipExpired,
  };
}

function formatBillingDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function toBillingDetails(row: {
  interval: string;
  status: string;
  monthlyCents: number;
  amountCents: number;
  startedAt: Date;
  currentPeriodEnd: Date;
}): SellerBillingDetails {
  const interval = parseMembershipInterval(row.interval);
  const quote = membershipQuote(interval);
  const expired = isExpiredCancelledMembership(row);
  const cancelled = row.status === "cancelled" && !expired;
  const monthlyLabel = `$${(row.monthlyCents / 100).toFixed(2)}`;
  const dueLabel = `$${(row.amountCents / 100).toFixed(2)}`;

  return {
    interval,
    cancelled,
    expired,
    planName: "Verified Seller Tools",
    intervalLabel: interval === "year" ? "Annual" : "Monthly",
    priceLabel: `${monthlyLabel} / month`,
    priceDetail:
      interval === "year"
        ? `${dueLabel} billed once a year · ${quote.discountPercent}% off the monthly price`
        : "Billed every month",
    statusLabel: expired
      ? "Expired"
      : cancelled
        ? "Cancels at the end of this period"
        : "Active",
    startedLabel: formatBillingDate(row.startedAt),
    periodCaption: expired ? "Ended" : cancelled ? "Access ends" : "Renews on",
    periodValue: formatBillingDate(row.currentPeriodEnd),
    demoNote: "This is a demonstration membership. No card is charged.",
  };
}

/**
 * Turn off the public verified flag once a cancelled membership has ended.
 * Does not delete catalogs, products, or profile content, and does not remove
 * Seller Tools access. Active memberships are left unchanged.
 */
export async function expireCancelledMembership(userId: string) {
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership || !isExpiredCancelledMembership(membership)) return false;

  await prisma.$transaction([
    prisma.userProfile.updateMany({
      where: { userId },
      data: { verified: false },
    }),
    prisma.creatorUser.updateMany({
      where: { userId },
      data: { verified: false },
    }),
  ]);
  return true;
}

/**
 * Billing screen for a verified seller. Accounts verified before billing was
 * stored get a monthly period starting today so the end date is visible.
 */
export async function getOrCreateSellerBilling(userId: string) {
  const existing = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (existing) return toBillingDetails(existing);

  const startedAt = new Date();
  const interval: MembershipInterval = "month";
  const quote = membershipQuote(interval);
  const created = await prisma.verifiedMembership.create({
    data: {
      userId,
      interval,
      status: "active",
      amountCents: quote.dueTodayCents,
      monthlyCents: quote.monthlyCents,
      startedAt,
      currentPeriodEnd: addMembershipPeriod(startedAt, interval),
    },
  });
  return toBillingDetails(created);
}

export async function cancelVerifiedMembership(userId: string, reasonInput?: unknown) {
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership) {
    throw new Error("No Verified membership to cancel.");
  }
  if (membership.status === "cancelled") return toBillingDetails(membership);

  const reasonId = parseMembershipCancelReason(reasonInput);
  const reason = MEMBERSHIP_CANCEL_REASONS.find((item) => item.id === reasonId);
  if (!reason) {
    throw new Error("Choose why you are cancelling.");
  }

  const updated = await prisma.verifiedMembership.update({
    where: { userId },
    data: {
      status: "cancelled",
      cancelledAt: new Date(),
      cancelReason: reason.label,
    },
  });
  return toBillingDetails(updated);
}
