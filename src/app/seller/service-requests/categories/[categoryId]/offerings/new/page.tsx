import { SellerOfferingCreateView } from "@/components/seller/SellerCategoryManageView";
import { requireSellerSpecialRequestsIdentity } from "@/lib/seller/identity";
import { getSellerServiceRequestsConfigForUser } from "@/lib/seller/service-requests-store";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ categoryId: string }>;
};

export default async function SellerOfferingCreatePage({ params }: PageProps) {
  const { categoryId } = await params;
  const identity = await requireSellerSpecialRequestsIdentity();
  if (!identity) {
    redirect("/seller");
  }
  if (!identity.canManage) {
    redirect(`/seller/service-requests/categories/${categoryId}?tab=offerings`);
  }

  const config = await getSellerServiceRequestsConfigForUser(identity.userId);
  if (!config) notFound();

  const category = config.content.categories.find((item) => item.id === categoryId);
  if (!category) {
    redirect("/seller/service-requests?tab=offerings");
  }

  return <SellerOfferingCreateView categoryId={categoryId} initialConfig={config} />;
}
