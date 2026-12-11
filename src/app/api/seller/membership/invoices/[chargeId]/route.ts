import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import {
  buildMembershipInvoicePdf,
  membershipInvoiceFileName,
} from "@/lib/seller/membership-invoice";

type RouteContext = {
  params: Promise<{ chargeId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { user, error } = await requireSessionUser();
  if (error || !user) return error;

  const { chargeId } = await context.params;
  const charge = await prisma.verifiedMembershipCharge.findFirst({
    where: { id: chargeId, userId: user.id, status: "paid" },
  });
  if (!charge) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const profile = await prisma.userProfile.findUnique({
    where: { userId: user.id },
    select: { displayName: true },
  });
  const billedToName =
    profile?.displayName?.trim() ||
    [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
    "Seller";

  const pdf = buildMembershipInvoicePdf({
    chargeId: charge.id,
    paidAt: charge.paidAt,
    amountCents: charge.amountCents,
    interval: charge.interval,
    label: charge.label,
    status: charge.status,
    billedToName,
    billedToEmail: user.email,
  });
  const fileName = membershipInvoiceFileName(charge.id, charge.paidAt);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
