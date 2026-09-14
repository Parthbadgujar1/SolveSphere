# Live Demo Flow

All seed records are marked **Synthetic demo data**. Demonstrate with explicitly seeded accounts supplied outside the frontend bundle via the seed command output or deployment environment.

1. A citizen signs in and submits the monsoon flooding report.
2. The API embeds it, stores `vector(384)`, proposes a domain and transparent priority factors, then performs pgvector duplicate lookup.
3. An authorized government reviewer opens the queue, reviews the evidence and recommendations, and verifies it.
4. University capability matching ranks organizations from persisted expertise and location records; a university submits a proposal.
5. An industry member creates a scoped collaboration offer; government accepts the selected proposal/partnership and creates a project.
6. Authorized project members create milestones and move the project lifecycle through deployment.
7. A citizen records feedback; impact records and analytics update from database rows.
8. The admin audit view shows the chain of authenticated actions.

Before a live demo, run migrations, seed the synthetic dataset, start PostgreSQL with pgvector, confirm `/health/ready` and `/health/ai`, and use the displayed seeded credentials.
