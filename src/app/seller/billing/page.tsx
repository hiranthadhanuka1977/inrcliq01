import { redirect } from "next/navigation";
import { SellerBillingView } from "@/components/seller/SellerBillingView";
import { getSellerIdentity } from "@/lib/seller/identity";
import { getOrCreateSellerBilling } from "@/lib/seller/membership";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Billing · Seller Tools · INRCLIQ",
};

export default async function SellerBillingPage() {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools) {
    redirect("/seller");
  }

  const billing = await getOrCreateSellerBilling(identity.userId);

  return <SellerBillingView billing={billing} />;
}
