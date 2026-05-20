# Session Handoff and Review Workflow

ใช้ไฟล์นี้เมื่อเริ่ม session ใหม่, สรุปงานให้ agent ถัดไป, ลด context bloat, ใช้ subagent, หรือขอ independent review
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Goals

- ข้อมูลสำคัญต้องอยู่ใน repo ไม่ใช่อยู่แค่ใน chat
- session ใหม่ต้องเริ่มจากหลักฐานจริง ไม่ใช่ความจำของ agent ก่อนหน้า
- handoff ต้องสั้น เนื้อแน่น และพอให้ทำงานต่อได้โดยไม่โหลดทุกอย่าง
- review ต้องจับ bug, scope creep, missing proof, security/RBAC/privacy risk และ PR hygiene

## Start-Of-Session Bootstrap

ก่อนเริ่มงานใหม่ให้ทำขั้นต่ำ:

1. อ่าน `AGENTS.md`
2. อ่าน `docs/agent/core.md`
3. อ่าน policy module ที่เกี่ยวข้องกับงาน
4. อ่าน `docs/status/current-status.md`
5. อ่านช่วงล่าสุดของ `docs/status/work-log.md` และ archive เฉพาะเมื่อจำเป็น
6. verify ด้วย PowerShell:
   - `git branch --show-current`
   - `git status --short`
   - `git rev-parse --short HEAD`

ถ้าสถานะใน docs ไม่ตรงกับ git evidence ให้หยุดและรายงาน mismatch ก่อนแก้ไฟล์

## Finding Old Work

- ใช้ `rg` หรือ `rg --files` ก่อนเปิดไฟล์จำนวนมาก
- ค้นจาก issue/PR/slice name, route, file path, endpoint, test name หรือ business term
- ถ้าต้องดูประวัติ ให้เริ่มจาก `docs/status/current-status.md`, `docs/status/work-log.md`, แล้วค่อยเปิด `docs/status/archive/`
- ห้ามใช้ docs `01` ถึง `09` แทน work log
- ห้ามสรุปงานเก่าจาก chat memory ถ้าไม่มี path, diff, command output หรือ PR evidence

## When To Reset Session

ควรเปิด session ใหม่เมื่อ:

- feature หรือ PR ก้อนหนึ่งจบแล้วและ status docs ถูกอัปเดตแล้ว
- merge แล้ว sync local `main` แล้ว
- context เริ่มใหญ่จนเสี่ยงสรุปผิดหรืออ่านไฟล์ผิด
- เปลี่ยนจาก domain หนึ่งไปอีก domain หนึ่ง เช่น payment ไป auth
- หลังแก้ security/payment/auth/session/RBAC ที่ต้องการ fresh review

ไม่ต้อง reset ทุกครั้งเมื่อ:

- งานยังอยู่ใน slice เดิมและ context ยังควบคุมได้
- กำลังรอ output validation จากผู้ใช้
- ยังไม่ได้สรุป handoff ที่มี branch, commit, diff, validation, risk และ next step

## Handoff Contents

handoff ที่ดีต้องมี:

- task scope และ out-of-scope
- branch, HEAD, working tree status
- files changed และเหตุผล
- validation commands พร้อม output จริง หรือระบุว่า not attempted/blocked
- skipped test count ถ้ามี และห้ามนับเป็น passed
- security/RBAC/privacy/payment impact
- PR/merge state, remote branch state, และ branch cleanup state
- remaining risks และ safest next step

ใช้ `scripts/prepare-session-handoff.ps1` เพื่อพิมพ์ local evidence scaffold ได้ แต่ต้องเติมข้อเท็จจริงจาก diff/output จริงก่อนใช้เป็น handoff สุดท้าย

## Subagent Use

- ใช้ subagent กับคำถามแคบ ๆ เช่น "อ่านไฟล์เหล่านี้แล้วบอก risk พร้อม line/path"
- ให้ context เท่าที่จำเป็นเท่านั้น: scope, files, command output, expected answer format
- ให้ subagent ตอบด้วยข้อเท็จจริง, path, line, output และสิ่งที่ยังไม่ได้ตรวจ
- main agent ยังรับผิดชอบ final decision และต้องไม่ outsource approval gate
- ห้ามให้ subagent ขยาย scope, bypass hook, ลด safety gate หรือเดา env/payload

## Independent Review Gate

ก่อน commit/PR สำหรับ diff ที่ไม่ trivial ให้ทำอย่างน้อยหนึ่งอย่าง:

- self-review diff แบบ findings-first
- ให้ subagent หรือ reviewer แยกตรวจ spec compliance และ code quality
- ถ้า reviewer พบ issue ให้แก้หรือบันทึกเป็น risk ก่อน claim done

review ต้องเช็ก PR hygiene ด้วย:

- PR body ไม่มี placeholder
- validation เป็น output จริง
- ไม่มีคำว่า codex ใน branch, PR title, heading หรือ commit message
- squash merge ต้องใช้ explicit subject
- หลัง merge ต้อง sync local `main`
- delete feature branch เฉพาะหลังยืนยัน merge แล้วและ cleanup ปลอดภัย
