import { redirect } from "next/navigation";
import { SellerCancelMembershipView } from "@/components/seller/SellerCancelMembershipView";
import { getSellerIdentity } from "@/lib/seller/identity";
import { getSellerBilling } from "@/lib/seller/membership";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cancel subscription · Seller Tools · INRCLIQ",
};

export default async function SellerCancelMembershipPage() {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools || !identity.canManage) {
    redirect(identity?.sellerTools ? "/seller/billing" : "/seller");
  }

  const billing = await getSellerBilling(identity.userId);
  if (!billing?.active) {
    redirect("/seller/billing");
  }

  return (
    <SellerCancelMembershipView planName={billing.planName} periodValue={billing.periodValue} />
  );
}
