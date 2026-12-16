import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { POPULAR_FEATURED_LIMIT } from "@/lib/feed/popular-posts";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to choose your popular posts." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { ids?: unknown } | null;
  const raw = body?.ids;
  if (!Array.isArray(raw) || raw.some((id) => typeof id !== "string" || !id.trim())) {
    return NextResponse.json({ error: "Choose posts from your profile." }, { status: 400 });
  }

  const ids = [...new Set(raw.map((id) => id.trim()))];
  if (ids.length < 1 || ids.length > POPULAR_FEATURED_LIMIT) {
    return NextResponse.json(
      { error: `Choose 1 to ${POPULAR_FEATURED_LIMIT} posts.` },
      { status: 400 },
    );
  }

  const profile = await prisma.userProfile.findUnique({
    where: { userId: user.id },
    select: { slug: true },
  });
  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  const creator = await prisma.creatorUser.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });
  const owned = await prisma.feedPost.findMany({
    where: {
      id: { in: ids },
      ...(creator ? { OR: [{ userId: user.id }, { creatorId: creator.id }] } : { userId: user.id }),
    },
    select: { id: true },
  });
  const ownedIds = new Set(owned.map((post) => post.id));
  if (ids.some((id) => !ownedIds.has(id))) {
    return NextResponse.json({ error: "Choose posts from your profile." }, { status: 400 });
  }

  await prisma.userProfile.update({
    where: { userId: user.id },
    data: { popularPostsJson: { featured_ids: ids } },
  });

  if (profile.slug) {
    revalidatePath(`/feed/profile/${profile.slug}`);
    revalidatePath(`/feed/profile/${profile.slug}/popular`);
    revalidatePath(`/feed/profile/${profile.slug}/popular/edit`);
  }

  return NextResponse.json({ ok: true, ids });
}
