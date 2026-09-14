# 09 — Real-Time Working and Monitoring

## Real-time events

Use an event layer through Redis pub/sub or a queue.

Key event examples:
- challenge submitted
- AI analysis completed
- verification completed
- new institution match
- proposal submitted
- milestone overdue
- partnership accepted
- project status changed
- citizen feedback received

## User-facing updates

### Citizen
- submission received
- verification result
- request for more information
- project accepted
- solution deployed
- feedback request

### Government
- queue counts
- overdue verification
- urgent challenges
- stalled projects
- new partnerships

### University
- new matched challenge
- proposal decision
- team activity
- milestone reminder

### Industry
- new partnership request
- proposal updates
- milestone evidence

## Technical pattern

```text
Domain action
  ↓
DB transaction
  ↓
Outbox/event record
  ↓
Worker / Redis
  ↓
Notification + analytics + live update
```

Use the transactional outbox pattern when reliability becomes important.

## Dashboard refresh strategy

- critical operational counters: push/SSE/WebSocket
- charts: refresh every 30–60 seconds
- static metadata: cached
- historical analytics: pre-aggregated where needed

## Operational monitoring

Track:
- API error rate
- request latency
- background job depth
- failed AI jobs
- notification delivery rate
- DB connections
- storage failures
- queue age
- active users
- verification SLA breaches

## Health endpoints

`GET /health/live`
`GET /health/ready`
`GET /metrics`

## Graceful degradation

If AI provider is unavailable:
- accept submission
- use deterministic category fallback
- queue AI retry
- show AI status as pending
- do not break the citizen workflow
