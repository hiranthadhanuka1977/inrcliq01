import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/credentials";
import { findValidEmailChangeReauthCode } from "@/lib/auth/email-change-reauth";
import { requireSessionUser } from "@/lib/api-helpers";
import { isChosenPassword } from "@/lib/feed/profile-completion";
import { parseLoginCode } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    const body = await request.json();
    const password = typeof body.password === "string" ? body.password : "";
    const rawCode = typeof body.code === "string" ? body.code : "";

    if (password) {
      if (!isChosenPassword(user.passwordHash)) {
        return NextResponse.json(
          { error: "This account uses a sign-in code. Request a code instead." },
          { status: 400 },
        );
      }
      const matches = await verifyPassword(password, user.passwordHash!);
      if (!matches) {
        return NextResponse.json({ error: "That password is incorrect." }, { status: 401 });
      }
      return NextResponse.json({ ok: true, method: "password" });
    }

    const parsed = parseLoginCode(rawCode);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please enter the 6-digit code." },
        { status: 400 },
      );
    }

    const record = await findValidEmailChangeReauthCode(user.id, parsed.data);
    if (!record) {
      return NextResponse.json({ error: "That code is incorrect or has expired." }, { status: 400 });
    }

    return NextResponse.json({ ok: true, method: "code" });
  } catch (err) {
    console.error("POST /api/feed/me/email/reauth/verify error", err);
    return NextResponse.json({ error: "Unable to confirm your identity." }, { status: 500 });
  }
}
