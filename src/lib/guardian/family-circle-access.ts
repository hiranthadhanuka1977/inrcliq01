import { AccountType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function hasLinkedChildren(userId: string) {
  const link = await prisma.guardianChildLink.findFirst({
    where: { guardianUserId: userId },
    select: { id: true },
  });
  return link != null;
}

/** Guardian accounts, opted-in adults, and any account that already has a child linked. */
export async function canAccessFamilyCircle(user: {
  id: string;
  accountType: AccountType;
  familyCircleEnabledAt?: Date | null;
}) {
  if (user.accountType === AccountType.GUARDIAN) return true;
  if (user.familyCircleEnabledAt != null) return true;

  if (user.familyCircleEnabledAt === undefined) {
    try {
      const row = await prisma.user.findUnique({
        where: { id: user.id },
        select: { familyCircleEnabledAt: true },
      });
      if (row?.familyCircleEnabledAt != null) return true;
    } catch (error) {
      // Stale Prisma clients after a schema bump can reject the new field;
      // fall through to linked-children access instead of failing the request.
      console.error("canAccessFamilyCircle familyCircleEnabledAt lookup failed", error);
    }
  }

  return hasLinkedChildren(user.id);
}
