/** Profile slug for the only seeded Special Requests owner (Mia Chen). */
export const SPECIAL_REQUESTS_OWNER_SLUG = "mia-chen";

/** @deprecated Prefer resolving seller identity from session. */
export const DEFAULT_SELLER_CREATOR_SLUG = SPECIAL_REQUESTS_OWNER_SLUG;

/** Monetized / verified creators unlock Seller Tools. */
export const VERIFIED_FOLLOWER_THRESHOLD = 50_000;
export const VERIFIED_MEMBERSHIP_MONTHLY_CENTS = 1299;
/** Annual billing charges twelve months at this discount off the monthly price. */
export const VERIFIED_MEMBERSHIP_ANNUAL_DISCOUNT = 0.1;
export const VERIFIED_MEMBERSHIP_PRICE_LABEL = "$12.99";
export const VERIFIED_MEMBERSHIP_PERIOD_LABEL = "month";

export type MembershipInterval = "month" | "year";

/** Required reasons collected before a Verified Seller Tools cancellation. */
export const MEMBERSHIP_CANCEL_REASONS = [
  { id: "too_expensive", label: "It's too expensive" },
  { id: "not_using", label: "I'm not using Seller Tools" },
  { id: "short_time", label: "I only needed it for a short time" },
  { id: "missing_feature", label: "A feature I need is missing" },
  { id: "switching", label: "I'm switching to something else" },
  { id: "other", label: "Another reason" },
] as const;

export type MembershipCancelReasonId = (typeof MEMBERSHIP_CANCEL_REASONS)[number]["id"];

export function parseMembershipCancelReason(
  value: unknown,
): MembershipCancelReasonId | null {
  if (typeof value !== "string") return null;
  const match = MEMBERSHIP_CANCEL_REASONS.find((reason) => reason.id === value);
  return match ? match.id : null;
}

export function formatMembershipMoney(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function parseMembershipInterval(value: string | undefined): MembershipInterval {
  return value === "year" ? "year" : "month";
}

export function addMembershipPeriod(from: Date, interval: MembershipInterval) {
  const end = new Date(from);
  if (interval === "year") end.setFullYear(end.getFullYear() + 1);
  else end.setMonth(end.getMonth() + 1);
  return end;
}

export function membershipQuote(interval: MembershipInterval) {
  const listMonthlyCents = VERIFIED_MEMBERSHIP_MONTHLY_CENTS;
  const annualMonthlyCents = Math.round(
    listMonthlyCents * (1 - VERIFIED_MEMBERSHIP_ANNUAL_DISCOUNT),
  );

  if (interval === "year") {
    const dueTodayCents = annualMonthlyCents * 12;
    return {
      interval,
      monthlyCents: annualMonthlyCents,
      dueTodayCents,
      monthlyLabel: formatMembershipMoney(annualMonthlyCents),
      dueTodayLabel: formatMembershipMoney(dueTodayCents),
      compareMonthlyLabel: formatMembershipMoney(listMonthlyCents),
      discountPercent: Math.round(VERIFIED_MEMBERSHIP_ANNUAL_DISCOUNT * 100),
      periodLabel: "month",
      billingLabel: "year",
      dueText: `Save ${Math.round(VERIFIED_MEMBERSHIP_ANNUAL_DISCOUNT * 100)}%. ${formatMembershipMoney(dueTodayCents)} is due today, then every year until you cancel.`,
    };
  }

  return {
    interval,
    monthlyCents: listMonthlyCents,
    dueTodayCents: listMonthlyCents,
    monthlyLabel: formatMembershipMoney(listMonthlyCents),
    dueTodayLabel: formatMembershipMoney(listMonthlyCents),
    compareMonthlyLabel: null as string | null,
    discountPercent: 0,
    periodLabel: "month",
    billingLabel: "month",
    dueText: "Due today. Renews monthly until you cancel.",
  };
}

