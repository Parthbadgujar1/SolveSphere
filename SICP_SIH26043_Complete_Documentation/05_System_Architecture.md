# 05 — System Architecture

## Logical architecture

```text
Web / PWA
  ├── Citizen UI
  ├── Government Console
  ├── University Console
  └── Industry Console
          |
          v
     FastAPI API
          |
   ---------------------
   |        |          |
Challenge  AI      Collaboration
Module    Module      Module
   |        |          |
   --------Shared DB---
          |
 PostgreSQL + pgvector
          |
     Redis / Workers
          |
  -------------------------
  |           |           |
LLM API   Embedding Model  Storage
          |
 Observability Layer
```

## Recommended stack

### Frontend
- Next.js or React
- TypeScript
- Tailwind CSS
- component library
- charting library

### Backend
- Python 3.12+
- FastAPI
- Pydantic
- SQLAlchemy
- Alembic

### Data
- PostgreSQL
- pgvector
- Redis

### Media
- S3-compatible object storage
- pre-signed upload URLs

### AI
- hosted LLM API for structured analysis
- local embedding model
- deterministic rules

### Async
- Redis queue / Celery / RQ / Arq

### Monitoring
- structured application logs
- Prometheus-compatible metrics
- Grafana optional
- Sentry-compatible exception tracking optional

### Deployment
- Docker Compose locally
- managed PostgreSQL
- object storage
- containerized backend/frontend

## Why modular monolith first

It gives:
- simpler deployment
- easier debugging
- shared transactions
- less DevOps overhead
- clear upgrade path

Split into microservices only after scale or organizational requirements justify it.
