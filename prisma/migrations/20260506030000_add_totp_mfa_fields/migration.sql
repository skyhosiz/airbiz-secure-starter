-- RTE: Adds encrypted TOTP MFA storage fields for OWNER/ADMIN login hardening.
-- Boundary: schema-only data shape; runtime encryption and verification live in API auth code.
ALTER TABLE "User" ADD COLUMN "mfaTotpSecretEncrypted" TEXT;
ALTER TABLE "User" ADD COLUMN "mfaTotpVerifiedAt" TIMESTAMP(3);
