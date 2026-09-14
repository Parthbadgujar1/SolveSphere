import uuid

import pytest
from httpx import AsyncClient, ASGITransport
from sklearn.metrics import accuracy_score

from app.main import app
from app.services.ai_evaluation import load_dataset
from app.services.ai_service import classify_text, predict_priority
from app.models.user import Organization, University, Department, Faculty, User
from app.core.database import AsyncSessionLocal


@pytest.mark.asyncio
async def test_ai_evaluation_reports_measured_metrics():
    """The /ai/evaluation endpoint must report the ACTUAL accuracy of the live
    classifier on the reviewer-approved labeled dataset — not a hardcoded claim."""
    rows = load_dataset()
    assert len(rows) >= 10

    y_true_dom = [r["expected_domain"].strip() for r in rows]
    y_true_pri = [r["expected_priority"].strip() for r in rows]
    y_pred_dom = [classify_text(r["title"], r["description"])[0] for r in rows]
    y_pred_pri = [predict_priority(r["title"], r["description"]) for r in rows]

    # Independently recomputed truth (whatever it is)
    expected_dom_acc = round(accuracy_score(y_true_dom, y_pred_dom) * 100, 1)
    expected_pri_acc = round(accuracy_score(y_true_pri, y_pred_pri) * 100, 1)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.get("/api/v1/ai/evaluation")
        assert res.status_code == 200
        data = res.json()
        m = data["metrics"]

        assert m["evaluated_samples_count"] == len(rows)
        assert m["classification_accuracy_pct"] == expected_dom_acc
        assert m["priority_accuracy_pct"] == expected_pri_acc
        assert isinstance(m["classification_f1_score"], float)
        assert "confusion_matrix" in m
        assert "fallback_rate" in m
        assert data["dataset"]["reviewer_approved_samples"] == len(rows)


@pytest.mark.asyncio
async def test_university_matching_ranks_by_database_factors():
    """Matching must rank based on stored DB signals (department, faculty,
    facilities, district, capacity, verification) — not fabricated values."""
    strong_univ_id = str(uuid.uuid4())
    weak_univ_id = str(uuid.uuid4())

    async with AsyncSessionLocal() as db:
        org_strong = Organization(
            id=str(uuid.uuid4()), name="StrongTest Org", org_type="UNIVERSITY",
            district="Pune", state="Maharashtra", is_verified=True
        )
        org_weak = Organization(
            id=str(uuid.uuid4()), name="WeakTest Org", org_type="UNIVERSITY",
            district="Nagpur", state="Maharashtra", is_verified=False
        )
        db.add_all([org_strong, org_weak])

        univ_strong = University(
            id=strong_univ_id, organization_id=org_strong.id,
            name="Strong Capable Institute", code="UNI-STRONG-TEST",
            location_district="Pune", facilities_json=["IoT Sensor Lab", "Environmental Testing"],
            capacity_projects=10, is_demo=False
        )
        univ_weak = University(
            id=weak_univ_id, organization_id=org_weak.id,
            name="Weak Unrelated Institute", code="UNI-WEAK-TEST",
            location_district="Lucknow", facilities_json=["Fine Arts Studio"],
            capacity_projects=10, is_demo=False
        )
        db.add_all([univ_strong, univ_weak])

        dept_strong = Department(
            id=str(uuid.uuid4()), university_id=strong_univ_id,
            name="Dept of Environmental Engineering", domain_focus="Environment"
        )
        db.add(dept_strong)
        await db.flush()

        # A real faculty member (valid user FK) with overlapping research areas
        prof = User(
            id=str(uuid.uuid4()),
            email="prof-strong@univtest.edu",
            hashed_password="x",
            full_name="Prof Strong",
            primary_role="FACULTY",
            is_active=True,
        )
        db.add(prof)
        db.add(Faculty(
            id=str(uuid.uuid4()),
            user_id=prof.id,
            department_id=dept_strong.id,
            designation="Professor",
            research_areas=["waterlogging mitigation", "urban drainage", "IoT sensing"],
            is_available=True,
        ))
        await db.commit()

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        res = await ac.get("/api/v1/universities/matches/SS-1042")
        assert res.status_code == 200
        data = res.json()
        assert data["domain"] == "Environment"

        matches = {m["code"]: m for m in data["matches"]}
        strong_code = "UNI-STRONG-TEST"
        weak_code = "UNI-WEAK-TEST"
        assert strong_code in matches
        assert weak_code in matches

        strong, weak = matches[strong_code], matches[weak_code]
        # DB-backed factor derivation rather than hardcoded "94% match"
        assert strong["factors"]["Domain Match"] == "95%"
        assert weak["factors"]["Domain Match"] == "40%"
        assert strong["factors"]["Verification"] == "Verified"
        assert weak["factors"]["Verification"] == "Unverified"
        assert strong["score_pct"] > weak["score_pct"]

        rank = [m["code"] for m in data["matches"]]
        assert rank.index(strong_code) < rank.index(weak_code)