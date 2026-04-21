# Operations and Governance References

Use this file when work touches roadmap, reliability, monitoring, operations,
release readiness, or project-level decision criteria. `AGENTS.md` remains the
canonical entry point.

## Governance Documents

The docs `01` through `09` are canonical project/governance references and are not
work-log replacements.

- `docs/01-master-plan.md`: product goal, modules, release plan, MVP done criteria
- `docs/02-security-baseline.md`: non-negotiable security controls and threat list
- `docs/03-permissions-matrix.md`: role and permission reference
- `docs/04-roadmap-12-weeks.md`: roadmap reference
- `docs/05-project-constitution.md`: project constitution and decision priorities
- `docs/06-engineering-decision-rules.md`: engineering decision rules
- `docs/07-monitoring-alerting-bcp.md`: monitoring, alerting, and continuity plan
- `docs/08-release-acceptance-checklist.md`: release acceptance and stop-ship checks
- `docs/09-rules-traceability-matrix.md`: rule traceability and approved stack baseline

## Decision Priority

When there are competing options, prioritize:

1. correctness
2. security
3. stability and operability
4. auditability and reversibility
5. UX
6. polish

## Operations and Reliability

- Degraded mode must be explicit.
- Incidents and monitoring should produce actionable evidence.
- Backups and restore paths must be treated as real operational requirements before
  production readiness.
- Release claims must follow evidence gates in `docs/agent/testing/release-gates.md`.
