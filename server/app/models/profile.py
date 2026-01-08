from sqlalchemy import Column, String, DateTime, Integer, Text, ForeignKey, JSON
from datetime import datetime
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.core.database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True, index=True)
    
    # Personal Information
    first_name = Column(String(255), nullable=True)
    last_name = Column(String(255), nullable=True)
    email = Column(String(255), nullable=True)
    date_of_birth = Column(String(50), nullable=True)  # Store as string for flexibility
    
    # Contact Details
    phone = Column(String(20), nullable=True)
    location = Column(String(255), nullable=True)
    linkedin = Column(String(255), nullable=True)
    github = Column(String(255), nullable=True)
    portfolio = Column(String(255), nullable=True)
    
    # Professional Summary
    summary = Column(Text, nullable=True)
    
    # Stored as JSON arrays
    work_experience = Column(JSON, nullable=True, default=list)  # [{title, company, location, start_date, end_date, description}]
    education = Column(JSON, nullable=True, default=list)  # [{degree, institution, location, start_date, end_date, gpa}]
    skills = Column(JSON, nullable=True, default=list)  # [skill1, skill2, ...]
    certifications = Column(JSON, nullable=True, default=list)  # [{name, issuer, date, credential_id}]
    projects = Column(JSON, nullable=True, default=list)  # [{name, description, technologies, url, start_date, end_date}]
    extra_activities = Column(JSON, nullable=True, default=list)  # [{title, organization, description, date}]
    leadership = Column(JSON, nullable=True, default=list)  # [{title, organization, description, date}]
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f"<UserProfile user_id={self.user_id}>"
