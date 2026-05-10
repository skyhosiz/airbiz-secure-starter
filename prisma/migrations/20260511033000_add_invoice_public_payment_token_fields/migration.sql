-- Add public invoice payment link token metadata for customer payment portal foundation.
ALTER TABLE "Invoice"
  ADD COLUMN "publicPaymentTokenHash" TEXT,
  ADD COLUMN "publicPaymentTokenExpiresAt" TIMESTAMP(3),
  ADD COLUMN "publicPaymentTokenRevokedAt" TIMESTAMP(3),
  ADD COLUMN "publicPaymentTokenCreatedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "Invoice_publicPaymentTokenHash_key" ON "Invoice"("publicPaymentTokenHash");
