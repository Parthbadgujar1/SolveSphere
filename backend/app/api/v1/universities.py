import uuid
import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import get_current_user, RoleChecker
from app.models.user import User, University, StudentTeam
from app.models.challenge import Challenge
from app.models.project import Proposal, Project, Milestone
from app.models.system import AuditLog
from app.services.matching_service import UniversityMatchingEngine


router = APIRouter(prefix="/universities", tags=["University Portal & Matching"])


class ProposalCreateRequest(BaseModel):
    challenge_id: str
    title: str
    problem_interpretation: str
    proposed_solution: str
    technical_architecture: str
    estimated_timeline_weeks: int = 12
    budget_estimate_inr: float = 250000.0


class ProposalEvaluateRequest(BaseModel):
    decision: str  # ACCEPTED | REJECTED
    reviewer_notes: Optional[str] = None


@router.get("/matches/{challenge_id}", summary="Get University Recommendation Matches")
async def get_university_matches(challenge_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Challenge).where(or_(Challenge.id == challenge_id, Challenge.public_code == challenge_id)))
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Challenge not found")

    matches = await UniversityMatchingEngine.match_challenge(c, db)
    return {
        "challenge_id": c.id,
        "challenge_code": c.public_code,
        "domain": c.domain,
        "matches": matches
    }


@router.post("/proposals", summary="Submit University Team Technical Proposal")
async def create_proposal(
    req: ProposalCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Submits a university technical proposal tied to the authenticated user's organization."""
    univ = None
    if current_user.organization_id:
        univ_res = await db.execute(
            select(University).where(
                or_(University.id == current_user.organization_id, University.organization_id == current_user.organization_id)
            )
        )
        univ = univ_res.scalar_one_or_none()

    if not univ and current_user.primary_role in ["UNIVERSITY", "FACULTY", "STUDENT", "PLATFORM_ADMIN"]:
        # Match demo university for authorized university roles
        univ_res = await db.execute(select(University).where(University.is_demo == True))
        univ = univ_res.scalars().first()

    if not univ:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Your account is not associated with an authorized university organization."
        )

    team_res = await db.execute(select(StudentTeam).where(StudentTeam.university_id == univ.id))
    team = team_res.scalars().first()

    if not team:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No student team found for your university institution."
        )

    ch_res = await db.execute(select(Challenge).where(or_(Challenge.id == req.challenge_id, Challenge.public_code == req.challenge_id)))
    ch = ch_res.scalar_one_or_none()
    target_ch_id = ch.id if ch else req.challenge_id

    prop = Proposal(
        id=str(uuid.uuid4()),
        challenge_id=target_ch_id,
        team_id=team.id,
        university_id=univ.id,
        faculty_mentor_id=team.faculty_mentor_id,
        title=req.title,
        problem_interpretation=req.problem_interpretation,
        proposed_solution=req.proposed_solution,
        technical_architecture=req.technical_architecture,
        estimated_timeline_weeks=req.estimated_timeline_weeks,
        budget_estimate_inr=req.budget_estimate_inr,
        status="SUBMITTED"
    )

    db.add(prop)

    if ch:
        ch.status = "PROPOSAL_SUBMITTED"

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        actor_id=current_user.id,
        actor_role=current_user.primary_role,
        action="PROPOSAL_SUBMITTED",
        entity_type="PROPOSAL",
        entity_id=prop.id,
        reason=f"Proposal submitted for challenge {target_ch_id}"
    ))

    await db.commit()
    await db.refresh(prop)


    return {"message": "Proposal submitted successfully for government evaluation.", "proposal_id": prop.id, "status": prop.status}


DEFAULT_MILESTONE_PLAN = [
    ("Requirement Analysis & Team Formation", 1),
    ("Solution Design & Technical Architecture", 2),
    ("Prototype Development", 3),
    ("Field Trial & Pilot Testing", 4),
    ("Deployment & Impact Measurement", 5),
]


@router.post("/proposals/{proposal_id}/evaluate", summary="Evaluate University Proposal (Creates Project on Acceptance)")
async def evaluate_proposal(
    proposal_id: str,
    req: ProposalEvaluateRequest,
    current_user: User = Depends(RoleChecker(["GOVERNMENT", "GOVERNMENT_REVIEWER", "GOVERNMENT_OFFICER", "PLATFORM_ADMIN"])),
    db: AsyncSession = Depends(get_db)
):
    """Government evaluation of a university proposal. ACCEPTED creates the linked
    innovation Project (with a default milestone plan) tied to the exact proposal."""
    res = await db.execute(select(Proposal).where(Proposal.id == proposal_id))
    prop = res.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Proposal not found")

    decision_upper = req.decision.upper()
    if decision_upper not in ["ACCEPTED", "REJECTED"]:
        raise HTTPException(status_code=400, detail="Invalid decision. Must be ACCEPTED or REJECTED.")

    if prop.status not in ["SUBMITTED", "PENDING"]:
        raise HTTPException(status_code=400, detail=f"Proposal already evaluated (status: {prop.status}).")

    prop.status = "APPROVED" if decision_upper == "ACCEPTED" else "REJECTED"
    if req.reviewer_notes:
        prop.government_reviewer_notes = req.reviewer_notes

    ch_res = await db.execute(select(Challenge).where(Challenge.id == prop.challenge_id))
    ch = ch_res.scalar_one_or_none()

    project_id = None
    if decision_upper == "ACCEPTED":
        project = Project(
            proposal_id=prop.id,
            challenge_id=prop.challenge_id,
            university_id=prop.university_id,
            team_id=prop.team_id,
            title=f"{prop.title} [Innovation Project]",
            stage="ACTIVE",
            progress_percentage=10,
            start_date=datetime.datetime.utcnow(),
            is_demo=False
        )
        db.add(project)
        await db.flush()

        for i, (ms_title, seq) in enumerate(DEFAULT_MILESTONE_PLAN):
            db.add(Milestone(
                id=str(uuid.uuid4()),
                project_id=project.id,
                title=ms_title,
                description=f"Milestone {seq}: {ms_title}",
                sequence_order=seq,
                due_date=datetime.datetime.utcnow() + datetime.timedelta(weeks=(i + 2)),
                status="NOT_STARTED",
                completion_percentage=0
            ))

        project_id = project.id
        if ch:
            ch.status = "ACTIVE"

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        actor_id=current_user.id,
        actor_role=current_user.primary_role,
        action=f"PROPOSAL_{decision_upper}",
        entity_type="PROPOSAL",
        entity_id=prop.id,
        reason=req.reviewer_notes or f"Proposal {decision_upper} by government review"
    ))

    await db.commit()

    return {
        "message": f"Proposal {decision_upper}. {'Project workspace created.' if project_id else ''}".strip(),
        "proposal_id": prop.id,
        "status": prop.status,
        "project_id": project_id
    }

