# 08 — Database Design

## Core tables

### users
- id
- role
- email/phone
- password_hash / identity_provider
- status
- created_at
- last_login

### organizations
- id
- type
- name
- verification_status
- district
- metadata

### challenges
- id
- public_code
- submitted_by
- title
- description
- language
- district
- latitude/longitude (optional / privacy-aware)
- domain
- priority
- status
- created_at
- verified_at
- closed_at

### challenge_media
- id
- challenge_id
- object_key
- mime_type
- size
- sha256
- scan_status
- created_at

### challenge_status_history
- id
- challenge_id
- from_status
- to_status
- actor_id
- reason
- created_at

### ai_analyses
- id
- challenge_id
- model_id
- prompt_version
- result_json
- confidence
- latency_ms
- cost_estimate
- created_at

### embeddings
- id
- entity_type
- entity_id
- vector
- model_id
- created_at

### similarity_results
- id
- challenge_id
- candidate_challenge_id
- score
- decision
- reviewed_by

### universities
- organization_id
- verified_at

### departments
- id
- university_id
- name

### expertise
- id
- department_id
- label
- embedding_id

### faculty
- id
- department_id
- name
- expertise_text
- verified

### facilities
- id
- university_id
- name
- capability_text

### projects
- id
- challenge_id
- university_id
- title
- status
- start_date
- target_date

### teams
- id
- project_id
- faculty_id

### team_members
- team_id
- user_id
- role

### proposals
- id
- challenge_id
- team_id
- content
- status
- submitted_at

### partnerships
- id
- project_id
- industry_org_id
- type
- contribution_description
- funding_amount (optional)
- status

### milestones
- id
- project_id
- title
- due_date
- status
- completion_percent
- evidence

### impact_metrics
- id
- project_id
- metric_name
- baseline
- target
- actual
- unit

### notifications
- id
- user_id
- type
- title
- message
- channel
- read_at

### audit_logs
- id
- actor_id
- action
- entity_type
- entity_id
- old_value_hash / safe_diff
- new_value_hash / safe_diff
- request_id
- created_at

## PostgreSQL design rules

- use UUIDs internally
- public challenge code separate from internal ID
- foreign keys
- status enums/check constraints
- indexes on status, district, created_at
- vector index for embeddings
- full-text search for challenge discovery where useful

## Privacy rules

Do not expose:
- phone/email
- private coordinates
- internal government notes
- private partner documents

through public challenge endpoints.
