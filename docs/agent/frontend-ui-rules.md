# Frontend UI Rules

ไฟล์นี้เป็น compatibility summary สำหรับ frontend/UI
กฎ frontend/UI ถูกย้ายไปที่:

- `docs/agent/ui/frontend-ssr-and-state.md`
- `docs/agent/ui/forms-mobile-upload.md`

ให้ใช้ไฟล์ใหม่เป็นแหล่งอ้างอิงหลัก

## Senior Frontend Guardrails

- Use existing protected SSR and access-denied patterns.
- Do not flash protected data before auth/role checks.
- Do not place secrets or one-time sensitive values in URL, localStorage หรือ sessionStorage.
- UI changes must stay within requested scope.
- Do not add charts, export, dashboard complexity หรือ visual polish that expands scope unless explicitly requested.
- Protected pages should clearly handle unauthenticated, unauthorized และ loading/error states where applicable.
- Keep portfolio-quality UI clean, but do not add unrelated polish to feature work.
