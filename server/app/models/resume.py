from sqlalchemy import Column, String, DateTime, Text, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from app.core.database import Base


class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    title = Column(String(255), nullable=False)
    job_description = Column(Text, nullable=True)
    company_name = Column(String(255), nullable=True)
    
    # Resume content
    content = Column(Text, nullable=False)  # JSON string with resume sections
    formatted_content = Column(Text, nullable=True)  # HTML or formatted text
    templates_html = Column(JSON, nullable=True)  # Store all template HTML versions
    
    # Template used
    template_used = Column(String(50), default="professional")
    
    # Metadata
    status = Column(String(50), default="generated")  # generated, applied, interview
    ats_score = Column(Integer, nullable=True)
    keywords_used = Column(JSON, nullable=True)  # Keywords matched from JD
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f"<Resume {self.title}>"


class Application(Base):
    __tablename__ = "applications"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("resumes.id", ondelete="SET NULL"), nullable=True)
    
    job_title = Column(String(255), nullable=False)
    company_name = Column(String(255), nullable=False)
    job_url = Column(Text, nullable=True)
    job_description = Column(Text, nullable=True)
    
    # Application status
    status = Column(String(50), default="pending")  # pending, applied, interview, rejected, accepted
    applied_date = Column(DateTime, nullable=True)
    response_date = Column(DateTime, nullable=True)
    
    # Notes
    notes = Column(Text, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f"<Application {self.job_title} at {self.company_name}>"
