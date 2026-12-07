import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/api-helpers";
import { cancelVerifiedMembership } from "@/lib/seller/membership";

export async function POST(request: Request) {
  const { user, error } = await requireSessionUser();
  if (error) return error;

  const body = (await request.json().catch(() => null)) as { reason?: unknown } | null;

  try {
    const billing = await cancelVerifiedMembership(user.id, body?.reason);
    revalidatePath("/seller");
    revalidatePath("/seller/billing");
    return NextResponse.json({ ok: true, billing });
  } catch (err) {
    console.error("seller/membership cancel error", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unable to cancel Verified membership.",
      },
      { status: 400 },
    );
  }
}
