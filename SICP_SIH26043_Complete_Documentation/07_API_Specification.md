# 07 — API Specification

Base URL: `/api/v1`

## Authentication

`POST /auth/register`
`POST /auth/login`
`POST /auth/refresh`
`POST /auth/logout`
`POST /auth/otp/request`
`POST /auth/otp/verify`

## Citizen/challenge

`POST /challenges`
`GET /challenges/{challenge_id}`
`PATCH /challenges/{challenge_id}`
`POST /challenges/{challenge_id}/submit`
`GET /challenges/{challenge_id}/timeline`
`POST /challenges/{challenge_id}/feedback`
`GET /me/challenges`

## Media

`POST /media/presign`
`POST /media/complete`
`GET /media/{media_id}/download`

## Government

`GET /gov/verification-queue`
`POST /gov/challenges/{id}/verify`
`POST /gov/challenges/{id}/reject`
`POST /gov/challenges/{id}/request-info`
`POST /gov/challenges/{id}/assign-department`
`POST /gov/challenges/{id}/set-priority`
`POST /gov/challenges/{id}/approve-routing`

## AI

`POST /ai/challenges/{id}/analyze`
`GET /ai/challenges/{id}/analysis`
`GET /ai/challenges/{id}/duplicates`
`GET /ai/challenges/{id}/institution-recommendations`

AI operations should normally be background jobs:
`POST` returns job/event information rather than blocking for a long LLM call.

## University

`GET /universities`
`GET /universities/{id}`
`POST /universities/{id}/interest`
`POST /teams`
`POST /teams/{id}/members`
`POST /proposals`
`GET /projects`

## Industry

`GET /industry/opportunities`
`POST /partnerships`
`GET /partnerships/{id}`
`POST /partnerships/{id}/accept`

## Projects

`POST /projects`
`GET /projects/{id}`
`POST /projects/{id}/milestones`
`PATCH /milestones/{id}`
`POST /milestones/{id}/submit`
`POST /milestones/{id}/approve`
`POST /projects/{id}/validate`
`POST /projects/{id}/deploy`
`POST /projects/{id}/close`

## Analytics

`GET /analytics/overview`
`GET /analytics/domains`
`GET /analytics/districts`
`GET /analytics/institutions`
`GET /analytics/industry`
`GET /analytics/outcomes`

## Notifications

`GET /notifications`
`POST /notifications/{id}/read`

## Real-time

WebSocket:
`/ws/notifications`
`/ws/projects/{project_id}`
`/ws/gov/operations`

Use SSE instead if one-way dashboard updates are sufficient.

## API standards

- pagination: `limit`, `cursor`
- filtering: query parameters
- idempotency key for critical POST requests
- consistent error envelope
- request IDs
- timestamps in UTC
- ISO-8601
- object-level authorization on every resource
