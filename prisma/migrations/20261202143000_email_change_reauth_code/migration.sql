CREATE TABLE "EmailChangeReauthCode" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailChangeReauthCode_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EmailChangeReauthCode_userId_createdAt_idx" ON "EmailChangeReauthCode"("userId", "createdAt");

ALTER TABLE "EmailChangeReauthCode" ADD CONSTRAINT "EmailChangeReauthCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
