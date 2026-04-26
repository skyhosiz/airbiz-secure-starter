# Web UI Foundation

เอกสารนี้เป็น baseline สำหรับ UI/UX refactor ของ web app ในรอบถัดไป
เป้าหมายคือทำให้การปรับ layout, hierarchy, spacing และ component pattern แบ่งเป็นก้อนเล็ก ตรวจง่าย และย้อนกลับง่าย

## Implementation Status

This document remains the baseline roadmap. Actual implementation has progressed beyond the original dark operational polish direction and has pivoted toward AirBiz light premium service UI: light gray/white/soft blue surfaces, deep blue accents, cleaner hierarchy, and an operational data-first feel.

Carrier screenshots used during review are mood/reference only. Do not copy Carrier branding, logo, exact colors, layout, images, assets, or trademarked visual identity.

Current verified status:

- Phase 1 AppShell/page container: done
- Phase 2 Page header: done
- Phase 3 SummaryCards: done
- Phase 4 Table/list/card patterns: mostly done
- Phase 5 Empty/error/degraded states: partial
- Phase 6 Mobile pass: not started
- Visual polish / AirBiz light premium service UI: in progress; key pages already polished (`/dashboard`, `/jobs`, `/customers`, `/customers/[id]`, shared forms)

## Design Principles

1. Operational first
   - หน้าจอนี้ใช้สำหรับงานปฏิบัติการจริง ไม่ใช่ landing page
   - ให้ความสำคัญกับการ scan ข้อมูล, เปรียบเทียบสถานะ และเข้าถึง action ที่จำเป็น

2. Truthful UI
   - UI ต้องไม่สื่อว่าข้อมูลถูกบันทึกหรือปลอดภัยระดับ production ถ้าระบบยังไม่รองรับ
   - local-only, dev-only และ read-only state ต้องสื่อให้ชัด

3. Consistent hierarchy
   - ทุกหน้าควรมีโครงเดียวกัน: app shell, page header, summary, primary content, supporting content
   - action สำคัญต้องอยู่ตำแหน่งคาดเดาได้

4. Dense but readable
   - ใช้ spacing แบบ operational tool: กระชับ แต่ไม่อัดแน่นจนอ่านยาก
   - summary cards และ tables ต้องช่วย scan ไม่ใช่เพิ่ม visual noise

5. Data already exists first
   - ห้ามออกแบบโดยอ้าง field, relation หรือ endpoint ใหม่ที่ยังไม่มี
   - ถ้าต้องการข้อมูลใหม่ ให้แยกเป็น backend/data task ต่างหาก

6. Small refactor units
   - UI foundation ต้องนำไป implement ทีละก้อน เช่น shell ก่อน, header ก่อน, summary cards ก่อน
   - ห้าม refactor หลาย page และหลาย pattern พร้อมกันโดยไม่มีเหตุผลชัดเจน

## Explicit Non-Goals

- ไม่เพิ่ม field, endpoint, schema, migration หรือ API behavior ใหม่
- ไม่ทำ auth, authorization, session หรือ permission UI จริงในเอกสารนี้
- ไม่ทำ signed URL, S3 storage, photo delete หรือ production photo flow
- ไม่ออกแบบ invoice, signature, payment หรือ checklist persistence เป็นส่วนหนึ่งของก้อนนี้
- ไม่เปลี่ยน production code, CSS, shared component หรือ E2E suite ในก้อนเอกสารนี้
- ไม่กำหนด visual brand system เต็มรูปแบบ เช่น color palette ใหม่, typography scale ใหม่ หรือ icon system ใหม่
- ไม่เปลี่ยนข้อมูลที่ list/detail view เปิดเผยอยู่ตอนนี้

## Shared App Shell / Nav / Page Container

เป้าหมาย:
- ให้ทุกหน้ามี frame เดียวกันเพื่อช่วย orientation
- ลดการซ้ำของ nav และ page container เมื่อเริ่ม refactor

Guideline:
- App shell ควรประกอบด้วย:
  - product name หรือ app name
  - primary navigation: Dashboard, Customers, Jobs
  - secondary navigation หรือ status area เฉพาะเมื่อมีข้อมูลจริงรองรับ
- Page container ควรกำหนด max width, horizontal padding และ vertical rhythm เดียวกัน
- Nav ต้องไม่กลายเป็น card content ของแต่ละ page ในระยะยาว
- ยังไม่ควรเพิ่ม user/account menu จนกว่า auth/session จริงจะพร้อม

## Page Header Hierarchy

ทุก operational page ควรมี page header ที่แยกจาก content หลัก:

1. Title
   - ชื่อหน้าแบบสั้นและตรง เช่น Dashboard, Customers, Jobs

2. Supporting text
   - อธิบาย source หรือ behavior เท่าที่จำเป็น
   - ห้ามบอกเกินจริง เช่น ห้ามบอก production-safe ถ้ายัง dev-only

3. Primary action
   - action หลักของหน้านั้น เช่น create customer หรือ create job
   - ต้องอยู่ในตำแหน่งคาดเดาได้

4. Secondary action
   - link กลับ, view all, หรือ navigation รอง
   - ต้องไม่แย่งน้ำหนักจาก primary action

## Summary Cards

Summary cards ใช้สำหรับตัวเลขหรือสถานะที่ช่วยตัดสินใจเร็ว

Pattern:
- label สั้น
- value เด่น
- optional hint เฉพาะเมื่อจำเป็น
- หลีกเลี่ยง card ซ้อน card

Rules:
- Summary card ต้อง derive จาก response ปัจจุบันที่ page ใช้อยู่จริง
- ห้ามเพิ่ม metric ที่ต้องใช้ field ใหม่โดยยังไม่มี backend support
- สถานะงานควรใช้ vocabulary เดิม: SCHEDULED, EN_ROUTE, IN_PROGRESS, COMPLETED, CANCELLED
- ถ้า metric มี definition เฉพาะ เช่น active = EN_ROUTE + IN_PROGRESS ให้ระบุใน UI หรือ doc implementation task

ใช้ก่อนกับ:
- `/dashboard`
- `/jobs`
- `/customers`
- `/customers/[id]`
- `/technician/jobs/[technicianId]`

## Table / List / Card Patterns

### Tables

ใช้เมื่อผู้ใช้ต้อง scan หลาย record พร้อมกัน เช่น jobs list

Guideline:
- column แรกควรเป็น status หรือ primary identifier ตามหน้าจอนั้น
- primary link ของ row ต้องชัด เช่น service type หรือ customer name
- secondary relation เช่น location, aircon unit, technician ควรอยู่ใน hierarchy รอง
- action controls ต้องอยู่ column ท้าย หรือ area ที่คาดเดาได้

### Lists

ใช้เมื่อ record มีข้อมูลไม่มาก หรือหน้าจอเน้น mobile/readability

Guideline:
- แต่ละ item ต้องมี primary link
- metadata สำคัญควรอยู่ใต้ title
- status ต้อง scan ได้เร็ว

### Cards

ใช้สำหรับ repeated records เฉพาะเมื่อ table ไม่เหมาะ เช่น technician jobs list

Guideline:
- card record ไม่ควรมี decorative nesting
- title/link อยู่บนสุด
- relation fields จัดเป็น compact grid หรือ definition list

## Spacing Density

เป้าหมายคือ UI ที่ทำงานซ้ำได้จริง:

- ใช้ spacing compact สำหรับ lists, tables และ form sections
- ใช้ spacing กว้างขึ้นเฉพาะ page header หรือ section break
- ลด margin ซ้ำระหว่าง card ต่อ card
- หลีกเลี่ยง hero-style spacing ใน operational pages
- mobile layout ต้องไม่ทำให้ row/action หลักหลุดจากสายตา

Implementation note:
- spacing token หรือ utility class ควรเกิดหลังจากเลือก page แรกที่จะ refactor แล้ว
- เอกสารนี้ยังไม่กำหนด token จริง เพื่อไม่ผูก implementation เร็วเกินไป

## CTA Hierarchy

CTA ต้องมีลำดับน้ำหนักชัด:

1. Primary action
   - สร้างหรือบันทึกสิ่งสำคัญของหน้า
   - ควรมีได้ไม่เกิน 1 action หลักต่อ section

2. Secondary action
   - navigation, view detail, back link, view all

3. Inline action
   - action ต่อ row เช่น update status

4. Destructive or unsafe action
   - ยังไม่ควรเพิ่มจนกว่าจะมี validation, confirmation และ authorization ที่เหมาะสม

Rules:
- ห้ามทำ mutation action ให้ดูเหมือน read-only link
- ห้ามทำ read-only navigation ให้เด่นเท่า submit action
- ถ้า action เป็น dev-only หรือ local-only ต้องระบุให้ชัด

## Empty / Error / Degraded State

ทุกหน้าหลักควรมี state เหล่านี้:

1. Empty state
   - บอกว่าข้อมูลยังไม่มี
   - เสนอ next action เฉพาะเมื่อ action นั้นมีอยู่จริง

2. Error state
   - บอกว่าโหลดข้อมูลไม่สำเร็จ
   - ไม่ทำให้หน้าขาวหรือ crash
   - ให้ทางไปหน้าที่อาจยังใช้ได้ถ้ามี

3. Degraded state
   - ใช้เมื่อบางส่วนของข้อมูลหรือ feature ยังไม่ production-safe
   - ตัวอย่างที่มีอยู่: photo flow ยัง dev-only, checklist ยังไม่ persist

Rules:
- ห้ามซ่อน error โดยไม่อธิบาย path ต่อไป
- ห้ามสื่อว่า local-only checklist ถูกบันทึกลงระบบ
- ห้ามสื่อว่า dev-only photo view เป็น production-safe

## Mobile Behavior Guideline

เป้าหมายระดับ guideline ก่อน implementation:

- App shell ต้องไม่กินพื้นที่ vertical มากเกินไป
- Summary cards ควร stack เป็น 1 column บนจอแคบ
- Table ที่กว้างควรมีแผนเปลี่ยนเป็น list/card pattern หรือ horizontal scroll ที่ตั้งใจออกแบบ
- Form controls ต้องมี touch target ชัด
- Primary action ต้องยังหาเจอโดยไม่ต้อง scroll ยาวเกินไป
- Text ใน button/card ต้องไม่ล้น container

## Page Mapping

Phase แรกควรใช้ foundation กับหน้าที่มี operational value สูงและมี coverage แล้ว:

1. `/dashboard`
   - app shell
   - page header
   - summary cards
   - active/unassigned job sections

2. `/jobs`
   - page header
   - summary cards
   - jobs table pattern
   - create/update action hierarchy

3. `/customers`
   - page header
   - summary cards
   - customer list/table pattern
   - create customer action hierarchy

4. `/customers/[id]`
   - detail header
   - relation summaries
   - service location, aircon unit และ job sections

5. `/technician/jobs/[technicianId]`
   - technician job list/card pattern
   - summary cards
   - mobile-first technician scan flow

6. `/technician/jobs/[technicianId]/[jobId]`
   - detail hierarchy
   - status/notes/photo sections
   - dev-only and local-only messaging

Do not start with:
- `/login` until auth/session behavior is real
- invoice/payment/signature pages until those product capabilities exist

## Implementation Sequencing

### Phase 0: Audit and slice

- Identify duplicated layout patterns currently in pages
- Pick one page family for first implementation
- Define acceptance checks before editing code

### Phase 1: App shell and page container

- Introduce shared shell/container pattern in the smallest possible scope
- Start with `/dashboard`
- Verify no behavior change

### Phase 2: Page header pattern

- Apply consistent title, supporting text and action placement
- Start with `/dashboard`, then `/jobs`, then `/customers`

### Phase 3: Summary card pattern

- Extract or standardize summary card markup
- Keep existing metrics only
- Do not add new data fields

### Phase 4: Table/list/card pattern

- Refine `/jobs` table and technician job cards
- Keep links and actions behavior unchanged
- Preserve existing E2E intent

### Phase 5: Empty/error/degraded states

- Normalize wording and fallback actions
- Keep dev-only/local-only statements explicit

### Phase 6: Mobile pass

- Apply responsive behavior page by page
- Prioritize `/jobs` and technician pages
- Verify with screenshots or browser checks before calling done

## Review Rules For Future UI Refactor

- Each implementation PR or commit should touch one pattern family at a time
- Do not combine shell, table refactor, form mutation, and copy rewrite in one change
- Do not add E2E specs unless there is a new source page, target page, or regression risk
- Prefer extending existing E2E assertions when behavior stays in the same flow
- Keep production code behavior unchanged unless the task explicitly asks for behavior change
