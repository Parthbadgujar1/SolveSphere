# 24 — Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| LLM outage | medium | async queue + fallback rules |
| Wrong classification | medium | confidence + human review |
| False duplicate | high | similarity is advisory; no auto-merge |
| Fake university capability | high | institution verification workflow |
| Data leakage | high | RBAC + private storage |
| File malware | high | scanning + allow-list |
| API quota | medium | caching, rate limits, local embeddings |
| Over-complex architecture | high | modular monolith |
| Fake demo metrics | high | label simulated data |
| Low citizen adoption | medium | simple UX, mobile-first |
| Slow project progress | medium | SLA/milestone reminders |
| Notification failure | medium | retries + in-app fallback |
| Data quality | high | validation + review queue |

## Critical risk

**The platform looks like a generic portal if AI matching is weak.**

Mitigation:
- make expertise matching the strongest technical feature;
- include explainable match factors;
- evaluate top-k ranking with human labels;
- show duplicate detection live.
