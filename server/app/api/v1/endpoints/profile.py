"""User profile endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.profile import UserProfile
from app.schemas.profile import ProfileUpdate, ProfileResponse

router = APIRouter()


async def get_user_from_token(
    current_user_data: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> User:
    """Get User object from token data."""
    user_id = int(current_user_data["user_id"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user


@router.get("/me", response_model=ProfileResponse)
async def get_profile(
    current_user: User = Depends(get_user_from_token),
    db: AsyncSession = Depends(get_db)
):
    """Get current user's profile."""
    try:
        result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == current_user.id)
        )
        profile = result.scalar_one_or_none()
        
        if not profile:
            # Create profile with user's info from registration
            profile = UserProfile(
                user_id=current_user.id,
                first_name=current_user.first_name,
                last_name=current_user.last_name,
                email=current_user.email,
                work_experience=[],
                education=[],
                skills=[],
                certifications=[],
                projects=[],
                extra_activities=[],
                leadership=[]
            )
            db.add(profile)
            await db.commit()
            await db.refresh(profile)
        
        return profile
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load profile: {str(e)}"
        )


@router.put("/me", response_model=ProfileResponse)
async def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_user_from_token),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's profile."""
    result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    
    if not profile:
        # Create new profile
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
    
    # Update fields
    update_data = profile_data.dict(exclude_unset=True)
    
    # If email is being updated, also update it in the users table
    if 'email' in update_data and update_data['email']:
        # Check if email is already taken by another user
        email_check = await db.execute(
            select(User).where(User.email == update_data['email'], User.id != current_user.id)
        )
        if email_check.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already in use by another account"
            )
        current_user.email = update_data['email']
    
    # If name is being updated, also update it in the users table
    if 'first_name' in update_data:
        current_user.first_name = update_data['first_name']
    if 'last_name' in update_data:
        current_user.last_name = update_data['last_name']
    
    for field, value in update_data.items():
        setattr(profile, field, value)
    
    await db.commit()
    await db.refresh(profile)
    
    return profile


@router.delete("/me")
async def delete_profile(
    current_user: User = Depends(get_user_from_token),
    db: AsyncSession = Depends(get_db)
):
    """Delete current user's profile data (reset to empty)."""
    result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    
    if profile:
        # Reset to empty instead of deleting
        profile.first_name = None
        profile.last_name = None
        profile.email = None
        profile.date_of_birth = None
        profile.phone = None
        profile.location = None
        profile.linkedin = None
        profile.github = None
        profile.portfolio = None
        profile.summary = None
        profile.work_experience = []
        profile.education = []
        profile.skills = []
        profile.certifications = []
        profile.projects = []
        profile.extra_activities = []
        profile.leadership = []
        
        await db.commit()
    
    return {"message": "Profile reset successfully"}
