import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaSchemaVersion: string | undefined;
};

/** Bump whenever Prisma models change so the Next.js global singleton is discarded. */
const PRISMA_SCHEMA_VERSION = "20261206140000_verified_membership_cancel_reason";

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);

  return new PrismaClient({ adapter });
}

function hasRequiredModels(client: PrismaClient | undefined): client is PrismaClient {
  return Boolean(
    client &&
      typeof client.feedPost?.findMany === "function" &&
      typeof client.creatorCollection?.findUnique === "function" &&
      typeof client.collectionProduct?.findMany === "function" &&
      typeof client.chatThread?.findMany === "function" &&
      typeof client.chatMessage?.findMany === "function" &&
      typeof client.creatorSubscription?.findUnique === "function" &&
      typeof client.creatorFollow?.findMany === "function" &&
      typeof client.userProfile?.findFirst === "function" &&
      typeof client.specialRequestCatalog?.findUnique === "function" &&
      typeof client.creatorUnavailableDate?.findMany === "function" &&
      typeof client.guardianDmContactControl?.findUnique === "function" &&
      typeof client.childContactTrustBand?.findMany === "function" &&
      typeof client.feedHiddenPost?.findMany === "function" &&
      typeof client.feedBookmark?.findMany === "function" &&
      typeof client.guardianSafetyAlert?.findMany === "function" &&
      typeof client.dmModerationHold?.findMany === "function" &&
      typeof client.senderSafetyStrike?.findMany === "function" &&
      typeof client.userDmRestriction?.findFirst === "function" &&
      typeof client.safetyReport?.create === "function" &&
      typeof client.directMessageBlock?.findMany === "function" &&
      typeof client.directMessageRequest?.findMany === "function" &&
      typeof client.safetyAuditEvent?.create === "function" &&
      typeof client.feedPartnerKey?.findUnique === "function" &&
      typeof client.studioProject?.findMany === "function" &&
      typeof client.emailChangeRequest?.findFirst === "function" &&
      typeof client.passwordChangeCode?.findFirst === "function" &&
      typeof client.emailChangeReauthCode?.findFirst === "function",
  );
}

export function getPrisma(): PrismaClient {
  const cached = globalForPrisma.prisma;
  const versionOk = globalForPrisma.prismaSchemaVersion === PRISMA_SCHEMA_VERSION;

  if (versionOk && hasRequiredModels(cached)) {
    return cached;
  }

  // Drop the old singleton so schema bumps / HMR do not leak pg pools and hang requests.
  if (cached) {
    void cached.$disconnect().catch(() => undefined);
  }

  const client = createPrismaClient();

  if (!hasRequiredModels(client)) {
    throw new Error(
      "Prisma client is missing required models. Run `npx prisma generate` and restart the Next.js dev server.",
    );
  }

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaSchemaVersion = PRISMA_SCHEMA_VERSION;
  }

  return client;
}

/** Lazy proxy so HMR never keeps a stale client without new model delegates. */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
