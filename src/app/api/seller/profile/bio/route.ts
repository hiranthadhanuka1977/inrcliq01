import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireSellerCollectionIdentity,
  SELLER_MANAGEMENT_LOCKED_MESSAGE,
} from "@/lib/seller/identity";
import { BIO_MAX_LENGTH, normalizeSellerBio } from "@/lib/seller/profile-bio";
import { getSessionUser } from "@/lib/session";

async function persistBio(userId: string, bio: string) {
  const existing = await prisma.userProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  const ops = [];
  if (existing) {
    ops.push(
      prisma.userProfile.update({
        where: { userId },
        data: { bio },
      }),
    );
  }
  ops.push(
    prisma.creatorUser.updateMany({
      where: { userId },
      data: { bio },
    }),
  );
  await prisma.$transaction(ops);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const identity = await requireSellerCollectionIdentity();
  if (!identity || identity.userId !== user.id) {
    return NextResponse.json({ error: "Verified seller access required." }, { status: 403 });
  }
  if (!identity.canManage) {
    return NextResponse.json({ error: SELLER_MANAGEMENT_LOCKED_MESSAGE }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => null)) as { bio?: unknown } | null;
    const bio = normalizeSellerBio(body?.bio);
    if (bio == null) {
      return NextResponse.json({ error: "Enter a short bio." }, { status: 400 });
    }
    if (bio.length > BIO_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Keep your bio to ${BIO_MAX_LENGTH} characters or fewer.` },
        { status: 400 },
      );
    }

    await persistBio(user.id, bio);
    return NextResponse.json({ ok: true, bio });
  } catch (error) {
    console.error("POST /api/seller/profile/bio error", error);
    return NextResponse.json({ error: "Unable to update your short bio." }, { status: 500 });
  }
}
