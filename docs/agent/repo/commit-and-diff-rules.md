# Commit and Diff Rules

ใช้ไฟล์นี้สำหรับ git, diff, pre-commit และ repository hygiene
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Commit Policy

- ห้ามแนะนำ commit จนกว่าจะรู้สถานะ working tree
- ก่อนแนะนำ commit ต้องตรวจหรือให้ผู้ใช้ตรวจ `git status`
- ถ้ามี generated files หรือ out-of-scope files ต้องแยกออกก่อน
- ห้ามรวมงานไม่เกี่ยวข้องไว้ใน commit เดียว
- สรุป commit ตาม work item จริง

## Pre-Commit Enforcement

repository มี hook source ที่ version-controlled ที่:

- `hooks/pre-commit`

script สำหรับติดตั้ง hook ในเครื่องคือ:

- `scripts/install-hooks.sh`

หลัง clone ให้ติดตั้ง hook เอง ใน Git Bash/WSL:

```bash
./scripts/install-hooks.sh
```

บน Windows PowerShell ที่มี Git Bash:

```powershell
& "C:\Program Files\Git\bin\bash.exe" ./scripts/install-hooks.sh
```

hook จะ block commit เมื่อ:

- ไม่ได้ stage `docs/status/current-status.md`
- ไม่ได้ stage `docs/status/work-log.md`
- มีไฟล์ `test-results/` ถูก stage
- มีไฟล์ `*.tsbuildinfo` ถูก stage
- `git diff --cached --check` เจอ whitespace error

## Diff Discipline

- ทำ diff ให้ review ได้ง่าย
- หลีกเลี่ยง cosmetic churn ที่ไม่เกี่ยวข้อง
- ห้ามแตะ production/test code ระหว่าง policy-doc refactor
- ถ้า reference หรือ path เปลี่ยน ให้แก้เฉพาะ reference ที่จำเป็น
- รัน `git diff --check` ก่อน commit
