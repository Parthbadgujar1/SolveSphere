# 13 — Testing and QA

## Test layers

1. Unit tests
2. API integration tests
3. Database tests
4. authorization tests
5. file-upload tests
6. AI contract tests
7. workflow/state-transition tests
8. end-to-end browser tests
9. load tests
10. security tests

## Critical acceptance tests

### Citizen
- can submit valid challenge
- invalid file blocked
- oversized file blocked
- can track status
- cannot access another citizen’s private challenge

### Government
- can verify
- cannot modify out-of-scope district
- priority change audited
- routing approval audited

### University
- only verified institutions can receive institutional workflow access
- proposal cannot bypass required review

### Industry
- partnership requires appropriate project/challenge access
- financial information is private

### AI
- malformed model response does not crash API
- provider timeout retries
- no AI output can directly change official state
- model version is recorded

## Workflow invariants

- rejected challenge cannot progress to active project
- proposal cannot be approved without required team fields
- milestone cannot be approved by unauthorized user
- deployed project requires validation evidence
- closed project is immutable except through controlled change request

## Security tests

- IDOR
- privilege escalation
- rate-limit bypass
- malicious file upload
- SQL injection
- stored XSS
- CSRF
- insecure direct object references
- token replay

## Performance targets

- normal API p95 < 500 ms
- search p95 < 800 ms
- queued AI response displayed quickly with async status
- citizen submission should not wait for full AI completion
