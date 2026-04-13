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
| View all customers | yes | yes | yes | assigned only | billing only |
| Create customer | yes | yes | yes | no | no |
| View all jobs | yes | yes | yes | assigned only | no |
| Update job status | yes | yes | yes | assigned only | no |
| Upload before/after photo | yes | yes | no | assigned only | no |
| Create quote | yes | yes | yes | assigned draft only | no |
| Approve quote override | yes | yes | no | no | no |
| Issue invoice | yes | yes | no | no | yes |
| Record payment | yes | yes | no | no | yes |
| Export customer list | yes | admin with approval | no | no | limited |
| Manage branches/users | yes | yes | no | no | no |
| View audit logs | yes | limited | no | no | limited |
