import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/api-helpers";
import { scheduleMembershipInterval } from "@/lib/seller/membership";

export async function POST(request: Request) {
  const { user, error } = await requireSessionUser();
  if (error) return error;

  const body = (await request.json().catch(() => null)) as { interval?: string } | null;

  try {
    const billing = await scheduleMembershipInterval(user.id, body?.interval);
    revalidatePath("/seller/billing");
    return NextResponse.json({ ok: true, billing });
  } catch (err) {
    console.error("seller/membership plan error", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unable to change the Seller Tools plan.",
      },
      { status: 400 },
    );
  }
}
