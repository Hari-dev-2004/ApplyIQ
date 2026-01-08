"""
Membership management endpoints.
Handles user subscription plans: Free, Silver, Gold, Pay-as-you-go
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
from typing import Dict

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas.user import MembershipPlan, MembershipResponse

router = APIRouter()

# Membership plan configurations
MEMBERSHIP_PLANS = {
    "free": {
        "name": "Free",
        "price": 0,
        "resumes_per_month": 3,
        "features": {
            "resume_generation": True,
            "ats_optimization": True,
            "pdf_download": True,
            "job_match_analysis": False,
            "priority_support": False,
            "unlimited_resumes": False,
        }
    },
    "silver": {
        "name": "Silver",
        "price": 9.99,
        "duration_days": 30,
        "resumes_per_month": 20,
        "features": {
            "resume_generation": True,
            "ats_optimization": True,
            "pdf_download": True,
            "job_match_analysis": True,
            "priority_support": False,
            "unlimited_resumes": False,
        }
    },
    "gold": {
        "name": "Gold",
        "price": 19.99,
        "duration_days": 30,
        "resumes_per_month": -1,  # Unlimited
        "features": {
            "resume_generation": True,
            "ats_optimization": True,
            "pdf_download": True,
            "job_match_analysis": True,
            "priority_support": True,
            "unlimited_resumes": True,
        }
    },
    "pay_as_you_go": {
        "name": "Pay As You Go",
        "price_per_resume": 1.99,
        "features": {
            "resume_generation": True,
            "ats_optimization": True,
            "pdf_download": True,
            "job_match_analysis": True,
            "priority_support": False,
            "unlimited_resumes": False,
        }
    }
}


@router.get("/plans")
async def get_membership_plans():
    """Get all available membership plans."""
    return {
        "plans": MEMBERSHIP_PLANS,
        "currency": "USD"
    }


@router.get("/current", response_model=MembershipResponse)
async def get_current_membership(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current user's membership status."""
    user_id = int(current_user["user_id"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    membership_type = user.membership_type or "free"
    plan = MEMBERSHIP_PLANS.get(membership_type, MEMBERSHIP_PLANS["free"])
    
    return MembershipResponse(
        membership_type=membership_type,
        membership_started_at=user.membership_started_at,
        membership_expires_at=user.membership_expires_at,
        credits_balance=user.credits_balance or 0.0,
        total_resumes_generated=user.total_resumes_generated or 0,
        features=plan.get("features", {})
    )


@router.post("/purchase")
async def purchase_membership(
    plan: MembershipPlan,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Purchase or upgrade membership.
    For now, this simulates the purchase - integrate with payment gateway later.
    """
    user_id = int(current_user["user_id"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    plan_type = plan.plan_type.lower()
    
    if plan_type not in MEMBERSHIP_PLANS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid plan type. Choose from: {', '.join(MEMBERSHIP_PLANS.keys())}"
        )
    
    now = datetime.utcnow()
    
    if plan_type == "pay_as_you_go":
        # Add credits for pay-as-you-go
        credits_to_add = plan.amount or 10.0  # Default $10 worth of credits
        user.membership_type = "pay_as_you_go"
        user.credits_balance = (user.credits_balance or 0) + credits_to_add
        user.membership_started_at = now
        user.membership_expires_at = None  # No expiry for pay-as-you-go
        
        message = f"Added ${credits_to_add:.2f} credits to your account"
    
    elif plan_type in ["silver", "gold"]:
        plan_config = MEMBERSHIP_PLANS[plan_type]
        duration_days = plan_config.get("duration_days", 30)
        
        user.membership_type = plan_type
        user.membership_started_at = now
        user.membership_expires_at = now + timedelta(days=duration_days)
        
        message = f"Successfully upgraded to {plan_config['name']} membership"
    
    else:  # free
        user.membership_type = "free"
        user.membership_started_at = now
        user.membership_expires_at = None
        
        message = "Switched to Free plan"
    
    await db.commit()
    await db.refresh(user)
    
    return {
        "success": True,
        "message": message,
        "membership": {
            "type": user.membership_type,
            "started_at": user.membership_started_at,
            "expires_at": user.membership_expires_at,
            "credits_balance": user.credits_balance
        }
    }


@router.post("/add-credits")
async def add_credits(
    amount: float,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add credits for pay-as-you-go users."""
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be greater than 0"
        )
    
    user_id = int(current_user["user_id"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    user.credits_balance = (user.credits_balance or 0) + amount
    
    # If user was on free plan, switch to pay-as-you-go
    if user.membership_type == "free":
        user.membership_type = "pay_as_you_go"
        user.membership_started_at = datetime.utcnow()
    
    await db.commit()
    await db.refresh(user)
    
    return {
        "success": True,
        "message": f"Added ${amount:.2f} credits",
        "new_balance": user.credits_balance
    }


@router.get("/usage")
async def get_usage_stats(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get user's usage statistics."""
    user_id = int(current_user["user_id"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    membership_type = user.membership_type or "free"
    plan = MEMBERSHIP_PLANS.get(membership_type, MEMBERSHIP_PLANS["free"])
    
    resumes_limit = plan.get("resumes_per_month", 3)
    is_unlimited = resumes_limit == -1
    
    return {
        "membership_type": membership_type,
        "total_resumes_generated": user.total_resumes_generated or 0,
        "resumes_limit": "Unlimited" if is_unlimited else resumes_limit,
        "credits_balance": user.credits_balance or 0,
        "membership_expires_at": user.membership_expires_at,
        "is_active": _is_membership_active(user)
    }


def _is_membership_active(user: User) -> bool:
    """Check if user's membership is currently active."""
    if user.membership_type == "free":
        return True
    if user.membership_type == "pay_as_you_go":
        return (user.credits_balance or 0) > 0
    if user.membership_expires_at:
        return user.membership_expires_at > datetime.utcnow()
    return False
