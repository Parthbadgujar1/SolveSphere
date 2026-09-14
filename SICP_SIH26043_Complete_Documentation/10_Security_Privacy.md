# 10 — Security and Privacy

## Security baseline

### Authentication
- strong password policy for institutional accounts
- OTP throttling
- MFA for privileged users
- session expiration
- refresh-token rotation/revocation

### Authorization
- RBAC
- object-level authorization
- scoped government access
- server-side permission checks on every write

### API security
- TLS everywhere in deployment
- rate limiting
- input validation
- request size limits
- secure headers
- CSRF strategy for cookie-based browser auth
- dependency scanning

### File security
- allow-list MIME types/extensions
- maximum size
- antivirus/malware scanning where practical
- random object keys
- private buckets by default
- signed download URLs
- no executable uploads
- image reprocessing to strip metadata where appropriate

### Database
- parameterized queries/ORM
- least-privilege DB account
- encrypted backups
- migration control
- no credentials in source control

### AI security
- API keys only on backend
- prompt-injection-aware handling
- do not treat uploaded content as trusted instructions
- delimit evidence text
- minimize PII
- store prompt version
- human review of consequential recommendations

## Privacy

Classify data:
- public
- internal
- confidential
- sensitive

Retention:
- submission records retained according to policy
- media retention configurable
- AI traces minimized
- audit logs retained longer than routine application logs

## Threat model

Threats:
- fake submissions
- account takeover
- IDOR
- malicious file upload
- prompt injection
- data scraping
- API abuse
- insider misuse
- notification abuse

Mitigations:
- verification
- RBAC/object authorization
- file scanning
- rate limits
- audit logs
- content isolation
- pagination
- monitoring and alerting

## Mandatory audit events

- login/security events
- role changes
- challenge approval/rejection
- official priority change
- routing approval
- proposal approval
- deployment/closure
- data export
