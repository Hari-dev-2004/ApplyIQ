"""Job search and role generation endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.job import UserJobRole, ScrapedJob
from app.models.profile import UserProfile
from app.schemas.job import (
    JobRoleResponse, ScrapedJobResponse, JobSearchRequest,
    GenerateRolesResponse, JobListResponse
)
from app.services.job_service import job_service

router = APIRouter()


def get_user_id(current_user: dict) -> int:
    """Extract user_id as integer."""
    return int(current_user["user_id"])


@router.post("/generate-roles", response_model=GenerateRolesResponse)
async def generate_job_roles(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Analyze user profile and generate suitable job roles."""
    user_id = get_user_id(current_user)
    
    # Get user profile
    result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == user_id)
    )
    profile = result.scalar_one_or_none()
    
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Please complete your profile first"
        )
    
    # Convert profile to dict
    profile_data = {
        "first_name": profile.first_name,
        "last_name": profile.last_name,
        "summary": profile.summary,
        "skills": profile.skills or [],
        "work_experience": profile.work_experience or [],
        "education": profile.education or [],
        "certifications": profile.certifications or [],
        "projects": profile.projects or []
    }
    
    try:
        # Generate roles using AI
        roles = job_service.analyze_profile_for_roles(profile_data)
        
        # Clear existing roles
        await db.execute(
            delete(UserJobRole).where(UserJobRole.user_id == user_id)
        )
        
        # Save new roles
        saved_roles = []
        for role_data in roles:
            role = UserJobRole(
                user_id=user_id,
                role_title=role_data.get("role_title", ""),
                match_score=role_data.get("match_score"),
                reasoning=role_data.get("reasoning"),
                keywords=role_data.get("keywords", [])
            )
            db.add(role)
            saved_roles.append(role)
        
        await db.commit()
        
        # Refresh to get IDs
        for role in saved_roles:
            await db.refresh(role)
        
        return GenerateRolesResponse(
            roles=[JobRoleResponse.model_validate(r) for r in saved_roles],
            message=f"Generated {len(saved_roles)} job roles based on your profile"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )


@router.get("/roles", response_model=List[JobRoleResponse])
async def get_job_roles(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's generated job roles."""
    user_id = get_user_id(current_user)
    result = await db.execute(
        select(UserJobRole)
        .where(UserJobRole.user_id == user_id)
        .where(UserJobRole.is_active == True)
        .order_by(UserJobRole.match_score.desc())
    )
    roles = result.scalars().all()
    return [JobRoleResponse.model_validate(r) for r in roles]


@router.post("/search", response_model=JobListResponse)
async def search_jobs(
    search_params: JobSearchRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Search for jobs based on user's roles."""
    user_id = get_user_id(current_user)
    
    # Get user's job roles
    result = await db.execute(
        select(UserJobRole)
        .where(UserJobRole.user_id == user_id)
        .where(UserJobRole.is_active == True)
        .order_by(UserJobRole.match_score.desc())
        .limit(3)
    )
    roles = result.scalars().all()
    
    if not roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please generate job roles first"
        )
    
    # Clear old scraped jobs
    await db.execute(
        delete(ScrapedJob).where(ScrapedJob.user_id == user_id)
    )
    
    all_jobs = []
    
    for role in roles:
        keywords = role.keywords or [role.role_title]
        
        # Scrape jobs for this role
        jobs = await job_service.scrape_linkedin_jobs(
            keywords=keywords,
            location=search_params.location,
            limit=5
        )
        
        # Save jobs to DB
        for job_data in jobs:
            job = ScrapedJob(
                user_id=user_id,
                title=job_data.get("title", ""),
                company=job_data.get("company", ""),
                location=job_data.get("location"),
                description=job_data.get("description"),
                job_url=job_data.get("job_url", ""),
                source=job_data.get("source", "linkedin"),
                external_id=job_data.get("external_id"),
                posted_date=job_data.get("posted_date"),
                salary_range=job_data.get("salary_range"),
                job_type=job_data.get("job_type"),
                experience_level=job_data.get("experience_level"),
                matched_role=role.role_title,
                match_score=role.match_score
            )
            db.add(job)
            all_jobs.append(job)
    
    await db.commit()
    
    # Refresh all jobs
    for job in all_jobs:
        await db.refresh(job)
    
    return JobListResponse(
        jobs=[ScrapedJobResponse.model_validate(j) for j in all_jobs],
        total=len(all_jobs),
        message=f"Found {len(all_jobs)} jobs matching your profile"
    )


@router.get("/listings", response_model=JobListResponse)
async def get_job_listings(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get saved job listings for user."""
    user_id = get_user_id(current_user)
    result = await db.execute(
        select(ScrapedJob)
        .where(ScrapedJob.user_id == user_id)
        .order_by(ScrapedJob.match_score.desc().nullslast())
        .order_by(ScrapedJob.created_at.desc())
    )
    jobs = result.scalars().all()
    
    return JobListResponse(
        jobs=[ScrapedJobResponse.model_validate(j) for j in jobs],
        total=len(jobs),
        message=f"{len(jobs)} jobs available"
    )


@router.put("/listings/{job_id}/save")
async def toggle_save_job(
    job_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Toggle save status for a job."""
    user_id = get_user_id(current_user)
    result = await db.execute(
        select(ScrapedJob).where(
            ScrapedJob.id == job_id,
            ScrapedJob.user_id == user_id
        )
    )
    job = result.scalar_one_or_none()
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_saved = not job.is_saved
    await db.commit()
    
    return {"saved": job.is_saved}


@router.put("/listings/{job_id}/applied")
async def mark_job_applied(
    job_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Mark a job as applied."""
    user_id = get_user_id(current_user)
    result = await db.execute(
        select(ScrapedJob).where(
            ScrapedJob.id == job_id,
            ScrapedJob.user_id == user_id
        )
    )
    job = result.scalar_one_or_none()
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    job.is_applied = True
    await db.commit()
    
    return {"applied": True}
