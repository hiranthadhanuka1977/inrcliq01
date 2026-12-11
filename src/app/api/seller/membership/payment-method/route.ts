import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSessionUser } from "@/lib/api-helpers";
import { updateMembershipCard } from "@/lib/seller/membership";

export async function POST(request: Request) {
  const { user, error } = await requireSessionUser();
  if (error) return error;

  const body = (await request.json().catch(() => null)) as { card?: unknown } | null;

  try {
    const billing = await updateMembershipCard(user.id, body?.card);
    revalidatePath("/seller");
    revalidatePath("/seller/billing");
    return NextResponse.json({ ok: true, billing });
  } catch (err) {
    console.error("seller/membership payment-method error", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unable to update the card.",
      },
      { status: 400 },
    );
  }
}
