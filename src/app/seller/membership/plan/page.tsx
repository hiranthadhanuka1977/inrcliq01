import { redirect } from "next/navigation";
import { SellerMembershipPlanView } from "@/components/seller/SellerMembershipPlanView";
import { hasCompletedAdultIdentity } from "@/lib/auth/adult-identity";
import { getSessionUser } from "@/lib/session";
import { parseMembershipInterval } from "@/lib/seller/constants";
import { getSellerIdentity } from "@/lib/seller/identity";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Review subscription · Verified membership · INRCLIQ",
};

export default async function SellerMembershipPlanPage({
  searchParams,
}: {
  searchParams: Promise<{ interval?: string }>;
}) {
  const [user, identity, params] = await Promise.all([
    getSessionUser(),
    getSellerIdentity(),
    searchParams,
  ]);
  if (!user) redirect("/");

  if (identity?.membershipPastDue) {
    redirect("/seller/billing");
  }

  if (identity?.canManage) {
    redirect("/seller/billing");
  }

  if (!hasCompletedAdultIdentity(user.guardianIdentityStatus)) {
    redirect("/seller/membership/verify");
  }

  const firstName = user.firstName ?? identity?.displayName?.split(" ")[0] ?? null;

  return (
    <SellerMembershipPlanView
      firstName={firstName}
      initialInterval={parseMembershipInterval(params.interval)}
    />
  );
}
