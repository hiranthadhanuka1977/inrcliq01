import { redirect } from "next/navigation";
import { SellerPublicBioView } from "@/components/seller/SellerPublicBioView";
import { prisma } from "@/lib/prisma";
import { getSellerIdentity } from "@/lib/seller/identity";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Short bio · Seller Tools · INRCLIQ",
};

export default async function SellerPublicBioSettingsPage() {
  const identity = await getSellerIdentity();
  if (!identity?.sellerTools) {
    redirect("/seller");
  }

  const [profile, creator] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: identity.userId },
      select: { bio: true },
    }),
    prisma.creatorUser.findFirst({
      where: { userId: identity.userId },
      select: { bio: true },
    }),
  ]);

  const bio = profile?.bio?.trim() || creator?.bio?.trim() || "";

  return (
    <SellerPublicBioView
      displayName={identity.displayName}
      slug={identity.slug}
      bio={bio}
      readOnly={!identity.canManage}
    />
  );
}
