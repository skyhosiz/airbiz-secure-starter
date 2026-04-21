# Rules Traceability Matrix

เอกสารนี้ map กฎ 15 ข้อของโปรเจกต์เข้ากับการออกแบบและวิธีตรวจรับ เพื่อให้ไม่ลืมระหว่างทำงาน

| Rule | ความหมายเชิงระบบ | วิธีบังคับใช้ | วิธีตรวจรับ |
|---|---|---|---|
| 1. ถูกต้องมากที่สุด | แยก fact/assumption/test | requirement review, UAT, source notes | review doc + UAT evidence |
| 2. เครื่องมือเร็ว ดี คุ้ม ทันสมัย | stack ต้อง balance speed/cost/stability | approved stack list | architecture review |
| 3. ต้องจำสิ่งที่คุยกัน | requirements เป็น constitution | docs 05-09 เป็น baseline | ทุก proposal อ้าง rule set |
| 4. security first | authz, MFA, private storage, backup | security baseline + checklist | security review |
| 5. ใช้ง่าย | mobile-first, clear UI, short flows | UX rules + user testing | task completion test |
| 6. แก้ตรงจุด | logs, traces, runbooks | monitoring & BCP | incident drill |
| 7. อธิบายให้เข้าใจ | design notes, decision records | engineering docs | walkthrough review |
| 8. พังแล้วยังใช้ได้/มีประกาศ | degraded mode + status communication | BCP + banner/notice | simulation |
| 9. กันภัย cyber ล่วงหน้า | alerts on suspicious signals | security signal monitoring | alert test |
| 10. ทำให้ปัญหาแก้ได้ | actionable alerts + root cause path | runbook + structured logs | incident retrospective |
| 11. รองรับทุกอุปกรณ์หลัก | responsive/PWA-first | multi-device checklist | device testing |
| 12. ได้เงินจริง | KPI-linked roadmap | prioritization rules | KPI review |
| 13. รองรับคนใช้เยอะ ไม่แลค | scale-aware design | index/cache/queue/load path | perf review |
| 14. ปรับตามลูกค้าจริง | feedback loop + analytics | biweekly review | change log + usage data |
| 15. ถ้าพลาดหรือไม่คุ้ม ให้ตัดทิ้ง | stop-ship / de-scope discipline | release checklist | release gate |

---

## Approved stack baseline
- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Queue/Cache: Redis
- Storage: S3-compatible private bucket
- Monitoring: Sentry, Uptime Kuma
- Edge protection: Cloudflare
- Analytics: PostHog
- Secrets: Bitwarden or 1Password

## Known issue ที่ต้องแก้ก่อน production
ปัจจุบัน starter repo ใช้ dependency version แบบ `latest` ในหลาย package.json ซึ่ง **ไม่ควรใช้ต่อเมื่อจะเข้าสู่ production** เพราะทำให้ build ไม่ deterministic และเสี่ยงทั้ง compatibility และ security drift

### Required correction
- เปลี่ยนเป็น version ที่ pin ชัดเจน
- commit lockfile
- เพิ่ม CI dependency scan
- ทำ upgrade cadence รายเดือน/รายไตรมาส
