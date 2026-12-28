# SolveSphere

A resident reports a local problem. A reviewer checks the submission, a university or industry partner proposes a solution, and the project team records milestones and feedback. SolveSphere models that process for **Smart India Hackathon 26043**.

[Demo flow](docs/DEMO_FLOW.md) · [Project workspace](frontend/src/pages/ProjectWorkspacePage.tsx) · [Backend services](backend/app/services/)

## From a report to a project

| Stage | Implementation |
| --- | --- |
| Review | [Embedding service](backend/app/services/embedding_service.py) compares report text to help identify similar submissions. |
| Assignment | [Matching service](backend/app/services/matching_service.py) suggests potential partners for a reviewed challenge. |
| Delivery | [Workspace](frontend/src/pages/ProjectWorkspacePage.tsx) tracks the work. Reviewers and contributors have different permissions. |

## Local demo with SQLite

Use Python 3.12, Node.js and npm. In the first terminal, start from the repository root and enter `backend/`. Copy `../.env.example` to `.env`, keep `DB_ENGINE=sqlite` and use local development values. Review [the configuration](backend/app/core/config.py) before starting.

Inside the backend directory, create a virtual environment. In PowerShell, use `.\.venv\Scripts\Activate.ps1` in place of the activation command.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Start the API with `python -m uvicorn app.main:app --port 8000`. Check [the API docs](http://localhost:8000/docs) and [AI diagnostics](http://localhost:8000/api/v1/health/ai). When the embedding model is unavailable, the deterministic fallback can produce different matches.

In a second terminal from the repository root, start the React client.

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Follow the demo guide with fictional reports and compare the government and university views.

## Tests and deployment

Run `python -m pytest tests/ -v` from `backend/` and `npm run build` from `frontend/`. The [Compose configuration](docker-compose.yml) uses PostgreSQL with pgvector and Redis. Its database and environment settings differ from the SQLite walkthrough.
