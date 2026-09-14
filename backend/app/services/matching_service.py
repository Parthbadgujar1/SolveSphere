from typing import List, Dict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.user import University, Department, Faculty, Organization
from app.models.challenge import Challenge
from app.models.project import Project
from app.models.ai import RecommendationRecord

# Facility keywords relevant per domain — drives the "Facilities" match factor.
DOMAIN_FACILITY_KEYWORDS = {
    "Environment": ["hydrology", "iot", "gis", "environmental testing", "water"],
    "Urban Infrastructure": ["iot", "gis", "sensor", "materials", "civil"],
    "Healthcare": ["biomedical", "clinical", "medical", "lab"],
    "Education": ["smart classroom", "e-learning", "stem"],
    "Energy": ["solar", "renewable", "power systems", "electronics lab"],
    "Agriculture": ["agri-tech", "soil testing", "crop", "precision agriculture"],
    "Sanitation": ["waste management", "water treatment"],
    "Accessibility": ["assistive tech", "accessible design"],
}

WEIGHTS = {
    "domain": 0.25,
    "department": 0.15,
    "faculty": 0.15,
    "facilities": 0.15,
    "location": 0.15,
    "capacity": 0.10,
    "verification": 0.05,
}


class UniversityMatchingEngine:
    """Ranking engine whose 7 factors are computed entirely from stored database
    records (departments, faculty expertise, facilities, capacity, verification)
    rather than hardcoded demonstration values."""

    @staticmethod
    async def match_challenge(challenge: Challenge, db: AsyncSession) -> List[Dict]:
        stmt = select(University)
        res = await db.execute(stmt)
        universities = res.scalars().all()

        challenge_text = f"{challenge.title} {challenge.description}".lower()
        scored: List[Dict] = []

        for univ in universities:
            # ---- 1. Domain Match: university has a department focused on the challenge domain.
            dept_res = await db.execute(select(Department).where(Department.university_id == univ.id))
            depts = dept_res.scalars().all()
            matching_depts = [d for d in depts if (d.domain_focus or "").lower() == (challenge.domain or "").lower()]
            domain_factor = 0.95 if matching_depts else 0.40

            # ---- 2. Department Expertise: presence and breadth of a relevant department.
            dept_factor = round(min(0.95, 0.55 + 0.40 * len(matching_depts)), 2) if matching_depts else 0.45

            # ---- 3. Faculty Expertise: research-area overlap with the challenge description.
            faculty_factor = 0.50
            if matching_depts:
                dept_ids = [d.id for d in matching_depts]
                fac_res = await db.execute(
                    select(Faculty).where(Faculty.department_id.in_(dept_ids))
                )
                facs = fac_res.scalars().all()
                if facs:
                    overlap = 0
                    for f in facs:
                        areas = " ".join(f.research_areas or []).lower()
                        if any(kw in areas for kw in challenge_text.split()) or any(
                            a in areas for a in (challenge_text.split()[:4])
                        ):
                            overlap += 1
                    faculty_factor = round(0.50 + 0.45 * (overlap / len(facs)), 2)

            # ---- 4. Facilities: facilities_json matches the domain's capability list.
            facilities = [f.lower() for f in (univ.facilities_json or [])]
            domain_kws = DOMAIN_FACILITY_KEYWORDS.get(challenge.domain or "", [])
            matched_facilities = [f for f in facilities if any(kw in f for kw in domain_kws)]
            facilities_factor = 0.90 if matched_facilities else 0.45

            # ---- 5. Location Proximity.
            loc_factor = 1.0 if (univ.location_district or "").lower() == (challenge.district or "").lower() else 0.6

            # ---- 6. Capacity: active projects already assigned to the university.
            active_cnt = await db.execute(
                select(func.count(Project.id)).where(
                    Project.university_id == univ.id,
                    Project.stage.in_(["ACTIVE", "PROTOTYPE", "PILOT"]),
                )
            )
            active_projects = active_cnt.scalar() or 0
            capacity = univ.capacity_projects or 0
            if capacity > 0:
                capacity_factor = round(max(min(1.0 - (active_projects / capacity), 1.0), 0.0), 2)
            else:
                capacity_factor = 0.0

            # ---- 7. Verification: parent organization verified.
            org_res = await db.execute(select(Organization).where(Organization.id == univ.organization_id))
            org = org_res.scalar_one_or_none()
            verification_factor = 1.0 if (org and org.is_verified) else 0.5

            overall_score = round(
                (domain_factor * WEIGHTS["domain"]) +
                (dept_factor * WEIGHTS["department"]) +
                (faculty_factor * WEIGHTS["faculty"]) +
                (facilities_factor * WEIGHTS["facilities"]) +
                (loc_factor * WEIGHTS["location"]) +
                (capacity_factor * WEIGHTS["capacity"]) +
                (verification_factor * WEIGHTS["verification"]),
                2,
            )
            overall_pct = int(overall_score * 100)

            scored.append({
                "university_id": univ.id,
                "name": univ.name,
                "code": univ.code,
                "score_pct": overall_pct,
                "overall_score": overall_score,
                "district": univ.location_district,
                "factors": {
                    "Domain Match": f"{int(domain_factor * 100)}%",
                    "Department Expertise": f"{int(dept_factor * 100)}%",
                    "Faculty Expertise": f"{int(faculty_factor * 100)}%",
                    "Facilities": f"{int(facilities_factor * 100)}%",
                    "Location Proximity": f"{int(loc_factor * 100)}%",
                    "Capacity": "Available" if capacity_factor >= 0.5 else "Limited",
                    "Verification": "Verified" if verification_factor == 1.0 else "Unverified",
                },
            })

        scored.sort(key=lambda x: x["overall_score"], reverse=True)
        top_matches = scored[:5]

        # Persist a recommendation record per match for traceability / audit.
        for m in top_matches:
            db.add(RecommendationRecord(
                challenge_id=challenge.id,
                university_id=m["university_id"],
                overall_match_score=m["overall_score"],
                factor_breakdown_json={k: v for k, v in m["factors"].items()},
            ))
        await db.flush()

        return top_matches