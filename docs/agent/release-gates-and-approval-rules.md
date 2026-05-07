# Release Gates and Approval Rules

ไฟล์นี้เป็น compatibility summary สำหรับ release gates และ approval
กฎ release gates และ approval ถูกย้ายไปที่:

- `docs/agent/testing/release-gates.md`

ให้ใช้ไฟล์ใหม่เป็นแหล่งอ้างอิงหลัก

## Senior Release Guardrails

- no commit before relevant validation passes
- no push without explicit instruction
- no direct `main` push
- no force push without explicit authorization
- no merge until PR scope is clean and validation proof is recorded
- after merge, sync local `main` before starting new work
- branch cleanup is allowed only after merge is confirmed and cleanup is safe
