import { redirect } from "next/navigation";
import { SellerCancelMembershipView } from "@/components/seller/SellerCancelMembershipView";
import { getSellerIdentity } from "@/lib/seller/identity";
import { getOrCreateSellerBilling } from "@/lib/seller/membership";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cancel subscription · Seller Tools · INRCLIQ",
};

export default async function SellerCancelMembershipPage() {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools || !identity.canManage) {
    redirect(identity?.sellerTools ? "/seller/billing" : "/seller");
  }

  const billing = await getOrCreateSellerBilling(identity.userId);
  if (billing.cancelled) {
    redirect("/seller/billing");
  }

  return (
    <SellerCancelMembershipView planName={billing.planName} periodValue={billing.periodValue} />
  );
}
