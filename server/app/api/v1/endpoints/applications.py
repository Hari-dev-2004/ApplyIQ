from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from uuid import UUID

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.resume import Application
from app.schemas.resume import ApplicationCreate, ApplicationUpdate, ApplicationResponse

router = APIRouter()


@router.post("/", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def create_application(
    application_data: ApplicationCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new job application."""
    new_application = Application(
        user_id=current_user["user_id"],
        **application_data.dict()
    )
    
    db.add(new_application)
    await db.commit()
    await db.refresh(new_application)
    
    return ApplicationResponse.from_orm(new_application)


@router.get("/", response_model=List[ApplicationResponse])
async def get_applications(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 100
):
    """Get all applications for current user."""
    result = await db.execute(
        select(Application)
        .where(Application.user_id == current_user["user_id"])
        .offset(skip)
        .limit(limit)
        .order_by(Application.created_at.desc())
    )
    applications = result.scalars().all()
    
    return [ApplicationResponse.from_orm(app) for app in applications]


@router.put("/{application_id}", response_model=ApplicationResponse)
async def update_application(
    application_id: UUID,
    application_update: ApplicationUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update an application."""
    result = await db.execute(
        select(Application).where(
            Application.id == application_id,
            Application.user_id == current_user["user_id"]
        )
    )
    application = result.scalar_one_or_none()
    
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    
    for field, value in application_update.dict(exclude_unset=True).items():
        setattr(application, field, value)
    
    await db.commit()
    await db.refresh(application)
    
    return ApplicationResponse.from_orm(application)
