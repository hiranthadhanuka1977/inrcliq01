import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/api-helpers";
import {
  disableFamilyCircle,
  enableFamilyCircle,
  getFamilyCircleSettingsState,
  setFamilyCircleNavVisible,
} from "@/lib/guardian/family-circle-settings";

export async function GET() {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    return NextResponse.json(await getFamilyCircleSettingsState(user));
  } catch (err) {
    console.error("GET /api/feed/me/family-circle error", err);
    return NextResponse.json({ error: "Unable to read Family Circle settings." }, { status: 500 });
  }
}

export async function POST() {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    const result = await enableFamilyCircle(user);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status: result.status },
      );
    }

    return NextResponse.json({
      ok: true,
      ...(await getFamilyCircleSettingsState({
        ...user,
        familyCircleEnabledAt: user.familyCircleEnabledAt ?? new Date(),
        familyCircleNavHidden: user.familyCircleEnabledAt == null ? false : user.familyCircleNavHidden,
      })),
    });
  } catch (err) {
    console.error("POST /api/feed/me/family-circle error", err);
    return NextResponse.json({ error: "Unable to enable Family Circle." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    const body = (await request.json().catch(() => null)) as { navVisible?: unknown } | null;
    if (typeof body?.navVisible !== "boolean") {
      return NextResponse.json({ error: "Choose whether Family Circle shows in the left navigation." }, { status: 400 });
    }

    await setFamilyCircleNavVisible(user.id, body.navVisible);

    return NextResponse.json({
      ok: true,
      ...(await getFamilyCircleSettingsState({
        ...user,
        familyCircleNavHidden: !body.navVisible,
      })),
    });
  } catch (err) {
    console.error("PATCH /api/feed/me/family-circle error", err);
    return NextResponse.json({ error: "Unable to update Family Circle visibility." }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const { user, error } = await requireSessionUser();
    if (error) return error;

    const result = await disableFamilyCircle(user);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error, code: result.code },
        { status: result.status },
      );
    }

    return NextResponse.json({
      ok: true,
      ...(await getFamilyCircleSettingsState({
        ...user,
        familyCircleEnabledAt: null,
      })),
    });
  } catch (err) {
    console.error("DELETE /api/feed/me/family-circle error", err);
    return NextResponse.json({ error: "Unable to turn off Family Circle." }, { status: 500 });
  }
}
