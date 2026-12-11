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
export type MembershipCardInput = {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
};

const CARD_BRANDS = ["Visa", "Mastercard", "Amex"] as const;

/** Accepts the demonstration card summary. The full card number is never stored. */
export function parseMembershipCard(value: unknown): MembershipCardInput | null {
  if (!value || typeof value !== "object") return null;
  const card = value as Record<string, unknown>;
  const brand = typeof card.brand === "string" ? card.brand.trim() : "";
  const last4 = typeof card.last4 === "string" ? card.last4.replace(/\D/g, "") : "";
  const expMonth = Number(card.expMonth);
  const expYear = Number(card.expYear);
  if (!CARD_BRANDS.includes(brand as (typeof CARD_BRANDS)[number])) return null;
  if (last4.length !== 4) return null;
  if (!Number.isInteger(expMonth) || expMonth < 1 || expMonth > 12) return null;
  if (!Number.isInteger(expYear) || expYear < 2000 || expYear > 2100) return null;
  if (cardExpiresBefore(expMonth, expYear, new Date())) return null;
  return { brand, last4, expMonth, expYear };
}

/** True when the card is no longer usable at `at` (month of expiry has ended, or no card). */
export function cardExpiresBefore(expMonth: number, expYear: number, at: Date) {
  const firstOfNextMonth = new Date(expYear, expMonth, 1);
  return firstOfNextMonth.getTime() <= at.getTime();
}

function chargeLabel(interval: MembershipInterval) {
  return interval === "year" ? "Verified Seller Tools, annual" : "Verified Seller Tools, monthly";
}

export async function activateVerifiedMembership(
  userId: string,
  intervalInput?: string,
  cardInput?: unknown,
) {
  const interval = parseMembershipInterval(intervalInput);
  const card = parseMembershipCard(cardInput);
  if (!card) {
    throw new Error("Enter a card that is not expired.");
  }

  const existing = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (existing?.status === "active") {
    throw new Error("You already have a Seller Tools subscription. Change it from Billing.");
  }
  if (existing?.status === "past_due") {
    throw new Error("Update the card on Billing to clear the past-due renewal.");
  }
  if (existing && existing.status === "cancelled" && !isExpiredCancelledMembership(existing)) {
    throw new Error("Resume the subscription from Billing. It still has time left.");
  }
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
        cardBrand: card.brand,
        cardLast4: card.last4,
        cardExpMonth: card.expMonth,
        cardExpYear: card.expYear,
        pendingInterval: null,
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
        cardBrand: card.brand,
        cardLast4: card.last4,
        cardExpMonth: card.expMonth,
        cardExpYear: card.expYear,
        pendingInterval: null,
      },
    }),
    prisma.verifiedMembershipCharge.create({
      data: {
        userId,
        paidAt: startedAt,
        amountCents: quote.dueTodayCents,
        interval,
        label: chargeLabel(interval),
        status: "paid",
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
    redirectTo: "/seller/billing",
  };
}

export type SellerBillingCharge = {
  id: string;
  paidLabel: string;
  label: string;
  amountLabel: string;
  statusLabel: string;
};

export type SellerBillingPlanOption = {
  interval: MembershipInterval;
  label: string;
  priceLabel: string;
  dueLabel: string;
};

export type SellerBillingDetails = {
  interval: MembershipInterval;
  /** Cancellation is scheduled and the paid period has not ended. */
  cancelled: boolean;
  /** Cancelled membership whose currentPeriodEnd has passed. */
  expired: boolean;
  /** Renewal did not go through. Seller Tools stay visible, but changes are locked. */
  pastDue: boolean;
  active: boolean;
  planName: string;
  intervalLabel: string;
  priceLabel: string;
  priceDetail: string;
  statusLabel: string;
  statusTone: "active" | "cancelled" | "past_due" | "expired";
  statusSummary: string;
  startedLabel: string;
  cancelledOnLabel: string | null;
  periodCaption: string;
  periodValue: string;
  nextTitle: string;
  nextDetail: string;
  notice: string | null;
  cardLabel: string | null;
  cardBrand: "Visa" | "Mastercard" | "Amex" | null;
  cardLast4: string | null;
  cardExpiryLabel: string | null;
  scheduledInterval: MembershipInterval | null;
  planOptions: SellerBillingPlanOption[];
  charges: SellerBillingCharge[];
  demoNote: string;
};

type MembershipRow = {
  interval: string;
  status: string;
  monthlyCents: number;
  amountCents: number;
  startedAt: Date;
  currentPeriodEnd: Date;
  cancelledAt: Date | null;
  cardBrand: string | null;
  cardLast4: string | null;
  cardExpMonth: number | null;
  cardExpYear: number | null;
  pendingInterval: string | null;
};

type ChargeRow = {
  id: string;
  paidAt: Date;
  amountCents: number;
  label: string;
  status: string;
};

const RENEWAL_SOON_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_RENEWAL_STEPS = 120;

/** Cancelled Seller Tools membership whose paid period is over. */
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
  /** Create, edit, delete, activate, hide, and save. Off when expired or past due. */
  canManage: boolean;
  membershipExpired: boolean;
  membershipPastDue: boolean;
};

/**
 * Seller Tools access is separate from the public verified flag.
 * No membership and no verified profile stays on the unlock screen.
 * An active membership renews when the page is opened and a card is on file.
 * A cancelled membership stays usable until currentPeriodEnd, then expires.
 * A past-due renewal keeps the menu and locks changes until the card is updated.
 */
export function resolveSellerAccess(input: {
  membership: { status: string; currentPeriodEnd: Date } | null;
  profileVerified: boolean;
  creatorVerified: boolean;
}): SellerAccessState {
  const membershipExpired = input.membership
    ? isExpiredCancelledMembership(input.membership)
    : false;
  const membershipPastDue = input.membership?.status === "past_due";
  const publicVerified =
    (input.profileVerified || input.creatorVerified) && !membershipExpired;
  const sellerTools = publicVerified || Boolean(input.membership);
  return {
    publicVerified,
    sellerTools,
    canManage: sellerTools && !membershipExpired && !membershipPastDue,
    membershipExpired,
    membershipPastDue,
  };
}

function formatBillingDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function hasCard(row: {
  cardLast4: string | null;
  cardExpMonth: number | null;
  cardExpYear: number | null;
}) {
  return Boolean(row.cardLast4 && row.cardExpMonth && row.cardExpYear);
}

function renewalWouldFail(
  row: {
    cardLast4: string | null;
    cardExpMonth: number | null;
    cardExpYear: number | null;
  },
  at: Date,
) {
  if (!hasCard(row) || !row.cardExpMonth || !row.cardExpYear) return true;
  return cardExpiresBefore(row.cardExpMonth, row.cardExpYear, at);
}

function nextIntervalOf(row: { interval: string; pendingInterval: string | null }) {
  if (row.pendingInterval === "month" || row.pendingInterval === "year") {
    return row.pendingInterval;
  }
  return parseMembershipInterval(row.interval);
}

function toBillingDetails(row: MembershipRow, charges: ChargeRow[]): SellerBillingDetails {
  const interval = parseMembershipInterval(row.interval);
  const quote = membershipQuote(interval);
  const expired = isExpiredCancelledMembership(row);
  const pastDue = row.status === "past_due" && !expired;
  const cancelled = row.status === "cancelled" && !expired;
  const active = row.status === "active" && !expired;
  const scheduledInterval =
    row.pendingInterval === "month" || row.pendingInterval === "year"
      ? row.pendingInterval
      : null;
  const nextInterval = scheduledInterval ?? interval;
  const nextQuote = membershipQuote(nextInterval);
  const monthlyLabel = money(row.monthlyCents);
  const dueLabel = money(row.amountCents);
  const nextAmount = money(nextQuote.dueTodayCents);
  const periodValue = formatBillingDate(row.currentPeriodEnd);
  const soon =
    row.currentPeriodEnd.getTime() > Date.now() &&
    row.currentPeriodEnd.getTime() - Date.now() <= RENEWAL_SOON_MS;

  const cardLabel = hasCard(row)
    ? `${row.cardBrand || "Card"} ending ${row.cardLast4}, expires ${String(row.cardExpMonth).padStart(2, "0")}/${String(row.cardExpYear).slice(-2)}`
    : null;

  let statusLabel = "Active";
  let statusTone: SellerBillingDetails["statusTone"] = "active";
  let statusSummary = `Seller Tools are open. This plan renews on ${periodValue} unless you cancel.`;
  let periodCaption = "Renews on";
  let nextTitle = "Next charge";
  let nextDetail = `${nextAmount} on ${periodValue}.`;
  let notice: string | null = null;

  if (scheduledInterval && active) {
    const nextName = scheduledInterval === "year" ? "Annual" : "Monthly";
    nextDetail = `Changes to ${nextName} on ${periodValue}. ${nextAmount} is due then.`;
  }

  if (cancelled) {
    statusLabel = "Cancelling";
    statusTone = "cancelled";
    statusSummary = `Cancellation is scheduled. Seller Tools stay open until ${periodValue}, then close. Your catalog stays.`;
    periodCaption = "Access ends";
    nextTitle = "Next charge";
    nextDetail = `No further charge. Access ends on ${periodValue}.`;
    if (soon) {
      notice = `Access ends soon, on ${periodValue}. Resume if you want to keep Seller Tools.`;
    }
  } else if (pastDue) {
    statusLabel = "Past due";
    statusTone = "past_due";
    statusSummary =
      "The renewal did not go through, so Seller Tools cannot be changed until you update the card.";
    periodCaption = "Renewal was due";
    nextTitle = "Next charge";
    nextDetail = `Update the card to record ${nextAmount} and start a new period today.`;
    notice = `The renewal on ${periodValue} did not go through.`;
  } else if (expired) {
    statusLabel = "Expired";
    statusTone = "expired";
    statusSummary =
      "This subscription has ended. Your catalog is still here. Reactivate starts a new period.";
    periodCaption = "Ended";
    nextTitle = "Next charge";
    nextDetail = `No charge is scheduled. Reactivate to start a new period.`;
  } else if (!cardLabel) {
    notice = `No card is on file. Add one before ${periodValue}, or that renewal will not go through.`;
  } else if (soon) {
    notice = `Renews soon. ${nextAmount} is due on ${periodValue}.`;
  }

  return {
    interval,
    cancelled,
    expired,
    pastDue,
    active,
    planName: "Verified Seller Tools",
    intervalLabel: interval === "year" ? "Annual" : "Monthly",
    priceLabel: `${monthlyLabel} / month`,
    priceDetail:
      interval === "year"
        ? `${dueLabel} billed once a year · ${quote.discountPercent}% off the monthly price`
        : "Billed every month",
    statusLabel,
    statusTone,
    statusSummary,
    startedLabel: formatBillingDate(row.startedAt),
    cancelledOnLabel: row.cancelledAt ? formatBillingDate(row.cancelledAt) : null,
    periodCaption,
    periodValue,
    nextTitle,
    nextDetail,
    notice,
    cardLabel,
    cardBrand:
      row.cardBrand === "Visa" || row.cardBrand === "Mastercard" || row.cardBrand === "Amex"
        ? row.cardBrand
        : null,
    cardLast4: hasCard(row) ? row.cardLast4 : null,
    cardExpiryLabel: hasCard(row)
      ? `${String(row.cardExpMonth).padStart(2, "0")}/${String(row.cardExpYear).slice(-2)}`
      : null,
    scheduledInterval,
    planOptions: (["month", "year"] as const).map((option) => {
      const optionQuote = membershipQuote(option);
      return {
        interval: option,
        label: option === "year" ? "Annual" : "Monthly",
        priceLabel: `${optionQuote.monthlyLabel} / month`,
        dueLabel:
          option === "year"
            ? `${optionQuote.dueTodayLabel} once a year`
            : `${optionQuote.dueTodayLabel} every month`,
      };
    }),
    charges: [...charges]
      .sort((a, b) => b.paidAt.getTime() - a.paidAt.getTime())
      .map((charge) => ({
        id: charge.id,
        paidLabel: formatBillingDate(charge.paidAt),
        label: charge.label,
        amountLabel: money(charge.amountCents),
        statusLabel: charge.status === "paid" ? "Paid" : charge.status,
      })),
    demoNote:
      "This is a demonstration membership. No card is charged. A renewal is recorded when the period ends and a card is on file.",
  };
}

async function loadBilling(userId: string): Promise<SellerBillingDetails | null> {
  const [row, charges] = await Promise.all([
    prisma.verifiedMembership.findUnique({ where: { userId } }),
    prisma.verifiedMembershipCharge.findMany({
      where: { userId },
      orderBy: { paidAt: "desc" },
    }),
  ]);
  if (!row) return null;
  return toBillingDetails(row, charges);
}

/**
 * Record renewals that are already due, or mark the plan past due when the
 * card is missing or expired. Does not invent a subscription.
 */
export async function reconcileVerifiedMembership(userId: string) {
  const row = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!row) return;

  const existingCharges = await prisma.verifiedMembershipCharge.count({ where: { userId } });
  if (existingCharges === 0) {
    const interval = parseMembershipInterval(row.interval);
    await prisma.verifiedMembershipCharge.create({
      data: {
        userId,
        paidAt: row.startedAt,
        amountCents: row.amountCents,
        interval,
        label: chargeLabel(interval),
        status: "paid",
      },
    });
  }

  if (row.status !== "active") return;
  if (row.currentPeriodEnd.getTime() > Date.now()) return;

  let interval = parseMembershipInterval(row.interval);
  let pending = row.pendingInterval;
  let end = row.currentPeriodEnd;
  const charges: {
    paidAt: Date;
    amountCents: number;
    interval: MembershipInterval;
    label: string;
  }[] = [];

  for (let step = 0; step < MAX_RENEWAL_STEPS && end.getTime() <= Date.now(); step += 1) {
    if (renewalWouldFail(row, end)) {
      const failedQuote = membershipQuote(interval);
      await prisma.$transaction([
        prisma.verifiedMembership.update({
          where: { userId },
          data: {
            interval,
            status: "past_due",
            amountCents: failedQuote.dueTodayCents,
            monthlyCents: failedQuote.monthlyCents,
            currentPeriodEnd: end,
            pendingInterval: null,
          },
        }),
        ...(charges.length
          ? [
              prisma.verifiedMembershipCharge.createMany({
                data: charges.map((charge) => ({
                  userId,
                  paidAt: charge.paidAt,
                  amountCents: charge.amountCents,
                  interval: charge.interval,
                  label: charge.label,
                  status: "paid",
                })),
              }),
            ]
          : []),
      ]);
      return;
    }

    const next = pending === "month" || pending === "year" ? pending : interval;
    const quote = membershipQuote(next);
    const paidAt = end;
    end = addMembershipPeriod(end, next);
    charges.push({
      paidAt,
      amountCents: quote.dueTodayCents,
      interval: next,
      label: chargeLabel(next),
    });
    interval = next;
    pending = null;
  }

  if (charges.length === 0) return;
  const quote = membershipQuote(interval);
  await prisma.$transaction([
    prisma.verifiedMembership.update({
      where: { userId },
      data: {
        interval,
        status: "active",
        amountCents: quote.dueTodayCents,
        monthlyCents: quote.monthlyCents,
        currentPeriodEnd: end,
        pendingInterval: null,
      },
    }),
    prisma.verifiedMembershipCharge.createMany({
      data: charges.map((charge) => ({
        userId,
        paidAt: charge.paidAt,
        amountCents: charge.amountCents,
        interval: charge.interval,
        label: charge.label,
        status: "paid",
      })),
    }),
  ]);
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

/** Billing for a subscription that was actually started. Null when there is none. */
export async function getSellerBilling(userId: string) {
  await reconcileVerifiedMembership(userId);
  await expireCancelledMembership(userId);
  return loadBilling(userId);
}

export async function cancelVerifiedMembership(userId: string, reasonInput?: unknown) {
  await reconcileVerifiedMembership(userId);
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership) {
    throw new Error("No Verified membership to cancel.");
  }
  if (membership.status === "past_due") {
    throw new Error("Update the card on Billing before cancelling.");
  }
  if (isExpiredCancelledMembership(membership)) {
    throw new Error("This subscription has already ended.");
  }
  if (membership.status !== "cancelled") {
    const reasonId = parseMembershipCancelReason(reasonInput);
    const reason = MEMBERSHIP_CANCEL_REASONS.find((item) => item.id === reasonId);
    if (!reason) {
      throw new Error("Choose why you are cancelling.");
    }

    await prisma.verifiedMembership.update({
      where: { userId },
      data: {
        status: "cancelled",
        cancelledAt: new Date(),
        cancelReason: reason.label,
      },
    });
  }
  const billing = await loadBilling(userId);
  if (!billing) throw new Error("No Verified membership to cancel.");
  return billing;
}

/** Clears a scheduled cancellation and keeps the same period end. */
export async function resumeVerifiedMembership(userId: string) {
  await reconcileVerifiedMembership(userId);
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership) throw new Error("No Verified membership to resume.");
  if (membership.status === "past_due") {
    throw new Error("Update the card on Billing. This plan is past due.");
  }
  if (isExpiredCancelledMembership(membership)) {
    throw new Error("This subscription has ended. Reactivate to start a new period.");
  }
  if (membership.status === "cancelled") {
    await prisma.verifiedMembership.update({
      where: { userId },
      data: {
        status: "active",
        cancelledAt: null,
        cancelReason: null,
      },
    });
  }
  const billing = await loadBilling(userId);
  if (!billing) throw new Error("No Verified membership to resume.");
  return billing;
}

/** Schedules a monthly or annual change for the next renewal. */
export async function scheduleMembershipInterval(userId: string, intervalInput?: string) {
  await reconcileVerifiedMembership(userId);
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership || membership.status !== "active") {
    throw new Error("You can change the plan while the subscription is active.");
  }
  const interval = parseMembershipInterval(intervalInput);
  const current = parseMembershipInterval(membership.interval);
  await prisma.verifiedMembership.update({
    where: { userId },
    data: { pendingInterval: interval === current ? null : interval },
  });
  const billing = await loadBilling(userId);
  if (!billing) throw new Error("No Verified membership to change.");
  return billing;
}

/** Replaces the saved card. A past-due plan starts a new period when the card is saved. */
export async function updateMembershipCard(userId: string, cardInput?: unknown) {
  const card = parseMembershipCard(cardInput);
  if (!card) throw new Error("Enter a card that is not expired.");

  await reconcileVerifiedMembership(userId);
  const membership = await prisma.verifiedMembership.findUnique({ where: { userId } });
  if (!membership) throw new Error("No Verified membership to update.");
  if (isExpiredCancelledMembership(membership)) {
    throw new Error("This subscription has ended. Reactivate to start a new period.");
  }

  if (membership.status === "past_due") {
    const interval = nextIntervalOf(membership);
    const quote = membershipQuote(interval);
    const started = new Date();
    await prisma.$transaction([
      prisma.verifiedMembership.update({
        where: { userId },
        data: {
          status: "active",
          interval,
          amountCents: quote.dueTodayCents,
          monthlyCents: quote.monthlyCents,
          currentPeriodEnd: addMembershipPeriod(started, interval),
          pendingInterval: null,
          cardBrand: card.brand,
          cardLast4: card.last4,
          cardExpMonth: card.expMonth,
          cardExpYear: card.expYear,
        },
      }),
      prisma.verifiedMembershipCharge.create({
        data: {
          userId,
          paidAt: started,
          amountCents: quote.dueTodayCents,
          interval,
          label: chargeLabel(interval),
          status: "paid",
        },
      }),
    ]);
  } else {
    await prisma.verifiedMembership.update({
      where: { userId },
      data: {
        cardBrand: card.brand,
        cardLast4: card.last4,
        cardExpMonth: card.expMonth,
        cardExpYear: card.expYear,
      },
    });
  }

  const billing = await loadBilling(userId);
  if (!billing) throw new Error("No Verified membership to update.");
  return billing;
}
