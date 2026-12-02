import { NextResponse } from "next/server";
import { createEmailChangeReauthCode } from "@/lib/auth/email-change-reauth";
import { requireSessionUser } from "@/lib/api-helpers";

export async function POST() {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    const result = await createEmailChangeReauthCode(user.id, user.email);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, cooldownRemaining: result.cooldownRemaining },
        { status: 429 },
      );
    }

    return NextResponse.json({
      ok: true,
      email: result.email,
      code: result.code,
      cooldownRemaining: result.cooldownRemaining,
    });
  } catch (err) {
    console.error("POST /api/feed/me/email/reauth error", err);
    return NextResponse.json({ error: "Unable to send the confirmation code." }, { status: 500 });
  }
}
