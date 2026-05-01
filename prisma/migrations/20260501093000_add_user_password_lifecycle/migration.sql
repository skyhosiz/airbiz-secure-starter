-- Add password lifecycle state used by future owner/admin bootstrap and reset-required flows.
ALTER TABLE "User" ADD COLUMN "passwordResetRequired" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "passwordChangedAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "passwordResetRequiredAt" TIMESTAMP(3);
