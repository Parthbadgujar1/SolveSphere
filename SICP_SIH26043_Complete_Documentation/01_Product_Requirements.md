# 01 — Product Requirements

## 1. Product vision

SICP converts citizen-observed societal problems into verified, expertise-matched and trackable innovation projects by connecting citizens, government, universities and industry.

## 2. Objectives

1. Make problem submission easy for non-technical users.
2. Give government a transparent verification and routing workflow.
3. Use AI to reduce repetitive manual triage.
4. Match validated problems with institutions capable of solving them.
5. Create structured university-industry collaboration.
6. Track projects from proposal to deployment.
7. Measure social and operational outcomes.

## 3. In-scope capabilities

### Challenge intake
- text, image, video and document evidence
- approximate location / district
- category suggestions
- contact preferences
- multilingual-ready UI
- duplicate-aware confirmation before final submission

### Government workflow
- verification queue
- evidence review
- approve / reject / request information
- department assignment
- priority decision
- SLA tracking
- escalation
- audit history

### AI
- classification
- summary
- keyword/entity extraction
- urgency/impact recommendation
- duplicate similarity
- university/department recommendation
- quality/abuse flag
- explanation and confidence

### University
- institution profile
- departments
- faculty expertise
- facilities/research areas
- challenge discovery
- team creation
- proposal submission
- milestone tracking

### Industry
- company profile
- expertise
- funding/mentoring/prototyping offers
- challenge/project discovery
- partnership proposal
- milestone contribution
- pilot/deployment support

### Lifecycle
- proposal
- review
- approval
- active project
- prototype
- pilot
- validated solution
- deployed / closed
- impact report

### Analytics
- challenge volume
- domain distribution
- district distribution
- verification time
- duplicate rate
- institution participation
- industry participation
- project conversion
- completion
- impact metrics

## 4. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | p95 standard API response < 500 ms excluding AI jobs |
| AI jobs | asynchronous where possible |
| Availability | health endpoints and graceful degradation |
| Security | RBAC, object authorization, secure uploads, audit logging |
| Accessibility | keyboard-friendly, readable, mobile responsive |
| Scalability | indexed DB, pagination, background jobs |
| Observability | structured logs, metrics, traces where practical |
| Maintainability | modular services, typed contracts, migrations |
| Privacy | data minimization, retention controls |
| Reliability | idempotent events and retriable background jobs |

## 5. Explicitly avoid

- AI deciding official status without review.
- Auto-rejecting real citizen issues solely from an LLM.
- Fake university capabilities presented as real production data.
- Unbounded free-text categories.
- Microservices everywhere during the hackathon.
- Storing API keys in the frontend.
