from fastapi import APIRouter

from app.api.v1.endpoints import auth, users, resumes, applications, rag, profile, membership, interview, jobs

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(users.router, prefix="/users", tags=["Users"])
api_router.include_router(profile.router, prefix="/profile", tags=["Profile"])
api_router.include_router(membership.router, prefix="/membership", tags=["Membership"])
api_router.include_router(resumes.router, prefix="/resumes", tags=["Resumes"])
api_router.include_router(applications.router, prefix="/applications", tags=["Applications"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["Job Search"])
api_router.include_router(rag.router, prefix="/rag", tags=["RAG Pipeline"])
api_router.include_router(interview.router, prefix="/interview", tags=["Mock Interview"])
