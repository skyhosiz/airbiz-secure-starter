// RTE: SEC-03 regression for technician job photo upload/storage hardening.
// Boundary: local/dev E2E only; no real customer data.
import { test } from '@playwright/test';
import {
  acceptValidTechnicianPhotoEvidence,
  rejectUnsafeTechnicianPhotoEvidence,
} from '../helpers/technician-photo-storage-hardening';

test('valid PNG JPEG and WebP job photos upload and protected view is hardened', async ({ request }) => {
  await acceptValidTechnicianPhotoEvidence(request);
});

test('spoofed mismatched and oversized job photos are rejected', async ({ request }) => {
  await rejectUnsafeTechnicianPhotoEvidence(request);
});
