# 03 — End-to-End Workflows

## A. Citizen submission

1. Citizen opens portal.
2. Chooses “Report a Challenge”.
3. Enters description.
4. Adds photo/video/document evidence.
5. Adds district/location.
6. Client-side validation runs.
7. AI generates a temporary category/summary.
8. System searches similar published/submitted issues.
9. User sees “possible similar challenges”.
10. Citizen confirms and submits.
11. Challenge status = `SUBMITTED`.
12. Notification and event created.

## B. AI triage

1. Background job receives `challenge.submitted`.
2. Text normalization.
3. Language detection.
4. PII minimization for AI request.
5. LLM returns strict structured JSON.
6. Embedding created.
7. Vector similarity search finds candidates.
8. Rule engine combines similarity, geography and issue attributes.
9. AI result saved with model/version/confidence.
10. Status = `AI_ANALYZED`.
11. Government queue updated.

## C. Government verification

1. Reviewer opens queue.
2. Sees citizen evidence, AI suggestion, duplicates and quality flags.
3. Reviewer verifies:
   - genuine
   - duplicate
   - insufficient information
   - invalid/spam
4. Reviewer may correct AI category/priority.
5. System records correction.
6. Approved challenge becomes `VERIFIED`.
7. Department assignment occurs.
8. SLA clock starts.

## D. University matching

1. Verified challenge gets embedding.
2. Capability profiles are embedded.
3. Top institutions are ranked.
4. Hard constraints filter mismatches.
5. Government/authorized officer sees recommendations.
6. Challenge is published to selected institutions.
7. Institution expresses interest.

## E. Team & proposal

1. University coordinator creates team.
2. Faculty mentor assigned.
3. Students join.
4. Team submits proposal:
   - problem interpretation
   - solution
   - technical plan
   - timeline
   - expected impact
5. Government reviews.
6. Approved proposal creates project.

## F. Industry collaboration

1. Industry searches eligible challenges/projects.
2. Company opens partnership offer.
3. Offer type:
   - mentoring
   - funding
   - prototyping
   - infrastructure
   - pilot
4. University accepts/negotiates.
5. Government approves formal collaboration if required.
6. Collaboration recorded against project.

## G. Project lifecycle

`PROPOSED → APPROVED → ACTIVE → PROTOTYPE → PILOT → VALIDATION → DEPLOYED → CLOSED`

Each stage has:
- owner
- due date
- deliverables
- evidence
- comments
- approval
- audit event

## H. Citizen feedback

After deployment:
1. Citizen receives outcome notification.
2. Citizen sees before/after summary.
3. Gives rating.
4. Adds comment.
5. Impact record updated.

## I. Exceptional path

If an API fails:
- continue using deterministic fields;
- mark AI status `DEGRADED`;
- retry in background;
- never block citizen submission.
