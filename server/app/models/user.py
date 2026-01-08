from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text, Float
from datetime import datetime

from app.core.database import Base


class User(Base):
    __tablename__ = "users"
    
    # Use existing integer ID from database
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    
    # Use existing columns
    first_name = Column(String(255), nullable=True)
    last_name = Column(String(255), nullable=True)
    username = Column(String(255), nullable=True)
    bio = Column(Text, nullable=True)
    
    # Status fields
    is_active = Column(Boolean, default=False)
    is_verified = Column(Boolean, default=False)
    is_superuser = Column(Boolean, default=False)
    
    # Membership fields
    membership_type = Column(String(50), default="free", nullable=False)  # free, silver, gold, pay_as_you_go
    membership_started_at = Column(DateTime, nullable=True)
    membership_expires_at = Column(DateTime, nullable=True)
    credits_balance = Column(Float, default=0.0, nullable=False)  # For pay-as-you-go
    total_resumes_generated = Column(Integer, default=0, nullable=False)
    
    # OTP fields (store in users table)
    otp_code = Column(String(255), nullable=True)
    otp_expires_at = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=True)
    last_login = Column(DateTime, nullable=True)
    
    @property
    def full_name(self):
        """Computed property for full name."""
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.first_name or self.last_name or self.username or ""
    
    def __repr__(self):
        return f"<User {self.email}>"
