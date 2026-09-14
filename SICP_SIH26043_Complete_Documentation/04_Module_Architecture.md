# 04 — Three-Module Development Architecture

## Module 1 — Challenge & Citizen

Responsibilities:
- auth for citizens
- challenge CRUD
- media upload orchestration
- location
- status timeline
- public challenge catalog
- citizen feedback

Owns:
- challenges
- challenge_media
- challenge_status_history
- citizen_feedback

## Module 2 — AI Intelligence

Responsibilities:
- structured extraction
- classification
- summarization
- duplicate detection
- quality flags
- institution matching
- AI evaluation metrics

Owns:
- ai_analyses
- embeddings
- similarity_results
- recommendation_records
- model_registry
- evaluation_runs

## Module 3 — Collaboration & Project Lifecycle

Responsibilities:
- institutions
- capabilities
- teams
- proposals
- partnerships
- milestones
- deliverables
- approvals
- project impact

Owns:
- institutions
- departments
- expertise
- teams
- projects
- proposals
- partnerships
- milestones
- impact_metrics

## Integration contract

All modules share:
- `challenge_id`
- `user_id`
- organization IDs
- event IDs
- common status enums
- common audit schema

## Integration events

- `challenge.submitted`
- `challenge.ai_analyzed`
- `challenge.verified`
- `challenge.routed`
- `proposal.submitted`
- `proposal.approved`
- `partnership.requested`
- `partnership.accepted`
- `project.milestone_due`
- `project.milestone_completed`
- `project.validated`
- `project.deployed`
- `feedback.created`

## Development rule

Build each module independently, but never let modules invent separate challenge identifiers or user models.
