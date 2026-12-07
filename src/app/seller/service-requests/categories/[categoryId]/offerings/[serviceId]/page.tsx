import { SellerOfferingEditView } from "@/components/seller/SellerCategoryManageView";
import { requireSellerSpecialRequestsIdentity } from "@/lib/seller/identity";
import { getSellerServiceRequestsConfigForUser } from "@/lib/seller/service-requests-store";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ categoryId: string; serviceId: string }>;
};

export default async function SellerOfferingEditPage({ params }: PageProps) {
  const { categoryId, serviceId } = await params;
  const identity = await requireSellerSpecialRequestsIdentity();
  if (!identity) {
    redirect("/seller");
  }

  const config = await getSellerServiceRequestsConfigForUser(identity.userId);
  if (!config) notFound();

  const category = config.content.categories.find((item) => item.id === categoryId);
  if (!category) {
    redirect("/seller/service-requests?tab=offerings");
  }
  if (!category.services.some((service) => service.id === serviceId)) {
    redirect(`/seller/service-requests/categories/${categoryId}?tab=offerings`);
  }

  return (
    <SellerOfferingEditView
      categoryId={categoryId}
      serviceId={serviceId}
      initialConfig={config}
      managementLocked={!identity.canManage}
    />
  );
}
