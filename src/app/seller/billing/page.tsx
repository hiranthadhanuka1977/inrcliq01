import { redirect } from "next/navigation";
import { SellerBillingEmpty, SellerBillingView } from "@/components/seller/SellerBillingView";
import { getSellerIdentity } from "@/lib/seller/identity";
import { getSellerBilling } from "@/lib/seller/membership";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Billing · Seller Tools · INRCLIQ",
};

export default async function SellerBillingPage() {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools) {
    redirect("/seller");
  }

  const billing = await getSellerBilling(identity.userId);
  if (!billing) return <SellerBillingEmpty />;

  return <SellerBillingView billing={billing} />;
}
