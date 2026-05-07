# Task Execution Workflow

ใช้ไฟล์นี้สำหรับ task flow, scope control, local verification, environment handling และกฎการทำงานร่วมกันระหว่างผู้ใช้กับ agent
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Required Reading Before Any Change

ก่อนแก้ไฟล์ ต้องอ่านอย่างน้อย:

1. `AGENTS.md`
2. ไฟล์ที่ผู้ใช้ระบุชื่อโดยตรง
3. ไฟล์ที่เกี่ยวข้องกับ flow โดยตรง
4. schema, DTO, controller, service, page หรือ component ที่เกี่ยวข้อง
5. README/docs ที่เกี่ยวข้องเมื่อมี

สำหรับ backend ให้ controller, service, DTO/validation ที่เกี่ยวข้อง และ `prisma/schema.prisma` ถ้าเกี่ยวกับ database behavior

สำหรับ frontend ให้อ่าน page/component ที่เกี่ยวข้อง จุดเรียก API จริง route และ type/interface ที่ page ใช้อยู่จริง

สำหรับ repo hygiene หรือ refactor discovery ให้ดู `docs/agent/context-budget-rules.md` และรัน context budget check เมื่อเกี่ยวข้อง

ห้ามแก้จากการเดาโครงสร้าง

## Mandatory Pre-Change Summary

ก่อนแก้ไฟล์ ต้องสรุป:

1. Current architecture: ไฟล์ request/response path route/page/component/service ที่เกี่ยวข้อง
2. Verified local status: ตรวจอะไรแล้ว อะไรยังไม่ได้ตรวจ สถานะ compile/runtime/smoke
3. Current risks: ความเสี่ยงพัง scope หลุด หรือแตะ security/data consistency
4. Safest next step: การเปลี่ยนแปลงที่เล็กและคุ้มที่สุด พร้อมเหตุผล
5. Files to change: รายชื่อไฟล์ เหตุผล และความเสี่ยงของแต่ละไฟล์

ห้ามแก้ก่อนสรุปครบ ยกเว้นผู้ใช้ระบุ emergency process สำหรับงานรอบนั้นอย่างชัดเจน

## Scope Control

ทำให้การเปลี่ยนแปลงเล็กที่สุด ย้อนกลับง่ายที่สุด และตรวจผลได้ง่ายที่สุด

ทำได้โดยไม่ต้องขออนุมัติเพิ่มเมื่ออยู่ใน scope แล้ว:

- logic เฉพาะจุดใน scope ที่อนุมัติแล้ว
- UI/UX patch เล็กใน flow เดิม
- type/interface/component เล็กที่รองรับงานนั้นโดยตรง
- read-only endpoint ขนาดเล็กเมื่อจำเป็นและอธิบายก่อน

ต้องขออนุมัติก่อนแตะ:

- auth, authorization หรือ session
- schema หรือ migration
- dependency versions
- lint/build/test config
- payment หรือ webhook
- secret/env strategy
- deployment
- endpoint ใหม่ที่กระทบกว้าง
- large refactor
- behavior change ของ route เดิมที่กระทบหลาย flow
- E2E helper extraction หรือ source split ที่เกิดจาก context budget warning

ถ้างานไหลไปถึงเรื่องเหล่านี้ ให้หยุดและขออนุมัติ

## Context Hygiene

- ห้าม append status docs indefinitely; ถ้าไฟล์ active ใหญ่เกิน threshold ให้เสนอ archive
- archive ดีกว่า delete history
- line-count warnings เป็น discovery signals เท่านั้น
- E2E/source refactor ต้องแยก PR และต้องมี validation proof ที่เหมาะสม

## Compile vs Runtime vs Smoke Test

ต้องแยกให้ชัด:

- Compile: TypeScript/build/lint ผ่าน
- Runtime: API/web start ได้ env มีจริง port เปิดจริง
- Smoke test: request/page/content/interaction จริงพิสูจน์ behavior

ห้ามเอา compile success ไปแทน runtime success และห้ามเอา route log ไปแทน smoke test

## Long-Running Command Policy

ห้ามรันคำสั่ง long-running เองโดยอัตโนมัติ:

- `pnpm dev`
- `pnpm dev:api`
- `pnpm dev:web`
- `next dev`
- `nest start --watch`
- browser automation ที่รอ server ค้าง
- คำสั่งใด ๆ ที่โดยธรรมชาติไม่จบเอง

ให้ส่งคำสั่งให้ผู้ใช้รันแทน เลือกคำสั่งที่จบเร็ว เช่น `tsc --noEmit`, `Invoke-RestMethod`, `Invoke-WebRequest`, `git diff`, `Select-String`, `Format-Table`, `ConvertTo-Json`

ถ้าต้องทดสอบ runtime ให้บอกชัดว่าต้อง start DB/API/Web อย่างไร ใช้ env อะไร เปิด URL ไหน ควรเห็นอะไร และถ้าไม่ผ่านต้องดูอะไรต่อ

## Environment Policy

ถ้าคำสั่งหรือ feature พึ่ง env ให้ระบุว่า env ไหนจำเป็นและฝั่งไหนใช้

ตัวอย่าง:

- API ต้องใช้ `DATABASE_URL`
- Web ไม่ต้องใช้ `DATABASE_URL` ถ้าเรียก API ผ่าน network
- Web อาจใช้ `NEXT_PUBLIC_API_URL` หรือ fallback behavior

ห้ามสรุปว่าระบบพังถ้าปัญหาอาจเป็น env ไม่ครบ

## Local Verification Mode

ค่าเริ่มต้นของโปรเจกต์นี้คือผู้ใช้เป็นคนรัน local runtime

หน้าที่ของ agent:

- อ่าน code
- วิเคราะห์ architecture
- สรุป risks
- แก้ code/docs
- สรุป diff
- ให้คำสั่ง verify แบบ PowerShell-first ที่สั้น
- ตีความ output ที่ผู้ใช้ส่งกลับมา

หน้าที่ของผู้ใช้:

- start DB/API/Web
- set env
- เปิด browser
- รัน PowerShell smoke tests
- ส่ง output/screenshots กลับมา

ห้ามแย่งรัน long-running runtime processes

## Preferred Collaboration Sequence

1. อ่านไฟล์ที่เกี่ยวข้อง
2. สรุป architecture, verified status, risks และ safest next step
3. สรุป files to change
4. รออนุมัติ เว้นแต่ผู้ใช้อนุญาตให้เดินต่อชัดเจนแล้ว
5. แก้ไฟล์
6. สรุป diff
7. ให้คำสั่ง verify สำหรับผู้ใช้
8. ตรวจ preflight ของ verify: object มีจริง field มีจริง URL ครบ
9. ให้ผู้ใช้ส่งผลกลับมา
10. สรุป pass/fail จากหลักฐาน

ห้ามข้ามขั้น เว้นแต่ผู้ใช้เปลี่ยน process ของงานรอบนั้นชัดเจน

## Absolute Rule for Runtime Proof

ถ้า long-running commands, env runtime หรือ browser interaction เป็นหลักฐานสำคัญ:

- agent ห้ามอ้างว่า verify เรียบร้อยแล้ว
- ผู้ใช้ต้องเป็นคนรัน
- agent ให้คำสั่งและตีความผลเท่านั้น
