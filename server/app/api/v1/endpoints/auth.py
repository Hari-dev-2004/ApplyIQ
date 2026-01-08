"""Authentication endpoints with OTP verification."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
from pydantic import BaseModel, EmailStr
import secrets

from app.core.database import get_db
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    create_refresh_token,
    decode_token,
    validate_password_strength
)
from app.models.user import User
from app.schemas.user import UserLogin, TokenRefresh
from app.services.email_service import email_service

router = APIRouter()


class UserCreateRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str = None


class UserResponseSimple(BaseModel):
    id: int
    email: str
    full_name: str = ""
    is_active: bool
    is_verified: bool
    created_at: datetime = None
    
    class Config:
        from_attributes = True


class TokenResponseSimple(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponseSimple


class OTPVerify(BaseModel):
    email: EmailStr
    code: str


class ResendOTP(BaseModel):
    email: EmailStr


def generate_otp() -> str:
    """Generate 6-digit OTP."""
    return ''.join([str(secrets.randbelow(10)) for _ in range(6)])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreateRequest, db: AsyncSession = Depends(get_db)):
    """Register new user and send OTP."""
    result = await db.execute(select(User).where(User.email == user_data.email))
    existing_user = result.scalar_one_or_none()
    
    if existing_user:
        if existing_user.is_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered and verified"
            )
        user = existing_user
        user.hashed_password = get_password_hash(user_data.password)
    else:
        validate_password_strength(user_data.password)
        
        # Parse full_name into first_name and last_name
        names = (user_data.full_name or "").split(" ", 1)
        first_name = names[0] if names else None
        last_name = names[1] if len(names) > 1 else None
        
        user = User(
            email=user_data.email,
            hashed_password=get_password_hash(user_data.password),
            first_name=first_name,
            last_name=last_name,
            is_active=False,
            is_verified=False
        )
        db.add(user)
    
    # Generate OTP
    otp_code = generate_otp()
    user.otp_code = otp_code
    user.otp_expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    await db.commit()
    
    # Send email
    email_service.send_otp_email(user_data.email, otp_code, user_data.full_name)
    
    return {
        "message": "Registration successful! Please check your email for the verification code.",
        "email": user_data.email,
        "requires_verification": True
    }


@router.post("/verify-otp", response_model=TokenResponseSimple)
async def verify_otp(otp_data: OTPVerify, db: AsyncSession = Depends(get_db)):
    """Verify OTP and activate account."""
    result = await db.execute(select(User).where(User.email == otp_data.email))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    if not user.otp_code or user.otp_code != otp_data.code:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid OTP code")
    
    # Compare datetimes (remove timezone info if present for comparison)
    current_time = datetime.utcnow()
    otp_expiry = user.otp_expires_at
    if otp_expiry and otp_expiry.tzinfo is not None:
        otp_expiry = otp_expiry.replace(tzinfo=None)
    
    if not otp_expiry or current_time > otp_expiry:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="OTP expired")
    
    user.is_active = True
    user.is_verified = True
    user.otp_code = None
    user.otp_expires_at = None
    
    await db.commit()
    await db.refresh(user)
    
    email_service.send_welcome_email(user.email, user.full_name or "User")
    
    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return TokenResponseSimple(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponseSimple.from_orm(user)
    )


@router.post("/resend-otp")
async def resend_otp(data: ResendOTP, db: AsyncSession = Depends(get_db)):
    """Resend OTP."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    if user.is_verified:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already verified")
    
    otp_code = generate_otp()
    user.otp_code = otp_code
    user.otp_expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    await db.commit()
    
    email_service.send_otp_email(data.email, otp_code, user.full_name)
    
    return {"message": "Verification code sent", "email": data.email}


@router.post("/login", response_model=TokenResponseSimple)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    """Login user."""
    result = await db.execute(select(User).where(User.email == credentials.email))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    
    if not user.is_verified:
        # Generate and send OTP for unverified users
        otp_code = generate_otp()
        user.otp_code = otp_code
        user.otp_expires_at = datetime.utcnow() + timedelta(minutes=10)
        await db.commit()
        email_service.send_otp_email(user.email, otp_code, user.full_name)
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Email not verified. OTP sent to your email.")
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account inactive")
    
    user.last_login = datetime.utcnow()
    await db.commit()
    
    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return TokenResponseSimple(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponseSimple.from_orm(user)
    )


@router.post("/refresh")
async def refresh_token(token_data: TokenRefresh, db: AsyncSession = Depends(get_db)):
    """Refresh token."""
    payload = decode_token(token_data.refresh_token)
    
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    
    user_id = int(payload.get("sub"))
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user or not user.is_active or not user.is_verified:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account not active")
    
    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})
    
    return {"access_token": access_token, "token_type": "bearer"}
