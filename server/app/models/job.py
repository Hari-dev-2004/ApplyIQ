from sqlalchemy import Column, String, DateTime, Text, ForeignKey, Integer, JSON, Boolean
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid

from app.core.database import Base


class UserJobRole(Base):
    """AI-generated job roles suitable for user based on their profile."""
    __tablename__ = "user_job_roles"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    role_title = Column(String(255), nullable=False)
    match_score = Column(Integer, nullable=True)  # 0-100
    reasoning = Column(Text, nullable=True)
    keywords = Column(JSON, nullable=True)  # Keywords to search for this role
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


class ScrapedJob(Base):
    """Jobs scraped from LinkedIn and other platforms."""
    __tablename__ = "scraped_jobs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Job details
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    job_url = Column(Text, nullable=False)
    
    # Source info
    source = Column(String(50), default="linkedin")  # linkedin, indeed, etc.
    external_id = Column(String(255), nullable=True)  # LinkedIn job ID
    
    # Metadata
    posted_date = Column(String(100), nullable=True)
    salary_range = Column(String(100), nullable=True)
    job_type = Column(String(50), nullable=True)  # full-time, part-time, contract
    experience_level = Column(String(50), nullable=True)
    
    # Match info
    matched_role = Column(String(255), nullable=True)  # Which user role matched
    match_score = Column(Integer, nullable=True)
    
    # Status
    is_saved = Column(Boolean, default=False)
    is_applied = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
