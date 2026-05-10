-- Add manual payment verification fields for Thailand-first PromptPay/transfer slip workflows.
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED');

ALTER TABLE "Payment"
  ADD COLUMN "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
  ADD COLUMN "slipObjectKey" TEXT,
  ADD COLUMN "submittedAt" TIMESTAMP(3),
  ADD COLUMN "verifiedAt" TIMESTAMP(3),
  ADD COLUMN "verifiedById" TEXT,
  ADD COLUMN "rejectionReason" TEXT;

CREATE INDEX "Payment_status_submittedAt_idx" ON "Payment"("status", "submittedAt");
