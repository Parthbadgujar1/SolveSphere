# 14 — Deployment and DevOps

## Environments

### Local
Docker Compose:
- frontend
- backend
- PostgreSQL
- Redis
- optional object storage emulator

### Staging
- separate database
- separate storage bucket
- test provider keys
- observability enabled

### Production
- managed PostgreSQL
- private storage
- TLS
- backups
- secrets manager
- monitoring
- alerting

## CI pipeline

1. lint
2. type check
3. unit tests
4. integration tests
5. build
6. security/dependency scan
7. migration validation
8. container image build

## CD

- staging deployment on merge
- production deployment after approval
- rollback strategy
- database migrations backward compatible where feasible

## Environment variables

Example:
```text
DATABASE_URL=
REDIS_URL=
JWT_SECRET=
LLM_API_KEY=
OBJECT_STORAGE_ENDPOINT=
OBJECT_STORAGE_BUCKET=
OBJECT_STORAGE_ACCESS_KEY=
OBJECT_STORAGE_SECRET_KEY=
SMTP_HOST=
SMTP_USER=
SMTP_PASSWORD=
```

Never commit real values.

## Backup

PostgreSQL:
- daily backup minimum
- restore test
- retention policy

Object storage:
- versioning where supported
- lifecycle cleanup
