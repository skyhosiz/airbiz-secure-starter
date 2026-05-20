// RTE: Shared exact dirty-path allowlist for focused E2E stability patch work.
// Boundary: test safety metadata only; paths are exact and do not loosen matching semantics.
export const E2E_STABILITY_PATCH_DIRTY_PATHS = [
  'apps/web/e2e/helpers/api-path.ts',
  'apps/web/e2e/helpers/e2e-stability-safety-gate.ts',
  'apps/web/e2e/helpers/mfa-setup-ui/owner-auth.ts',
  'apps/web/e2e/technicians/technician-workflow-guidance.spec.ts',
];
