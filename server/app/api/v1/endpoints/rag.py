from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Dict, List, Optional
from sqlalchemy import select, func, delete
from sqlalchemy.ext.asyncio import AsyncSession
import json
import re

from app.core.security import get_current_user
from app.core.database import get_db
from app.models.profile import UserProfile
from app.models.user import User
from app.models.resume import Resume
from app.services.rag_service import rag_service

router = APIRouter()

# Resume storage limits by membership type
RESUME_STORAGE_LIMITS = {
    "free": 3,
    "silver": 6,
    "gold": -1,
    "pay_as_you_go": -1,
}


class GenerateResumeRequest(BaseModel):
    job_description: str
    user_profile: Dict


class AnalyzeMatchRequest(BaseModel):
    resume: str
    job_description: str


class GenerateQuestionsRequest(BaseModel):
    job_description: str
    resume: str


class AnalyzeProfileMatchRequest(BaseModel):
    job_description: str


class GenerateATSResumeRequest(BaseModel):
    job_description: str
    template: Optional[str] = "professional"


@router.post("/generate-resume")
async def generate_resume(
    request: GenerateResumeRequest,
    current_user: dict = Depends(get_current_user)
):
    """Generate a tailored resume using RAG."""
    try:
        resume_content = rag_service.generate_resume(
            job_description=request.job_description,
            user_profile=request.user_profile
        )
        return {"resume": resume_content}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate resume: {str(e)}"
        )


@router.post("/analyze-match")
async def analyze_match(
    request: AnalyzeMatchRequest,
    current_user: dict = Depends(get_current_user)
):
    """Analyze resume-job match score."""
    try:
        analysis = rag_service.analyze_job_match(
            resume=request.resume,
            job_description=request.job_description
        )
        return {"analysis": analysis}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze match: {str(e)}"
        )


@router.post("/generate-questions")
async def generate_interview_questions(
    request: GenerateQuestionsRequest,
    current_user: dict = Depends(get_current_user)
):
    """Generate interview questions."""
    try:
        questions = rag_service.generate_interview_questions(
            job_description=request.job_description,
            resume=request.resume
        )
        return {"questions": questions}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate questions: {str(e)}"
        )


@router.post("/analyze-profile-match")
async def analyze_profile_match(
    request: AnalyzeProfileMatchRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Analyze how well user's profile matches a job description."""
    try:
        user_id = int(current_user["user_id"])
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == user_id))
        profile = result.scalar_one_or_none()
        
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found. Please complete your profile first."
            )
        
        profile_data = {
            "first_name": profile.first_name,
            "last_name": profile.last_name,
            "email": profile.email,
            "location": profile.location,
            "summary": profile.summary,
            "skills": profile.skills or [],
            "work_experience": profile.work_experience or [],
            "education": profile.education or [],
            "certifications": profile.certifications or [],
            "projects": profile.projects or []
        }
        
        analysis = rag_service.analyze_profile_match(
            user_profile=profile_data,
            job_description=request.job_description
        )
        
        return {"analysis": analysis}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze profile match: {str(e)}"
        )



@router.post("/generate-ats-resume")
async def generate_ats_resume(
    request: GenerateATSResumeRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Generate a highly ATS-optimized resume with HTML templates and save to history."""
    from app.services.resume_service import resume_service
    
    try:
        user_id = int(current_user["user_id"])
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == user_id))
        profile = result.scalar_one_or_none()
        
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found. Please complete your profile first."
            )
        
        profile_data = {
            "first_name": profile.first_name,
            "last_name": profile.last_name,
            "email": profile.email,
            "phone": profile.phone,
            "location": profile.location,
            "linkedin": profile.linkedin,
            "github": profile.github,
            "portfolio": profile.portfolio,
            "summary": profile.summary,
            "skills": profile.skills or [],
            "work_experience": profile.work_experience or [],
            "education": profile.education or [],
            "certifications": profile.certifications or [],
            "projects": profile.projects or [],
            "extra_activities": getattr(profile, 'extra_activities', []) or [],
            "leadership": getattr(profile, 'leadership', []) or []
        }
        
        # Generate ATS resume data using AI
        resume_response = rag_service.generate_ats_resume(
            user_profile=profile_data,
            job_description=request.job_description
        )
        
        # Parse the JSON response
        resume_data = None
        try:
            resume_data = json.loads(resume_response)
        except json.JSONDecodeError:
            cleaned = resume_response.strip()
            if cleaned.startswith('```'):
                cleaned = re.sub(r'^```(?:json)?\s*\n?', '', cleaned)
                cleaned = re.sub(r'\n?```\s*$', '', cleaned)
            try:
                resume_data = json.loads(cleaned)
            except json.JSONDecodeError:
                json_match = re.search(r'\{[\s\S]*\}', cleaned)
                if json_match:
                    try:
                        resume_data = json.loads(json_match.group())
                    except:
                        pass
        
        if not resume_data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to parse AI response as JSON"
            )
        
        # Extract structured resume data
        structured_resume = resume_data.get("resume_data", {})
        if not structured_resume and 'name' in resume_data:
            structured_resume = resume_data
        
        # Generate HTML for all templates
        templates_html = {}
        for template_name in ["professional", "modern", "minimal", "executive"]:
            templates_html[template_name] = resume_service.generate_html_resume(
                structured_resume, template_name
            )
        
        # Extract company name from job description
        jd_lines = request.job_description.strip().split('\n')
        company_name = None
        for line in jd_lines[:5]:
            line = line.strip()
            if line and len(line) < 100:
                if any(word in line.lower() for word in ['inc', 'corp', 'llc', 'ltd', 'company', 'technologies']):
                    company_name = line[:100]
                    break
        if not company_name:
            company_name = jd_lines[0][:100] if jd_lines else "Unknown Company"
        
        title = f"Resume - {company_name}"
        
        # Enforce storage limit based on membership
        membership_type = user.membership_type or "free"
        limit = RESUME_STORAGE_LIMITS.get(membership_type, 3)
        
        if limit != -1:
            count_result = await db.execute(
                select(func.count(Resume.id)).where(Resume.user_id == user_id)
            )
            current_count = count_result.scalar()
            
            if current_count >= limit:
                resumes_to_keep = limit - 1
                if resumes_to_keep < 0:
                    resumes_to_keep = 0
                
                result = await db.execute(
                    select(Resume.id)
                    .where(Resume.user_id == user_id)
                    .order_by(Resume.created_at.desc())
                    .offset(resumes_to_keep)
                )
                old_resume_ids = [r[0] for r in result.fetchall()]
                
                if old_resume_ids:
                    await db.execute(
                        delete(Resume).where(Resume.id.in_(old_resume_ids))
                    )
        
        # Save resume to database
        new_resume = Resume(
            user_id=user_id,
            title=title,
            job_description=request.job_description[:5000],
            company_name=company_name,
            content=json.dumps(structured_resume),
            formatted_content=templates_html.get(request.template or "professional"),
            templates_html=templates_html,
            template_used=request.template or "professional",
            status="generated",
            ats_score=resume_data.get("ats_score_estimate", 0),
            keywords_used=resume_data.get("keywords_used", [])
        )
        
        db.add(new_resume)
        user.total_resumes_generated = (user.total_resumes_generated or 0) + 1
        
        await db.commit()
        await db.refresh(new_resume)
        
        return {
            "resume_id": str(new_resume.id),
            "resume_data": structured_resume,
            "templates": templates_html,
            "default_template": request.template or "professional",
            "keywords_used": resume_data.get("keywords_used", []),
            "skills_from_profile": resume_data.get("skills_from_profile", []),
            "skills_added_by_ai": resume_data.get("skills_added_by_ai", []),
            "suggestions_for_profile": resume_data.get("suggestions_for_profile", []),
            "ats_score_estimate": resume_data.get("ats_score_estimate", 0),
            "optimization_notes": resume_data.get("optimization_notes", [])
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate resume: {str(e)}"
        )


@router.post("/render-template")
async def render_template(
    resume_data: Dict,
    template: str = "professional",
    current_user: dict = Depends(get_current_user)
):
    """Render resume data with a specific template."""
    from app.services.resume_service import resume_service
    
    try:
        html = resume_service.generate_html_resume(resume_data, template)
        return {"html": html, "template": template}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to render template: {str(e)}"
        )
