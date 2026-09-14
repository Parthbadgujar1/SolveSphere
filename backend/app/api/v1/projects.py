import uuid
import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from pydantic import BaseModel

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User, University, IndustryOrganization, Organization
from app.models.project import Project, Milestone, ImpactMetric, Partnership
from app.models.challenge import Challenge
from app.models.system import AuditLog

router = APIRouter(prefix="/projects", tags=["Project Workspace & Milestones"])

GOV_ROLES = {"GOVERNMENT", "GOVERNMENT_REVIEWER", "GOVERNMENT_OFFICER"}


class MilestoneUpdateRequest(BaseModel):
    status: str  # NOT_STARTED, IN_PROGRESS, COMPLETED, OVERDUE, APPROVED
    completion_percentage: int
    evidence_url: Optional[str] = None


class ImpactSubmissionRequest(BaseModel):
    people_reached: int
    incident_reduction_percentage: float
    time_saved_hours_per_month: float
    cost_saved_inr: float
    environmental_score: Optional[str] = None
    measurement_source: str = "MEASURED"  # MEASURED | ESTIMATED | DEMO
    measurement_date: Optional[str] = None  # ISO date
    methodology_note: Optional[str] = None
    responsible_organization: Optional[str] = None


async def _resolve_university_id(db: AsyncSession, user: User) -> Optional[str]:
    if not user.organization_id:
        return None
    res = await db.execute(
        select(University).where(or_(University.id == user.organization_id,
                                     University.organization_id == user.organization_id))
    )
    univ = res.scalar_one_or_none()
    return univ.id if univ else None


async def _resolve_industry_id(db: AsyncSession, user: User) -> Optional[str]:
    if not user.organization_id:
        return None
    res = await db.execute(
        select(IndustryOrganization).where(or_(IndustryOrganization.id == user.organization_id,
                                               IndustryOrganization.organization_id == user.organization_id))
    )
    ind = res.scalar_one_or_none()
    return ind.id if ind else None


async def _gov_district(db: AsyncSession, user: User) -> Optional[str]:
    if user.primary_role in GOV_ROLES and user.organization_id:
        res = await db.execute(select(Organization).where(Organization.id == user.organization_id))
        org = res.scalar_one_or_none()
        return org.district if org else None
    return None


def _project_payload(p) -> dict:
    return {
        "id": p.id,
        "title": p.title,
        "stage": p.stage,
        "progress_percentage": p.progress_percentage,
        "is_delayed": p.is_delayed,
        "start_date": p.start_date,
        "deployed_at": p.deployed_at,
        "is_demo": p.is_demo
    }


def _challenge_public_payload(c: Optional[Challenge]) -> dict:
    if not c:
        return None
    return {
        "public_code": c.public_code,
        "title": c.title,
        "domain": c.domain,
        "sub_domain": c.sub_domain,
        "district": c.district,
        "locality": c.locality,
        "status": c.status
    }


def _milestone_payload(m) -> dict:
    return {
        "id": m.id,
        "title": m.title,
        "sequence_order": m.sequence_order,
        "status": m.status,
        "completion_percentage": m.completion_percentage,
        "due_date": m.due_date,
        "completed_at": m.completed_at
    }


def _partnership_payload(part) -> dict:
    return {
        "id": part.id,
        "funding_amount_inr": part.funding_amount_inr,
        "contribution_types": part.contribution_types,
        "status": part.status,
        "description": part.description,
        "is_demo": part.is_demo
    }


def _impact_payload(im: Optional[ImpactMetric]) -> Optional[dict]:
    if not im:
        return None
    return {
        "people_reached": im.people_reached,
        "incident_reduction_percentage": im.incident_reduction_percentage,
        "time_saved_hours_per_month": im.time_saved_hours_per_month,
        "cost_saved_inr": im.cost_saved_inr,
        "environmental_score": im.environmental_score,
        "measurement_source": im.measurement_source,
        "measurement_date": im.measurement_date,
        "verification_status": im.verification_status,
        "methodology_note": im.methodology_note,
        "responsible_organization": im.responsible_organization,
        "is_demo": im.is_demo
    }


@router.get("", summary="Public Project Summary Catalog")
async def list_projects(db: AsyncSession = Depends(get_db)):
    """Public summary catalog — exposes only non-sensitive project overview fields."""
    stmt = select(Project).order_by(Project.updated_at.desc())
    res = await db.execute(stmt)
    projects = res.scalars().all()

    return [{
        "id": p.id,
        "title": p.title,
        "stage": p.stage,
        "progress_percentage": p.progress_percentage,
        "is_delayed": p.is_delayed,
        "deployed_at": p.deployed_at,
        "is_demo": p.is_demo
    } for p in projects]


@router.get("/{project_id}", summary="Get Project Workspace (Role-Scoped)")
async def get_project_workspace(
    project_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Project workspace details with role-based access control:
    - PLATFORM_ADMIN / assigned government: full workspace
    - Owning university / approved industry partner: full workspace
    - Citizen: public projection only (no partnership/funding internals)
    - All others: 403 Forbidden
    """
    p_res = await db.execute(select(Project).where(Project.id == project_id))
    p = p_res.scalar_one_or_none()
    if not p:
        # Allow workspace lookup via challenge id or public challenge code.
        ch_res = await db.execute(select(Challenge).where(
            or_(Challenge.id == project_id, Challenge.public_code == project_id)
        ))
        ch = ch_res.scalar_one_or_none()
        if ch:
            p_res = await db.execute(select(Project).where(Project.challenge_id == ch.id))
            p = p_res.scalar_one_or_none()
    if not p:
        raise HTTPException(status_code=404, detail="Project not found")

    ch_res = await db.execute(select(Challenge).where(Challenge.id == p.challenge_id))
    challenge = ch_res.scalar_one_or_none()

    role = current_user.primary_role
    is_admin = role == "PLATFORM_ADMIN"
    is_gov = role in GOV_ROLES
    is_owner_university = role in {"UNIVERSITY", "FACULTY", "STUDENT"} and (
        await _resolve_university_id(db, current_user)) == p.university_id
    is_approved_industry = False
    if role == "INDUSTRY":
        ind_id = await _resolve_industry_id(db, current_user)
        if ind_id:
            part_check = await db.execute(
                select(Partnership).where(
                    Partnership.project_id == p.id,
                    Partnership.industry_id == ind_id,
                    Partnership.status == "ACCEPTED",
                )
            )
            is_approved_industry = part_check.scalar_one_or_none() is not None

    full_access = (
        is_admin
        or (is_gov and ((await _gov_district(db, current_user)) is None or
                        (challenge is not None and challenge.district == await _gov_district(db, current_user))))
        or is_owner_university
        or is_approved_industry
    )

    m_res = await db.execute(
        select(Milestone).where(Milestone.project_id == p.id).order_by(Milestone.sequence_order)
    )
    milestones = m_res.scalars().all()

    if not full_access:
        if role == "CITIZEN":
            # Public projection — no partnership/funding internals.
            return {
                "project": _project_payload(p),
                "challenge": _challenge_public_payload(challenge),
                "milestones": [_milestone_payload(m) for m in milestones],
                "impact": None,
                "partnerships": [],
                "access": "public"
            }
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Your account is not authorized to view this project workspace."
        )

    part_res = await db.execute(select(Partnership).where(Partnership.project_id == p.id))
    partnerships = part_res.scalars().all()

    imp_res = await db.execute(select(ImpactMetric).where(ImpactMetric.project_id == p.id))
    impact = imp_res.scalar_one_or_none()

    return {
        "project": _project_payload(p),
        "challenge": _challenge_public_payload(challenge),
        "milestones": [_milestone_payload(m) for m in milestones],
        "partnerships": [_partnership_payload(part) for part in partnerships],
        "impact": _impact_payload(impact),
        "access": "full"
    }


@router.put("/{project_id}/milestones/{milestone_id}", summary="Update Milestone Progress")
async def update_milestone(
    project_id: str,
    milestone_id: str,
    req: MilestoneUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Updates milestone status, evidence URL, and calculates project progress percentage."""
    p_res = await db.execute(select(Project).where(Project.id == project_id))
    proj = p_res.scalar_one_or_none()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    m_res = await db.execute(select(Milestone).where(Milestone.id == milestone_id, Milestone.project_id == project_id))
    m = m_res.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=404, detail="Milestone not found for specified project")

    # Security: Verify user object ownership / authorized role
    allowed_roles = {"GOVERNMENT", "GOVERNMENT_REVIEWER", "GOVERNMENT_OFFICER", "PLATFORM_ADMIN", "UNIVERSITY", "FACULTY", "STUDENT"}
    if current_user.primary_role not in allowed_roles:
        raise HTTPException(
            status_code=403,
            detail="Access denied: You are not authorized to modify milestones for this project."
        )

    # University/Student scope verification if non-admin
    if current_user.primary_role in ["UNIVERSITY", "STUDENT", "FACULTY"] and proj.university_id:
        if current_user.organization_id and (await _resolve_university_id(db, current_user)) != proj.university_id:
            raise HTTPException(
                status_code=403,
                detail="Access denied: You cannot modify milestones for projects belonging to another university."
            )

    m.status = req.status
    m.completion_percentage = req.completion_percentage
    if req.evidence_url:
        m.evidence_url = req.evidence_url
    if req.status in ["COMPLETED", "APPROVED"]:
        m.completed_at = datetime.datetime.utcnow()

    # Recalculate project overall percentage
    all_m = await db.execute(select(Milestone).where(Milestone.project_id == project_id))
    ms = all_m.scalars().all()
    if ms:
        total_pct = sum(item.completion_percentage for item in ms)
        avg_pct = int(total_pct / len(ms))
        proj.progress_percentage = avg_pct
        if avg_pct == 100:
            proj.stage = "DEPLOYED"
            proj.deployed_at = datetime.datetime.utcnow()

    db.add(AuditLog(
        id=str(uuid.uuid4()),
        actor_id=current_user.id,
        actor_role=current_user.primary_role,
        action="MILESTONE_UPDATED",
        entity_type="MILESTONE",
        entity_id=m.id,
        reason=f"Milestone '{m.title}' updated to status {m.status} ({m.completion_percentage}%)"
    ))

    await db.commit()
    return {"message": "Milestone updated successfully.", "milestone_status": m.status, "completion_percentage": m.completion_percentage}


@router.post("/{project_id}/impact", summary="Submit Measured Impact Outcomes")
async def submit_impact(
    project_id: str,
    req: ImpactSubmissionRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Records measured impact outcomes with explicit provenance
    (measurement_source, measurement_date, verification_status)."""
    p_res = await db.execute(select(Project).where(Project.id == project_id))
    proj = p_res.scalar_one_or_none()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    role = current_user.primary_role
    is_owner_university = role in {"UNIVERSITY", "FACULTY", "STUDENT"} and (
        await _resolve_university_id(db, current_user)) == proj.university_id
    if not (role in GOV_ROLES or role == "PLATFORM_ADMIN" or is_owner_university):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Only government, platform admin, or the owning university can record impact."
        )

    measurement_date = None
    if req.measurement_date:
        try:
            measurement_date = datetime.datetime.fromisoformat(req.measurement_date)
        except ValueError:
            measurement_date = datetime.datetime.utcnow()

    existing = await db.execute(select(ImpactMetric).where(ImpactMetric.project_id == proj.id))
    impact = existing.scalar_one_or_none()
    if not impact:
        impact = ImpactMetric(id=str(uuid.uuid4()), project_id=proj.id)

    impact.people_reached = req.people_reached
    impact.incident_reduction_percentage = req.incident_reduction_percentage
    impact.time_saved_hours_per_month = req.time_saved_hours_per_month
    impact.cost_saved_inr = req.cost_saved_inr
    impact.environmental_score = req.environmental_score
    impact.measurement_source = req.measurement_source
    impact.measurement_date = measurement_date
    impact.responsible_organization = req.responsible_organization
    impact.methodology_note = req.methodology_note
    impact.verification_status = "UNVERIFIED"
    impact.is_demo = False

    db.add(impact)
    db.add(AuditLog(
        id=str(uuid.uuid4()),
        actor_id=current_user.id,
        actor_role=current_user.primary_role,
        action="IMPACT_SUBMITTED",
        entity_type="IMPACT_METRIC",
        entity_id=impact.id,
        reason=f"Impact recorded for project {proj.id} (source: {req.measurement_source})"
    ))

    await db.commit()
    return {
        "message": "Impact outcomes recorded.",
        "impact": _impact_payload(impact)
    }