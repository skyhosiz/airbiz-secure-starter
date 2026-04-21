# Permissions Matrix

## Roles
- owner
- admin
- dispatcher
- technician
- accountant

## Matrix
| Action | owner | admin | dispatcher | technician | accountant |
|---|---:|---:|---:|---:|---:|
| ดูลูกค้าทั้งหมด | yes | yes | yes | assigned only | billing only |
| สร้างลูกค้า | yes | yes | yes | no | no |
| ดูงานทั้งหมด | yes | yes | yes | assigned only | no |
| อัปเดตสถานะงาน | yes | yes | yes | assigned only | no |
| Upload รูป before/after | yes | yes | no | assigned only | no |
| สร้าง quote | yes | yes | yes | assigned draft only | no |
| อนุมัติ quote override | yes | yes | no | no | no |
| ออก invoice | yes | yes | no | no | yes |
| บันทึก payment | yes | yes | no | no | yes |
| Export customer list | yes | admin with approval | no | no | limited |
| จัดการ branches/users | yes | yes | no | no | no |
| ดู audit logs | yes | limited | no | no | limited |
