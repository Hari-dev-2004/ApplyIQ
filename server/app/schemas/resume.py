from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID


class ResumeBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    job_description: Optional[str] = None
    company_name: Optional[str] = None


class ResumeCreate(ResumeBase):
    content: str = Field(..., min_length=1)
    formatted_content: Optional[str] = None
    templates_html: Optional[Dict[str, str]] = None
    template_used: Optional[str] = "professional"
    ats_score: Optional[int] = None
    keywords_used: Optional[List[str]] = None


class ResumeUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None


class ResumeResponse(ResumeBase):
    id: UUID
    user_id: int
    content: str
    formatted_content: Optional[str] = None
    templates_html: Optional[Dict[str, Any]] = None
    template_used: Optional[str] = "professional"
    status: str
    ats_score: Optional[int] = None
    keywords_used: Optional[List[str]] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ResumeListResponse(BaseModel):
    id: UUID
    title: str
    company_name: Optional[str] = None
    template_used: Optional[str] = "professional"
    status: str
    ats_score: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class ApplicationBase(BaseModel):
    job_title: str = Field(..., min_length=1, max_length=255)
    company_name: str = Field(..., min_length=1, max_length=255)
    job_url: Optional[str] = None
    job_description: Optional[str] = None


class ApplicationCreate(ApplicationBase):
    resume_id: Optional[UUID] = None


class ApplicationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


class ApplicationResponse(ApplicationBase):
    id: UUID
    user_id: int
    resume_id: Optional[UUID] = None
    status: str
    applied_date: Optional[datetime] = None
    response_date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
