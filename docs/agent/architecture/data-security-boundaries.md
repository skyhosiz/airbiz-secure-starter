# Architecture, Data, and Security Boundaries

Use this file for backend, API, database, security, authorization, file upload, and
data-boundary decisions. `AGENTS.md` remains the canonical entry point.

## Backend Change Reading Requirements

For backend work, read:

- controller
- service
- DTO or validation
- `prisma/schema.prisma` when database behavior is involved

Do not patch backend behavior from guessed flow.

## API and Data Boundaries

- Controller should stay thin.
- Business rules belong in services/domain logic.
- Input validation must not be bypassed.
- API contracts should change narrowly and only for proven needs.
- Read-only endpoint additions must be small, justified, and scoped.
- Do not expose data beyond what the use case requires.

## Database and Relation Consistency

- Customers, service locations, aircon units, jobs, and technicians must keep clear
  ownership and relations.
- Do not loosen relation checks for speed.
- Do not add schema/migration without explicit approval.
- Do not store personal data beyond operational need.
- Indexing decisions should follow real query patterns, not guesses.

## Auth and Authorization

- Auth, authorization, and session work always requires explicit approval.
- Deny by default.
- Role alone is not enough for production authorization decisions.
- Access rules should also consider ownership, branch/team, assigned technician,
  job status, and object relation where relevant.

## File Upload and Media

- Production media flow must use safe storage strategy, signed access where needed,
  file type whitelist, size limits, metadata sanitization, and rollback/degraded mode.
- Dev-only local upload/view routes must remain clearly documented as not production-safe.
- Do not present local/dev-only media access as production-ready.

## Security Governance References

When work touches security, auth, permissions, storage, production readiness, or
release criteria, also read:

- `docs/02-security-baseline.md`
- `docs/03-permissions-matrix.md`
- `docs/06-engineering-decision-rules.md`
- `docs/08-release-acceptance-checklist.md`
