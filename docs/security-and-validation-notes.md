# Security And Validation Notes

เอกสารนี้สรุป security posture และ validation discipline ของ Airbiz Service OS ในสถานะ MVP/internal tool ปัจจุบัน

## Source Of Truth

- authenticated session user เป็น source of truth สำหรับ role และ branch scope
- client ไม่ควรส่ง `branchId` เพื่อเลือกข้อมูลสาขาเองใน flow สำคัญ
- API ต้อง enforce branch scope จาก session user

## RBAC

ระบบใช้ role-based access control ตาม flow:

- `OWNER` และ `ADMIN` ใช้ในงานบริหารและ reminder dry-run
- `DISPATCHER` ใช้กับ job coordination บาง flow
- `TECHNICIAN` ใช้กับ technician job detail/work evidence flow
- `ACCOUNTANT` ใช้กับ invoice/payment review flow ตามที่ endpoint/UI รองรับ

ข้อควรระวัง:

- อย่าลด guard เพื่อให้ test ผ่านเร็วขึ้น
- อย่าย้าย auth/RBAC assertion ไปอยู่ helper ที่อ่าน assumption ไม่เห็น
- role visibility ใน UI ไม่ทดแทน API authorization

## Branch Scope

- branch scope ต้องมาจาก session user
- invoice/payment/reminder candidates ต้องถูกจำกัดตาม branch ของ session user
- E2E ควรพิสูจน์ cross-branch isolation สำหรับ flow ที่เสี่ยง

## Protected Slip Access

- uploaded slip เป็น payment proof สำหรับ staff review เท่านั้น
- ระบบไม่ควร expose raw filesystem path
- slip file access ต้องผ่าน protected endpoint และ branch/role checks
- DB ควรเก็บ object key หรือ metadata ที่จำเป็น ไม่เก็บ raw file content หรือ base64

## Manual Payment Verification

- สลิปเป็น customer-submitted evidence ไม่ใช่ proof ว่าเงินเข้าจริง
- invoice ไม่ควรถูก mark paid จาก upload อย่างเดียว
- staff ต้องตรวจสอบกับรายการเงินจริงในบัญชีธนาคารก่อน verify
- reject flow ควรเก็บเหตุผลอย่างชัดเจน
- ยังไม่มี OCR, automatic verification, bank reconciliation, bank API หรือ payment gateway

## Reminder Dry-Run

- reminder endpoint ปัจจุบันเป็น dry-run preview
- response ต้องระบุ `sent: false`
- ไม่ใช้ LINE channel access token
- ไม่ call LINE outbound API
- ไม่ persist queue/retry/scheduler
- recipient identifiers ต้อง masked หรือ omitted เท่าที่เหมาะสม
- อย่า print token/env/customer private data

## Secrets And Private Data

ห้าม print หรือ commit:

- `.env` values
- LINE tokens/secrets
- cookies/session values
- passwords/password hashes
- MFA secrets/recovery codes
- private keys
- real customer identifiers ที่ไม่จำเป็นต่อการทดสอบ

## Validation Discipline

หลักฐานที่ใช้ยืนยันงานต้องมาจาก command output จริง:

- `git diff --check`
- build/typecheck ที่เกี่ยวข้องกับ scope
- focused Playwright spec สำหรับ flow ที่เปลี่ยน
- `scripts/check-context-budget.ps1` แบบ warning-only
- `scripts/auto-cleanup.ps1` แบบ report-only
- `git status --short`

กฎสำคัญ:

- ห้าม claim ว่าผ่าน ถ้าไม่ได้รันจริง
- skipped tests ไม่ใช่ proof
- runtime/env blocker ต้องรายงานตรง ๆ
- docs-only change ไม่ควรแตะ app/API/schema/test/package/config
