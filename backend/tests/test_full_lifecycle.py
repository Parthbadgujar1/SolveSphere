import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.mark.asyncio
async def test_full_11step_challenge_lifecycle():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # STEP 1: Citizen Submission (with approx coordinates only)
        APPROX_LAT, APPROX_LON = 18.5211, 73.8567
        sub_resp = await ac.post(
            "/api/v1/challenges",
            json={
                "title": "Safe School Crossing Signal for Traffic Corridor",
                "description": "Pedestrian crossing light not working near public library causing accidents for school children.",
                "district": "Pune",
                "locality": "Library Square",
                "approx_latitude": APPROX_LAT,
                "approx_longitude": APPROX_LON,
                "affected_population": 1800,
                "severity_level": "HIGH",
                "is_anonymous": False
            }
        )
        assert sub_resp.status_code == 200
        ch = sub_resp.json()
        ch_id = ch["id"]
        assert "duplicates_found" in ch

        # STEP 1b: Coordinate privacy — precise must remain unset for anonymous & gov detail views.
        anon_detail = await ac.get(f"/api/v1/challenges/{ch_id}")
        assert anon_detail.status_code == 200
        assert anon_detail.json()["approx_latitude"] == APPROX_LAT
        assert anon_detail.json()["precise_latitude"] is None

        gov_res = await ac.post("/api/v1/auth/demo-login?role=GOVERNMENT")
        gov_token = gov_res.json()["access_token"]
        gov_headers = {"Authorization": f"Bearer {gov_token}"}

        gov_detail = await ac.get(f"/api/v1/challenges/{ch_id}", headers=gov_headers)
        assert gov_detail.json()["precise_latitude"] is None
        assert gov_detail.json()["approx_latitude"] == APPROX_LAT

        # STEP 2 & 3: Government Verification
        ver_res = await ac.post(
            f"/api/v1/challenges/{ch_id}/verify",
            headers=gov_headers,
            json={
                "decision": "VERIFIED",
                "official_priority": "HIGH",
                "priority_reason": "Verified pedestrian hazard area."
            }
        )
        assert ver_res.status_code == 200

        # STEP 4: University Proposal
        univ_res = await ac.post("/api/v1/auth/demo-login?role=UNIVERSITY")
        univ_token = univ_res.json()["access_token"]
        univ_headers = {"Authorization": f"Bearer {univ_token}"}

        prop_res = await ac.post(
            "/api/v1/universities/proposals",
            headers=univ_headers,
            json={
                "challenge_id": ch_id,
                "title": "Smart Solar Pedestrian Crossing Signal",
                "problem_interpretation": "Pedestrian safety hazard near school.",
                "proposed_solution": "Deploy solar-powered motion-sensing pedestrian crossing signal.",
                "technical_architecture": "PIR sensors + Solar battery array.",
                "estimated_timeline_weeks": 8,
                "budget_estimate_inr": 180000.0
            }
        )
        assert prop_res.status_code == 200
        proposal_id = prop_res.json()["proposal_id"]

        # STEP 5: Government Evaluates Proposal -> MUST create a real Project with milestone plan
        eval_res = await ac.post(
            f"/api/v1/universities/proposals/{proposal_id}/evaluate",
            headers=gov_headers,
            json={
                "decision": "ACCEPTED",
                "reviewer_notes": "Approved for smart crossing pilot."
            }
        )
        assert eval_res.status_code == 200
        eval_data = eval_res.json()
        assert eval_data["proposal_id"] == proposal_id
        assert eval_data["status"] == "APPROVED"
        project_id = eval_data["project_id"]
        assert project_id is not None

        # STEP 6: Workspace access control
        # Anonymous -> 401
        anon_ws = await ac.get(f"/api/v1/projects/{project_id}")
        assert anon_ws.status_code == 401

        # Citizen -> 200 public projection (no partnerships / no impact)
        cit_res = await ac.post("/api/v1/auth/demo-login?role=CITIZEN")
        cit_token = cit_res.json()["access_token"]
        cit_ws = await ac.get(f"/api/v1/projects/{project_id}", headers={"Authorization": f"Bearer {cit_token}"})
        assert cit_ws.status_code == 200
        assert cit_ws.json()["access"] == "public"
        assert cit_ws.json()["partnerships"] == []
        assert cit_ws.json()["impact"] is None

        # Industry WITHOUT an accepted partnership -> 403
        ind_res = await ac.post("/api/v1/auth/demo-login?role=INDUSTRY")
        ind_token = ind_res.json()["access_token"]
        ind_headers = {"Authorization": f"Bearer {ind_token}"}
        ind_ws = await ac.get(f"/api/v1/projects/{project_id}", headers=ind_headers)
        assert ind_ws.status_code == 403

        # University (owner) -> 200 full workspace with the created milestone plan
        univ_ws = await ac.get(f"/api/v1/projects/{project_id}", headers=univ_headers)
        assert univ_ws.status_code == 200
        univ_ws_data = univ_ws.json()
        assert univ_ws_data["access"] == "full"
        assert univ_ws_data["impact"] is None
        milestones = univ_ws_data["milestones"]
        assert len(milestones) == 5
        assert [m["sequence_order"] for m in milestones] == [1, 2, 3, 4, 5]

        # STEP 7: University updates a REAL milestone — progress must recompute
        ms_id = milestones[0]["id"]
        ms_update = await ac.put(
            f"/api/v1/projects/{project_id}/milestones/{ms_id}",
            headers=univ_headers,
            json={"status": "COMPLETED", "completion_percentage": 100}
        )
        assert ms_update.status_code == 200
        assert ms_update.json()["milestone_status"] == "COMPLETED"

        updated_ws = await ac.get(f"/api/v1/projects/{project_id}", headers=univ_headers)
        assert updated_ws.json()["project"]["progress_percentage"] == 20

        # STEP 8: Industry offers partnership on THIS project; university accepts
        part_res = await ac.post(
            "/api/v1/industry/partnerships",
            headers=ind_headers,
            json={
                "project_id": project_id,
                "contribution_types": ["MENTORSHIP", "FUNDING"],
                "funding_amount_inr": 100000.0,
                "description": "Provided solar LED hardware and field testing."
            }
        )
        assert part_res.status_code == 200
        partnership_id = part_res.json()["partnership_id"]
        assert part_res.json()["status"] == "PENDING"

        part_eval = await ac.post(
            f"/api/v1/industry/partnerships/{partnership_id}/evaluate",
            headers=univ_headers,
            json={"decision": "ACCEPTED", "reason": "Approved CSR contribution."}
        )
        assert part_eval.status_code == 200
        assert part_eval.json()["status"] == "ACCEPTED"

        # Industry now gets full workspace access (approved partner)
        approved_ind_ws = await ac.get(f"/api/v1/projects/{project_id}", headers=ind_headers)
        assert approved_ind_ws.status_code == 200
        assert approved_ind_ws.json()["access"] == "full"

        # STEP 9: Government records MEASURED impact (provenance tagged, never fabricated)
        imp_res = await ac.post(
            f"/api/v1/projects/{project_id}/impact",
            headers=gov_headers,
            json={
                "people_reached": 950,
                "incident_reduction_percentage": 43.5,
                "time_saved_hours_per_month": 40.0,
                "cost_saved_inr": 220000.0,
                "measurement_source": "MEASURED",
                "measurement_date": "2026-08-15",
                "methodology_note": "Field survey of crossing usage over 30 days",
                "responsible_organization": "Pune Municipal Corporation"
            }
        )
        assert imp_res.status_code == 200
        imp_payload = imp_res.json()["impact"]
        assert imp_payload["measurement_source"] == "MEASURED"
        assert imp_payload["is_demo"] is False
        assert imp_payload["verification_status"] == "UNVERIFIED"

        # Untrusted citizen cannot record impact
        cit_imp = await ac.post(
            f"/api/v1/projects/{project_id}/impact",
            headers={"Authorization": f"Bearer {cit_token}"},
            json={
                "people_reached": 1,
                "incident_reduction_percentage": 1.0,
                "time_saved_hours_per_month": 1.0,
                "cost_saved_inr": 1.0,
            }
        )
        assert cit_imp.status_code == 403

        # STEP 10: Analytics reflects LIVE impact records, not fabricated defaults
        an_res = await ac.get("/api/v1/analytics/overview")
        assert an_res.status_code == 200
        impact_summary = an_res.json()["impact_summary"]
        assert "LIVE DATABASE" in impact_summary["status"].upper()
        assert impact_summary["people_reached_total"] >= 950

        # STEP 11: Citizen Outcome Feedback
        fb_res = await ac.post(
            f"/api/v1/challenges/{ch_id}/feedback",
            headers={"Authorization": f"Bearer {cit_token}"},
            json={"rating": 5, "is_resolved": "YES", "comment": "Pedestrian signal installed! Great job."}
        )
        assert fb_res.status_code == 200