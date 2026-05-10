# Testing Runbook

## Full E2E Local Run

### Safer helper

Use the helper first so local full E2E does not depend on manual env guessing:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/full-e2e-local.ps1 -DryRun
```

`-DryRun` is the default behavior. It checks prerequisites, normalizes local process host/rate-limit env names, and never prints secret values. It does not run Playwright.

When the dry-run reports that prerequisites are ready and API/Web are already running, run the suite explicitly:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/full-e2e-local.ps1 -Run
```

The helper:

- requires a clean working tree before `-Run`
- verifies required env variable names are present without printing values
- uses `127.0.0.1` consistently for API, Web, and Playwright URLs
- sets local process defaults for `PLAYWRIGHT_API_URL`, `PLAYWRIGHT_BASE_URL`, `NEXT_PUBLIC_API_URL`, and `API_RATE_LIMIT_MAX=3000`
- blocks the default non-MFA full run path when `MFA_TOTP_ENCRYPTION_KEY` is set, unless `-AllowMfaTotp` is passed for an MFA-specific run
- checks API reachability at `http://127.0.0.1:4000`
- checks Web reachability at `http://127.0.0.1:3000`
- calls `scripts/clean-generated.ps1` after a real `-Run` when available
- prints `git status --short` at the end

Manual fallback remains:

ใช้ runbook นี้สำหรับ full Playwright E2E ในเครื่อง local เท่านั้น ห้ามบันทึกหรือพิมพ์ค่า secret/env values ลง log, docs, screenshot หรือ commit

ก่อนรัน:

- ยืนยันว่า `git status --short` clean
- ใช้ host ให้สอดคล้องกันเป็น `127.0.0.1` สำหรับ API, Web และ Playwright
- สำหรับ full E2E local run ให้ตั้ง `API_RATE_LIMIT_MAX=3000` ใน API/test runtime เพื่อลด false 429 จากจำนวน request ของ suite
- สำหรับ non-MFA run path อย่าเปิด MFA/TOTP env ถ้ามันทำให้ runtime path ของ test นี้เปลี่ยน
- ยืนยันว่า API พร้อมที่ `http://127.0.0.1:4000`
- ยืนยันว่า Web พร้อมที่ `http://127.0.0.1:3000`

คำสั่งหลัก:

```powershell
pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list
```

การตีความผล:

- นับเป็น full E2E proof เฉพาะเมื่อ `failed=0`, `skipped=0`, และไม่มี test ที่ did not run
- skipped tests ไม่ใช่ proof
- ถ้า safety gate block เพราะ working tree dirty ให้ clean หรือ commit งานที่เกี่ยวข้องก่อน rerun

หลังรัน:

- restore generated Playwright marker ถ้ามีการแก้:

```powershell
git restore apps/web/test-results/.last-run.json
```

- ลบ local debug log ถ้าเกิดขึ้น:

```powershell
Remove-Item apps/web/debug.log -ErrorAction SilentlyContinue
```

- ถ้ามี script cleanup ให้ใช้:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1
```

- ตรวจซ้ำ:

```powershell
git status --short
```
