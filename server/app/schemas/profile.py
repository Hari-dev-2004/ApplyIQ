from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime
from uuid import UUID


class WorkExperience(BaseModel):
    title: str
    company: str
    location: Optional[str] = None
    start_date: str
    end_date: Optional[str] = None
    description: Optional[str] = None
    is_current: bool = False


class Education(BaseModel):
    degree: str
    institution: str
    location: Optional[str] = None
    start_date: str
    end_date: Optional[str] = None
    gpa: Optional[str] = None


class Certification(BaseModel):
    name: str
    issuer: str
    date: str
    credential_id: Optional[str] = None
    url: Optional[str] = None


class Project(BaseModel):
    name: str
    description: str
    technologies: Optional[str] = None
    url: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_current: bool = False


class ExtraActivity(BaseModel):
    title: str
    organization: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None


class Leadership(BaseModel):
    title: str
    organization: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None


class ProfileUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    date_of_birth: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    summary: Optional[str] = None
    work_experience: Optional[List[WorkExperience]] = None
    education: Optional[List[Education]] = None
    skills: Optional[List[str]] = None
    certifications: Optional[List[Certification]] = None
    projects: Optional[List[Project]] = None
    extra_activities: Optional[List[ExtraActivity]] = None
    leadership: Optional[List[Leadership]] = None


class ProfileResponse(BaseModel):
    id: UUID
    user_id: int
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    date_of_birth: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None
    summary: Optional[str] = None
    work_experience: List[dict] = []
    education: List[dict] = []
    skills: List[str] = []
    certifications: List[dict] = []
    projects: List[dict] = []
    extra_activities: List[dict] = []
    leadership: List[dict] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
