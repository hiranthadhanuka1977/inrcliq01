import { AccountType } from "@/generated/prisma/client";
import { hasCompletedAdultIdentity } from "@/lib/auth/adult-identity";
import { hasLinkedChildren } from "@/lib/guardian/family-circle-access";
import { prisma } from "@/lib/prisma";

export type FamilyCircleSettingsState = {
  accountType: AccountType;
  enabled: boolean;
  hasMinors: boolean;
  canDisable: boolean;
  identityVerified: boolean;
  identityRejected: boolean;
  /** When true, Family Circle appears in the left navigation. */
  navVisible: boolean;
};

export async function getFamilyCircleSettingsState(user: {
  id: string;
  accountType: AccountType;
  guardianIdentityStatus: string | null;
  familyCircleEnabledAt?: Date | null;
  familyCircleNavHidden?: boolean;
}): Promise<FamilyCircleSettingsState> {
  const hasMinors = await hasLinkedChildren(user.id);
  const optedIn = user.familyCircleEnabledAt != null;
  const enabled = hasMinors || optedIn;

  return {
    accountType: user.accountType,
    enabled,
    hasMinors,
    canDisable: optedIn && !hasMinors,
    identityVerified: hasCompletedAdultIdentity(user.guardianIdentityStatus),
    identityRejected: user.guardianIdentityStatus === "rejected",
    navVisible: user.familyCircleNavHidden !== true,
  };
}

export async function setFamilyCircleNavVisible(userId: string, navVisible: boolean) {
  await prisma.user.update({
    where: { id: userId },
    data: { familyCircleNavHidden: !navVisible },
  });
}

export async function enableFamilyCircle(user: {
  id: string;
  accountType: AccountType;
  guardianIdentityStatus: string | null;
  familyCircleEnabledAt: Date | null;
}) {
  if (user.accountType === AccountType.MINOR) {
    return {
      ok: false as const,
      status: 403,
      code: "minors_cannot_enable",
      error: "Family Circle is for adult accounts.",
    };
  }

  if (user.guardianIdentityStatus === "rejected") {
    return {
      ok: false as const,
      status: 403,
      code: "identity_rejected",
      error: "Identity verification was rejected. You cannot enable Family Circle until it is accepted.",
    };
  }

  if (!hasCompletedAdultIdentity(user.guardianIdentityStatus)) {
    return {
      ok: false as const,
      status: 403,
      code: "identity_required",
      error: "Confirm you are an adult with an ID and selfie before enabling Family Circle.",
    };
  }

  if (user.familyCircleEnabledAt == null) {
    await prisma.user.update({
      where: { id: user.id },
      data: { familyCircleEnabledAt: new Date(), familyCircleNavHidden: false },
    });
  }

  return { ok: true as const };
}

export async function disableFamilyCircle(user: {
  id: string;
  accountType: AccountType;
  familyCircleEnabledAt: Date | null;
}) {
  const hasMinors = await hasLinkedChildren(user.id);
  if (hasMinors) {
    return {
      ok: false as const,
      status: 403,
      code: "has_minors",
      error: "Family Circle stays on while you have minors to monitor.",
    };
  }

  if (user.familyCircleEnabledAt != null) {
    await prisma.user.update({
      where: { id: user.id },
      data: { familyCircleEnabledAt: null },
    });
  }

  return { ok: true as const };
}
