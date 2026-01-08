from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse, ResumeListResponse

router = APIRouter()

# Resume storage limits by membership type
RESUME_STORAGE_LIMITS = {
    "free": 3,
    "silver": 6,
    "gold": -1,  # Unlimited
    "pay_as_you_go": -1,  # Unlimited
}


async def enforce_resume_limit(user_id: int, membership_type: str, db: AsyncSession):
    """Enforce resume storage limit based on membership. Deletes oldest resumes if over limit."""
    limit = RESUME_STORAGE_LIMITS.get(membership_type, 3)
    
    if limit == -1:  # Unlimited
        return
    
    # Count current resumes
    count_result = await db.execute(
        select(func.count(Resume.id)).where(Resume.user_id == user_id)
    )
    current_count = count_result.scalar()
    
    if current_count >= limit:
        # Get IDs of oldest resumes to delete (keep only limit-1 to make room for new one)
        resumes_to_keep = limit - 1
        if resumes_to_keep < 0:
            resumes_to_keep = 0
        
        # Get all resume IDs ordered by created_at desc, skip the ones to keep
        result = await db.execute(
            select(Resume.id)
            .where(Resume.user_id == user_id)
            .order_by(Resume.created_at.desc())
            .offset(resumes_to_keep)
        )
        old_resume_ids = [r[0] for r in result.fetchall()]
        
        if old_resume_ids:
            await db.execute(
                delete(Resume).where(Resume.id.in_(old_resume_ids))
            )
            await db.commit()


@router.post("/", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def create_resume(
    resume_data: ResumeCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new resume with membership-based storage limits."""
    user_id = int(current_user["user_id"])
    
    # Get user's membership type
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    membership_type = user.membership_type if user else "free"
    
    # Enforce storage limit
    await enforce_resume_limit(user_id, membership_type, db)
    
    # Create new resume
    new_resume = Resume(
        user_id=user_id,
        **resume_data.dict()
    )
    
    db.add(new_resume)
    
    # Increment total_resumes_generated counter
    if user:
        user.total_resumes_generated = (user.total_resumes_generated or 0) + 1
    
    await db.commit()
    await db.refresh(new_resume)
    
    return new_resume


@router.get("/", response_model=List[ResumeListResponse])
async def get_resumes(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """Get all resumes for current user (list view - minimal data)."""
    result = await db.execute(
        select(Resume)
        .where(Resume.user_id == int(current_user["user_id"]))
        .offset(skip)
        .limit(limit)
        .order_by(Resume.created_at.desc())
    )
    resumes = result.scalars().all()
    
    return resumes


@router.get("/storage-info")
async def get_storage_info(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's resume storage info based on membership."""
    user_id = int(current_user["user_id"])
    
    # Get user's membership type
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    membership_type = user.membership_type if user else "free"
    
    # Count current resumes
    count_result = await db.execute(
        select(func.count(Resume.id)).where(Resume.user_id == user_id)
    )
    current_count = count_result.scalar()
    
    limit = RESUME_STORAGE_LIMITS.get(membership_type, 3)
    
    return {
        "membership_type": membership_type,
        "current_count": current_count,
        "storage_limit": "Unlimited" if limit == -1 else limit,
        "is_unlimited": limit == -1,
        "can_save_more": limit == -1 or current_count < limit
    }


@router.get("/{resume_id}", response_model=ResumeResponse)
async def get_resume(
    resume_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a specific resume."""
    result = await db.execute(
        select(Resume).where(
            Resume.id == resume_id,
            Resume.user_id == int(current_user["user_id"])
        )
    )
    resume = result.scalar_one_or_none()
    
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    return resume


@router.put("/{resume_id}", response_model=ResumeResponse)
async def update_resume(
    resume_id: UUID,
    resume_update: ResumeUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update a resume."""
    result = await db.execute(
        select(Resume).where(
            Resume.id == resume_id,
            Resume.user_id == int(current_user["user_id"])
        )
    )
    resume = result.scalar_one_or_none()
    
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    for field, value in resume_update.dict(exclude_unset=True).items():
        setattr(resume, field, value)
    
    await db.commit()
    await db.refresh(resume)
    
    return resume


@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_resume(
    resume_id: UUID,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a resume."""
    result = await db.execute(
        select(Resume).where(
            Resume.id == resume_id,
            Resume.user_id == int(current_user["user_id"])
        )
    )
    resume = result.scalar_one_or_none()
    
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found"
        )
    
    await db.delete(resume)
    await db.commit()
