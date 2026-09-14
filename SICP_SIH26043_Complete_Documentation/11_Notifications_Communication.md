# 11 — Notifications and Communication

## Channels

1. In-app
2. Email
3. SMS
4. Push notification
5. Optional WhatsApp/SMS provider later, subject to approved provider and policy

## Notification priorities

Critical:
- security events
- official escalation
- project blocked

High:
- proposal decision
- milestone overdue
- partnership action

Normal:
- submission received
- status update
- recommendation available

## Templates

Citizen:
“Your challenge CH-XXXX has been verified. You can track progress from your dashboard.”

University:
“A verified challenge matching your department expertise is available for review.”

Industry:
“A project is requesting mentorship/prototyping support.”

Government:
“12 challenges require verification and 3 have exceeded their SLA.”

## Notification architecture

```text
Domain Event
  ↓
Notification Service
  ↓
Preference check
  ↓
Template renderer
  ↓
Channel adapter
  ├── In-app
  ├── Email
  ├── SMS
  └── Push
```

Notifications must be idempotent and retryable.
