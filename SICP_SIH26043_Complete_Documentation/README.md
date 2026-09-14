# SICP — Societal Innovation Collaboration Portal
## SIH 2026 — Problem Statement SIH26043
### Implementation-Grade Product & Technical Documentation

**Target:** 90–95+ quality prototype with a realistic path to production.

**Problem statement:** “A digital platform to crowdsource societal challenges and facilitate collaborative problem solving through universities and industry partnerships.”

This documentation package defines the product, users, workflows, technical architecture, AI design, APIs, database, real-time monitoring, security, testing, deployment, analytics, evaluation and SIH traceability.

### Source basis
The SIH26043 description calls for citizen/community/government challenge submission with multimedia and location; AI categorization, prioritization, deduplication and routing; university team formation and solution proposals; industry/startup/MSME/CSR collaboration; project lifecycle management; dashboards/analytics; and notifications/communication.

Primary reference used for this package:
https://sih2026.vuce.in/ps/SIH26043

### Product principle
Do not build seven disconnected mini-products. Build one integrated platform with modular boundaries and one shared source of truth.

Core lifecycle:

Citizen / Community
→ Submission
→ AI Structuring
→ Government Verification
→ AI Deduplication + Priority Recommendation
→ University/Department Matching
→ University Proposal / Team
→ Industry Collaboration
→ Project Milestones
→ Validation / Deployment
→ Citizen Feedback
→ Impact Analytics

### Quality target
The 90–95+ target is not a promise of judging score. It is an engineering target based on:
- complete end-to-end workflow
- evidence-backed AI
- human-in-the-loop decisions
- realistic role separation
- real-time operational visibility
- measurable outcomes
- security and auditability
- deployable architecture
- polished UX

## Document map

| File | Purpose |
|---|---|
| 01_Product_Requirements.md | Product requirements and scope |
| 02_User_Roles_and_RBAC.md | Primary/secondary users, permissions |
| 03_End_to_End_Workflows.md | Operational workflows |
| 04_Module_Architecture.md | Three-module development architecture |
| 05_System_Architecture.md | Full technical architecture |
| 06_AI_Design.md | AI services, prompts, embeddings, evaluation |
| 07_API_Specification.md | REST/WebSocket API design |
| 08_Database_Design.md | PostgreSQL/pgvector model |
| 09_Realtime_Monitoring.md | Live status, events, dashboards |
| 10_Security_Privacy.md | Security, privacy, audit controls |
| 11_Notifications_Communication.md | Email/SMS/push/in-app |
| 12_Analytics_KPIs.md | Government and platform analytics |
| 13_Testing_QA.md | Test strategy and acceptance criteria |
| 14_Deployment_DevOps.md | Local, staging, production |
| 15_Implementation_Roadmap.md | Build plan and milestones |
| 16_SIH_Traceability_Matrix.md | SIH requirement → implementation proof |
| 17_Judging_Scorecard.md | 90–95+ readiness scorecard |
| 18_Demo_Script.md | 5–7 minute judge demonstration |
| 19_Data_and_Seed_Plan.md | Seed data and evaluation dataset |
| 20_AI_Prompts.md | Production-oriented prompt templates |
| 21_OpenAPI_Outline.yaml | API contract starter |
| 22_ER_Diagram.mmd | Mermaid ER diagram |
| 23_Architecture_Diagram.mmd | Mermaid architecture diagram |
| 24_Risk_Register.md | Product/technical risks and mitigations |
| 25_Backlog.md | Prioritized implementation backlog |

## Recommended implementation stack

Frontend:
- Next.js / React + TypeScript
- Tailwind CSS
- accessible responsive UI
- PWA-ready citizen experience

Backend:
- FastAPI + Python
- PostgreSQL
- pgvector
- Redis
- background workers

AI:
- hosted LLM API for structured extraction/classification
- local Sentence Transformers embeddings for semantic search/deduplication
- deterministic rules for safety and hard constraints
- human approval for official decisions

Infrastructure:
- Docker
- object storage for media
- reverse proxy
- monitoring/logging
- CI/CD

## Architecture philosophy

Start as a **modular monolith**. Keep modules isolated in code and API contracts, but deploy one backend for the hackathon. This minimizes operational complexity while preserving an upgrade path to services later.

Three development modules:
1. Challenge & Citizen Module
2. AI Intelligence Module
3. Collaboration & Project Lifecycle Module

All modules integrate into one product before final demo.
