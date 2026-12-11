-- AlterTable
ALTER TABLE "VerifiedMembership" ADD COLUMN "cardBrand" TEXT;
ALTER TABLE "VerifiedMembership" ADD COLUMN "cardLast4" TEXT;
ALTER TABLE "VerifiedMembership" ADD COLUMN "cardExpMonth" INTEGER;
ALTER TABLE "VerifiedMembership" ADD COLUMN "cardExpYear" INTEGER;
ALTER TABLE "VerifiedMembership" ADD COLUMN "pendingInterval" TEXT;

-- CreateTable
CREATE TABLE "VerifiedMembershipCharge" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "interval" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'paid',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerifiedMembershipCharge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VerifiedMembershipCharge_userId_paidAt_idx" ON "VerifiedMembershipCharge"("userId", "paidAt");

-- AddForeignKey
ALTER TABLE "VerifiedMembershipCharge" ADD CONSTRAINT "VerifiedMembershipCharge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
