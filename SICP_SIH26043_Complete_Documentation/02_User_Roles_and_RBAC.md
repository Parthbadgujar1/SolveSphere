# 02 — User Roles and RBAC

## Primary users

1. Citizens / general public
2. Government departments / authorities
3. Higher Education Institutions / universities
4. Industry / startups / MSMEs / CSR organizations

## Secondary users

1. Students
2. Faculty / researchers
3. University coordinators / administrators
4. Government reviewers / departmental officers
5. Platform administrators

## Role definitions

| Role | Core responsibility |
|---|---|
| Citizen | Submit, track and provide feedback |
| Govt Reviewer | Verify evidence and recommend/confirm routing |
| Govt Department Officer | Own official challenges and milestones |
| Govt Admin | Manage governance and analytics |
| University Admin | Maintain institution capabilities |
| Faculty Mentor | Mentor and supervise teams |
| Student | Build solution and submit milestones |
| Industry Partner | Mentor/fund/prototype/deploy |
| Platform Admin | Technical/operational administration |

## Permission principles

- Least privilege
- Deny by default
- Object-level ownership checks
- Separation of government verification from platform administration
- Student access limited to assigned projects
- Industry access limited to accepted partnerships

## Key authorization rules

1. Citizen can only edit their own draft submissions.
2. Verified challenges cannot be silently changed; modifications create an audit event.
3. Government officers can act only on assigned districts/departments.
4. University users see private project material only when members/authorized collaborators.
5. Industry users see only challenges/projects exposed to partnership or explicitly shared.
6. Platform admins cannot override domain approvals without an auditable reason.
7. Every consequential action records actor, timestamp, previous state, new state and optional reason.

## Suggested authentication

- Email/phone + OTP for citizens
- password + MFA for institutional users
- optional SSO/OAuth later
- JWT access token + rotating refresh token
- secure, HttpOnly cookies for browser sessions where practical

## UI strategy

Citizen:
- one clear “Report a Problem” entry
- 3–4 step wizard
- save draft
- status timeline

Institutional:
- dashboard + queue + details + actions

Admin:
- operational dashboards + search + audit + configuration
