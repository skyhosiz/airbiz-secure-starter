# Context Budget Rules

ใช้ไฟล์นี้เมื่องานเกี่ยวกับ agent usability, repo hygiene, status docs, E2E maintainability, source file size, หรือการแตกไฟล์/refactor เพื่อลด context bloat

## Principles

- `AGENTS.md` ต้องเป็น short router และ operating contract ไม่ใช่ handbook ยาว
- รายละเอียดเชิงโดเมนควรอยู่ใน canonical files ใต้ `docs/agent/`
- Codex ห้าม append `docs/status/current-status.md` หรือ `docs/status/work-log.md` แบบไม่สิ้นสุด
- large active docs ควรถูก archive แทนการขยายไฟล์ active ไปเรื่อย ๆ
- line-count thresholds เป็น warning signals ไม่ใช่ automatic permission ให้ refactor
- ห้าม split/refactor tests หรือ source files เพียงเพื่อความสวยงาม
- E2E refactor ต้อง preserve runtime proof และห้ามลด coverage
- archive หรือ move history ดีกว่า delete history
- context budget checks เป็น warning-only ในช่วงแรก
- เป้าหมายใหม่คือไฟล์ versioned ทุกไฟล์ไม่เกิน 100 บรรทัด โดยใช้ `scripts/check-line-limit.ps1` เป็น inventory ก่อน
- ห้ามเปิด `check-line-limit.ps1 -Enforce` ใน hook/CI จนกว่า existing violations จะถูกแยกเป็น slice และ validate แล้ว
- Remaining over-limit files must stay explicit in `docs/agent/line-limit-debt-register.md`.

## Permanent File-Size Defaults

- New files should be <=100 physical lines.
- Files with real content edits should end <=100 physical lines whenever practical.
- 200 physical lines is an emergency ceiling, not the standard.
- No new or edited file should exceed 200 lines.
- Any file that must exceed 100 lines needs explicit summary or PR justification.
- Do not create large all-in-one files.
- Avoid vague dumping-ground names such as `utils.ts`, `helpers.ts`, `misc.ts`, or `common.ts` unless the file is tiny and narrowly scoped.
- Split by responsibility: types, state, setup, cleanup, auth, fixtures, requests/actions, assertions, cases, mappers, validators, rules, or services.
- Pure path moves of legacy files may keep their existing line count, but they must be recorded as debt if they remain over 100 lines.
- These defaults apply to source, E2E specs/helpers, scripts, docs, status docs, UI pages/components, API routes/services/controllers, and feature work.

## Thresholds

| Category | Warn | High warn |
| --- | ---: | ---: |
| `AGENTS.md` | >120 lines | >160 lines |
| `docs/agent/*.md` canonical docs | >120 lines | >180 lines |
| top-level compatibility agent docs | >60 lines | >120 lines |
| `docs/status/current-status.md` | >180 lines | >250 lines |
| `docs/status/work-log.md` | >800 lines | >1200 lines |
| `apps/web/e2e/*.spec.ts` | >500 lines | >800 lines |
| source files | >500 lines | >800 lines |
| helper files | >350 lines | >500 lines |

## Status Docs

- `current-status.md` must describe current repo and milestone state only.
- `work-log.md` should contain active/recent work only.
- Older completed work should move to `docs/status/archive/`.
- Prefer monthly archives such as `docs/status/archive/YYYY-MM.md`.
- Move only whole dated sections or clearly bounded snapshots.
- Do not summarize, truncate, or replace archived content with placeholders.

## E2E And Source Files

- Specs over threshold require discovery before refactor.
- Repeated fixture, Prisma, safety-gate, auth/session, or API helper patterns are valid extraction candidates.
- Extraction should happen in a separate PR when it changes test structure.
- Source files over threshold require local architecture review before splitting.
- Do not create new files/folders unless they reduce real duplication, isolate risk, or match existing repo structure.
- การลดไฟล์ให้ต่ำกว่า 100 บรรทัดต้องทำเป็น slice เล็กตาม ownership boundary และต้องรักษา validation proof ของ flow เดิม
- Multi-file E2E helper domains must live under `apps/web/e2e/helpers/<domain>/`, expose a short `index.ts`, keep specs on facades, split internals by responsibility, keep new helper files <=100 physical lines, and avoid flat helper sprawl or hidden cross-scenario internals.
