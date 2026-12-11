import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/api-helpers";
import { resumeVerifiedMembership } from "@/lib/seller/membership";

export async function POST() {
  const { user, error } = await requireSessionUser();
  if (error) return error;

  try {
    const billing = await resumeVerifiedMembership(user.id);
    revalidatePath("/seller");
    revalidatePath("/seller/billing");
    return NextResponse.json({ ok: true, billing });
  } catch (err) {
    console.error("seller/membership resume error", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unable to resume Verified membership.",
      },
      { status: 400 },
    );
  }
}
