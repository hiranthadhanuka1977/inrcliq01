import { NextResponse } from "next/server";
import { onboardingStepAllows } from "@/lib/auth/onboarding";
import { requireSessionUser } from "@/lib/api-helpers";
import { sendProfileCompleteEmail } from "@/lib/email/notifications";
import { seedDefaultChatThreadsForUser } from "@/lib/feed/chat-service";
import { assignTemporaryHandle } from "@/lib/auth/temporary-handle.server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    if (!onboardingStepAllows(user, "interests")) {
      return NextResponse.json({ error: "Finish the previous step first." }, { status: 403 });
    }

    const body = await request.json();
    const skip = Boolean(body.skip);
    const interests = Array.isArray(body.interests)
      ? body.interests.filter((value: unknown): value is string => typeof value === "string")
      : [];

    if (!skip && interests.length === 0) {
      return NextResponse.json({ error: "Please choose at least one interest." }, { status: 400 });
    }

    if (!user.handle?.trim()) {
      const assign = await assignTemporaryHandle(user.id);
      if (!assign.ok) {
        return NextResponse.json({ error: assign.error }, { status: 500 });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { onboardingStep: "complete" },
    });

    await seedDefaultChatThreadsForUser(user.id, { firstName: user.firstName });

    await sendProfileCompleteEmail(user.email, user.firstName ?? "there");

    return NextResponse.json({ ok: true, redirectTo: "/feed" });
  } catch (error) {
    console.error("onboarding/interests error", error);
    return NextResponse.json({ error: "Unable to save interests." }, { status: 500 });
  }
}
