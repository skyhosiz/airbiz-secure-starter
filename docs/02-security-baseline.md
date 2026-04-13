# Security Baseline

## Non-negotiables
- MFA required for owner/admin
- Least privilege by default
- Private object storage with signed URLs
- Secrets never committed to git
- Encrypted transport everywhere (HTTPS in real deployment)
- Audit log for admin and financial actions
- Backups tested, not just configured
- Input validation on every boundary
- Dependency scanning in CI
- Incident response playbook exists before launch

## Security controls by layer
### Identity
- Managed auth or hardened custom auth
- Session cookies: HttpOnly + Secure + SameSite
- Password hashing with Argon2id or bcrypt with strong policy
- Refresh token rotation
- Forced password reset for bootstrap account

### Authorization
- Role-based access control
- Resource ownership checks (job belongs to branch, technician, tenant)
- Deny-by-default route policy

### Data
- Data minimization
- Mask PII in UI where full value is unnecessary
- EXIF stripping for uploaded images
- Retention policy for old photos and logs

### API
- Validation pipe / DTO schema validation
- Rate limiting
- CSRF protection where cookie-based mutation endpoints exist
- Webhook signature verification for LINE

### Infra
- Separate dev/staging/prod
- Daily DB backup + restore drill
- WAF/CDN in front of production
- Centralized error monitoring

## Initial threat list
- Broken access control between technicians and branches
- Stolen session/token
- Malicious file upload
- Webhook spoofing
- Leaked secrets in repo or logs
- PII overexposure in exports
- Ransomware / accidental deletion without restore path
