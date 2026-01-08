from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class JobRoleBase(BaseModel):
    role_title: str
    match_score: Optional[int] = None
    reasoning: Optional[str] = None
    keywords: Optional[List[str]] = None


class JobRoleResponse(JobRoleBase):
    id: UUID
    user_id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class ScrapedJobBase(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    description: Optional[str] = None
    job_url: str
    source: str = "linkedin"
    posted_date: Optional[str] = None
    salary_range: Optional[str] = None
    job_type: Optional[str] = None
    experience_level: Optional[str] = None


class ScrapedJobResponse(ScrapedJobBase):
    id: UUID
    user_id: int
    external_id: Optional[str] = None
    matched_role: Optional[str] = None
    match_score: Optional[int] = None
    is_saved: bool
    is_applied: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class JobSearchRequest(BaseModel):
    location: Optional[str] = None
    remote_only: bool = False
    experience_level: Optional[str] = None  # entry, mid, senior


class GenerateRolesResponse(BaseModel):
    roles: List[JobRoleResponse]
    message: str


class JobListResponse(BaseModel):
    jobs: List[ScrapedJobResponse]
    total: int
    message: str
