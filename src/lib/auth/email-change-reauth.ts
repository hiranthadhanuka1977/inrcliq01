import bcrypt from "bcryptjs";
import { LOGIN_CODE_COOLDOWN_SECONDS, LOGIN_CODE_EXPIRY_MINUTES } from "@/lib/auth/login-code.constants";
import { sendEmailChangeReauthCodeEmail } from "@/lib/email/notifications";
import { prisma } from "@/lib/prisma";

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function latestCode(userId: string) {
  return prisma.emailChangeReauthCode.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getEmailChangeReauthCooldownRemaining(userId: string) {
  const latest = await latestCode(userId);
  if (!latest) return 0;

  const cooldownEndsAt = latest.createdAt.getTime() + LOGIN_CODE_COOLDOWN_SECONDS * 1000;
  const remaining = Math.ceil((cooldownEndsAt - Date.now()) / 1000);

  return remaining > 0 ? remaining : 0;
}

export async function createEmailChangeReauthCode(userId: string, email: string) {
  const remaining = await getEmailChangeReauthCooldownRemaining(userId);
  if (remaining > 0) {
    return {
      ok: false as const,
      error: `Please wait ${remaining} seconds before sending another code.`,
      cooldownRemaining: remaining,
    };
  }

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + LOGIN_CODE_EXPIRY_MINUTES * 60 * 1000);

  await prisma.emailChangeReauthCode.updateMany({
    where: { userId, usedAt: null },
    data: { usedAt: new Date() },
  });
  await prisma.emailChangeReauthCode.create({
    data: { userId, codeHash, expiresAt },
  });

  await sendEmailChangeReauthCodeEmail(email, code);

  return { ok: true as const, code, email, cooldownRemaining: LOGIN_CODE_COOLDOWN_SECONDS };
}

export async function findValidEmailChangeReauthCode(userId: string, code: string) {
  const record = await prisma.emailChangeReauthCode.findFirst({
    where: { userId, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!record) return null;
  const matches = await bcrypt.compare(code, record.codeHash);
  if (!matches) return null;
  return record;
}
