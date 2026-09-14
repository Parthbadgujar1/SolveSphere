import uuid

import pytest
from httpx import AsyncClient, ASGITransport

from app.main import app
from app.core.security import create_access_token
from app.core.database import AsyncSessionLocal
from app.models.user import User, Organization, University


async def _create_challenge_project(ac: AsyncClient) -> dict:
    """Bootstraps challenge -> verify -> proposal -> accepted project via the public APIs."""
    sub = await ac.post("/api/v1/challenges", json={
        "title": "Broken Drainage Covers on Main Road",
        "description": "Waterlogging and road accidents because drain covers are broken near the bus stop.",
        "district": "Pune",
        "locality": "Market Road",
        "affected_population": 1200,
        "severity_level": "HIGH",
        "is_anonymous": True
    })
    ch_id = sub.json()["id"]

    gov = await ac.post("/api/v1/auth/demo-login?role=GOVERNMENT")
    gov_h = {"Authorization": f"Bearer {gov.json()['access_token']}"}
    await ac.post(f"/api/v1/challenges/{ch_id}/verify", headers=gov_h,
                  json={"decision": "VERIFIED", "official_priority": "HIGH"})

    univ_login = await ac.post("/api/v1/auth/demo-login?role=UNIVERSITY")
    univ_h = {"Authorization": f"Bearer {univ_login.json()['access_token']}"}
    prop = await ac.post("/api/v1/universities/proposals", headers=univ_h, json={
        "challenge_id": ch_id,
        "title": "Smart Drain Cover Monitoring",
        "problem_interpretation": "Drain cover failures cause accidents and waterlogging.",
        "proposed_solution": "IoT weight-sensing drain covers with alerting.",
        "technical_architecture": "ESP32 + LoRaWAN",
        "estimated_timeline_weeks": 10,
        "budget_estimate_inr": 120000.0
    })
    proposed = prop.json()
    eval_res = await ac.post(f"/api/v1/universities/proposals/{proposed['proposal_id']}/evaluate",
                             headers=gov_h, json={"decision": "ACCEPTED"})
    return {
        "project_id": eval_res.json()["project_id"],
        "gov_h": gov_h,
        "univ_h": univ_h,
    }


@pytest.mark.asyncio
async def test_project_workspace_rbac_roundtrip():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        ctx = await _create_challenge_project(ac)
        pid = ctx["project_id"]

        # ANONYMOUS -> 401
        assert (await ac.get(f"/api/v1/projects/{pid}")).status_code == 401

        # GOVERNMENT -> full access
        gov_ws = await ac.get(f"/api/v1/projects/{pid}", headers=ctx["gov_h"])
        assert gov_ws.status_code == 200
        assert gov_ws.json()["access"] == "full"

        # CITIZEN -> public projection, no internals
        cit_login = await ac.post("/api/v1/auth/demo-login?role=CITIZEN")
        cit_h = {"Authorization": f"Bearer {cit_login.json()['access_token']}"}
        cit_ws = await ac.get(f"/api/v1/projects/{pid}", headers=cit_h)
        assert cit_ws.status_code == 200
        assert cit_ws.json()["access"] == "public"
        assert cit_ws.json()["partnerships"] == []

        # INDUSTRY without partnership -> 403
        ind_login = await ac.post("/api/v1/auth/demo-login?role=INDUSTRY")
        ind_h = {"Authorization": f"Bearer {ind_login.json()['access_token']}"}
        assert (await ac.get(f"/api/v1/projects/{pid}", headers=ind_h)).status_code == 403

        # UNRELATED UNIVERSITY (different org) -> 403 on workspace & milestone updates
        other_univ_id = str(uuid.uuid4())
        async with AsyncSessionLocal() as db:
            org = Organization(id=str(uuid.uuid4()), name="Other Univ Org", org_type="UNIVERSITY",
                               district="Mumbai", state="Maharashtra", is_verified=True)
            other = University(id=other_univ_id, organization_id=org.id, name="Other University",
                               code="UNI-OTHER-RBAC", location_district="Mumbai",
                               facilities_json=[], capacity_projects=5, is_demo=False)
            u = User(id=str(uuid.uuid4()), email="other-univ@test.edu", hashed_password="x",
                     full_name="Other Univ", primary_role="UNIVERSITY", organization_id=other_univ_id,
                     is_active=True)
            db.add_all([org, other, u])
            await db.commit()
            other_token = create_access_token({"sub": u.id})
        other_h = {"Authorization": f"Bearer {other_token}"}

        assert (await ac.get(f"/api/v1/projects/{pid}", headers=other_h)).status_code == 403

        ws = await ac.get(f"/api/v1/projects/{pid}", headers=ctx["univ_h"])
        ms_id = ws.json()["milestones"][1]["id"]
        ms_update = {"status": "IN_PROGRESS", "completion_percentage": 25}
        assert (await ac.put(f"/api/v1/projects/{pid}/milestones/{ms_id}",
                             headers=other_h, json=ms_update)).status_code == 403
        assert (await ac.put(f"/api/v1/projects/{pid}/milestones/{ms_id}",
                             headers=cit_h, json=ms_update)).status_code == 403

        # Owning university CAN update; government can too
        ok_own = await ac.put(f"/api/v1/projects/{pid}/milestones/{ms_id}",
                              headers=ctx["univ_h"], json=ms_update)
        assert ok_own.status_code == 200

        # Impact submission restricted to gov / owning university
        impact_body = {"people_reached": 30, "incident_reduction_percentage": 5.0,
                       "time_saved_hours_per_month": 2.0, "cost_saved_inr": 5000.0}
        assert (await ac.post(f"/api/v1/projects/{pid}/impact", headers=cit_h,
                              json=impact_body)).status_code == 403
        assert (await ac.post(f"/api/v1/projects/{pid}/impact", headers=other_h,
                              json=impact_body)).status_code == 403
        assert (await ac.post(f"/api/v1/projects/{pid}/impact", headers=ctx["gov_h"],
                              json=impact_body)).status_code == 200