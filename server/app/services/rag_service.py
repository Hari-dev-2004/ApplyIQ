from typing import List, Dict, Optional
import os
import json

from app.core.config import settings

# Try to import Google Generative AI SDK
try:
    import google.generativeai as genai
    GOOGLE_AI_AVAILABLE = True
except ImportError:
    GOOGLE_AI_AVAILABLE = False

# Try to import LangChain dependencies for embeddings and vector store
try:
    from langchain.text_splitter import RecursiveCharacterTextSplitter
    from langchain_community.embeddings import HuggingFaceEmbeddings
    from langchain_community.vectorstores import Chroma
    LANGCHAIN_AVAILABLE = True
except ImportError:
    LANGCHAIN_AVAILABLE = False


class RAGService:
    """RAG (Retrieval Augmented Generation) Service for resume generation using Google Gemini."""
    
    def __init__(self):
        self.enabled = GOOGLE_AI_AVAILABLE
        
        if not self.enabled:
            print("⚠️  RAG Service disabled: Missing google-generativeai package")
            self.model = None
            self.embeddings = None
            self.text_splitter = None
            self.vector_store = None
            return
        
        # Initialize Google Generative AI client
        try:
            genai.configure(api_key=settings.GOOGLE_API_KEY)
            # Use gemini-2.5-flash as requested
            self.model = genai.GenerativeModel('gemini-2.5-flash')
            print("✓ Google Gemini AI initialized successfully (using gemini-2.5-flash)")
        except Exception as e:
            print(f"⚠️  Failed to initialize Gemini client: {e}")
            self.enabled = False
            self.model = None
            return
        
        # Initialize embeddings and vector store if LangChain is available
        if LANGCHAIN_AVAILABLE:
            try:
                self.embeddings = HuggingFaceEmbeddings(
                    model_name=settings.EMBEDDING_MODEL,
                    model_kwargs={'device': 'cpu'},
                    encode_kwargs={'normalize_embeddings': True}
                )
                
                self.text_splitter = RecursiveCharacterTextSplitter(
                    chunk_size=1000,
                    chunk_overlap=200,
                    length_function=len,
                )
                
                # Initialize vector store
                self.vector_store = Chroma(
                    persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
                    embedding_function=self.embeddings
                )
                print("✓ Vector store initialized successfully")
            except Exception as e:
                print(f"⚠️  Vector store initialization failed: {e}")
                self.embeddings = None
                self.text_splitter = None
                self.vector_store = None
        else:
            self.embeddings = None
            self.text_splitter = None
            self.vector_store = None
    
    def add_documents(self, texts: List[str], metadatas: List[Dict] = None):
        """Add documents to vector store."""
        if not self.enabled or not self.vector_store:
            raise RuntimeError("RAG Service or Vector Store is not available.")
        chunks = self.text_splitter.create_documents(texts, metadatas=metadatas)
        self.vector_store.add_documents(chunks)
        self.vector_store.persist()
    
    def generate_resume(self, job_description: str, user_profile: Dict) -> str:
        """Generate tailored resume based on job description and user profile."""
        if not self.enabled:
            raise RuntimeError("RAG Service is not available. Install google-genai package.")
        
        # Create prompt
        prompt = f"""You are an expert resume writer. Generate a professional, ATS-optimized resume based on the job description and user profile.

Job Description:
{job_description}

User Profile:
Name: {user_profile.get("full_name", "")}
Email: {user_profile.get("email", "")}
Skills: {user_profile.get("skills", "")}
Experience: {user_profile.get("experience", "")}
Education: {user_profile.get("education", "")}

Generate a well-structured resume in JSON format with the following sections:
- summary: Professional summary (2-3 sentences)
- skills: List of relevant skills
- experience: Work experience entries
- education: Education entries
- achievements: Key achievements

Focus on:
1. Matching keywords from the job description
2. Highlighting relevant experience
3. Using action verbs and quantifiable achievements
4. ATS optimization

Return ONLY valid JSON without any markdown formatting or code blocks."""
        
        # Generate resume using Gemini
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Failed to generate resume: {e}")
    
    def analyze_job_match(self, resume: str, job_description: str) -> Dict:
        """Analyze how well a resume matches a job description."""
        if not self.enabled:
            raise RuntimeError("RAG Service is not available. Install google-genai package.")
        
        prompt = f"""Analyze how well this resume matches the job description. Provide a match score (0-100) and specific recommendations.

Resume:
{resume}

Job Description:
{job_description}

Provide analysis in JSON format:
{{
    "match_score": <0-100>,
    "matched_skills": [list of matched skills],
    "missing_skills": [list of missing skills],
    "recommendations": [list of improvement suggestions]
}}

Return ONLY valid JSON."""
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Failed to analyze job match: {e}")
    
    def analyze_profile_match(self, user_profile: Dict, job_description: str) -> Dict:
        """Analyze how well a user profile matches a job description."""
        if not self.enabled:
            raise RuntimeError("RAG Service is not available. Install google-genai package.")
        
        # Format user profile data
        profile_text = f"""
Name: {user_profile.get('first_name', '')} {user_profile.get('last_name', '')}
Email: {user_profile.get('email', '')}
Location: {user_profile.get('location', '')}

Professional Summary:
{user_profile.get('summary', 'Not provided')}

Skills:
{', '.join(user_profile.get('skills', [])) if user_profile.get('skills') else 'Not provided'}

Work Experience:
"""
        for exp in user_profile.get('work_experience', []):
            profile_text += f"""
- {exp.get('title', '')} at {exp.get('company', '')}
  {exp.get('start_date', '')} - {exp.get('end_date', 'Present') if not exp.get('is_current') else 'Present'}
  {exp.get('description', '')}
"""
        
        profile_text += "\nEducation:\n"
        for edu in user_profile.get('education', []):
            profile_text += f"""
- {edu.get('degree', '')} from {edu.get('institution', '')}
  {edu.get('start_date', '')} - {edu.get('end_date', '')}
  GPA: {edu.get('gpa', 'N/A')}
"""
        
        profile_text += "\nCertifications:\n"
        for cert in user_profile.get('certifications', []):
            profile_text += f"- {cert.get('name', '')} by {cert.get('issuer', '')} ({cert.get('date', '')})\n"
        
        profile_text += "\nProjects:\n"
        for proj in user_profile.get('projects', []):
            profile_text += f"""
- {proj.get('name', '')}
  Technologies: {proj.get('technologies', '')}
  {proj.get('description', '')}
"""
        
        prompt = f"""You are an expert HR analyst and career advisor. Analyze how well this candidate's profile matches the job description.

CANDIDATE PROFILE:
{profile_text}

JOB DESCRIPTION:
{job_description}

Perform a STRICT and DETAILED analysis. Provide your analysis in the following JSON format:
{{
    "match_percentage": <integer 0-100>,
    "overall_assessment": "<brief overall assessment>",
    "matched_requirements": [
        {{
            "requirement": "<specific requirement from JD>",
            "candidate_evidence": "<how candidate meets this>",
            "strength": "<strong/moderate/weak>"
        }}
    ],
    "missing_requirements": [
        {{
            "requirement": "<specific missing requirement>",
            "importance": "<critical/important/nice-to-have>",
            "impact": "<how this affects candidacy>"
        }}
    ],
    "skill_gaps": [
        {{
            "skill": "<missing skill>",
            "priority": "<high/medium/low>",
            "suggestion": "<how to acquire this skill>"
        }}
    ],
    "strengths": [
        "<specific strength from profile>"
    ],
    "recommendations": [
        "<specific actionable recommendation>"
    ],
    "experience_match": {{
        "required_years": "<years required>",
        "candidate_years": "<years candidate has>",
        "assessment": "<meets/exceeds/below requirements>"
    }},
    "education_match": {{
        "required": "<education required>",
        "candidate": "<candidate education>",
        "assessment": "<meets/exceeds/below requirements>"
    }}
}}

Be STRICT in your analysis:
1. Match percentage should reflect realistic fit (don't inflate scores)
2. Identify ALL missing requirements, even minor ones
3. Prioritize critical vs nice-to-have requirements
4. Provide specific, actionable recommendations
5. Consider both technical and soft skills
6. Evaluate experience level match

Return ONLY valid JSON without any markdown formatting or code blocks."""
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Failed to analyze profile match: {e}")
    
    def generate_interview_questions(self, job_description: str, resume: str) -> List[str]:
        """Generate interview questions based on job description and resume."""
        if not self.enabled:
            raise RuntimeError("RAG Service is not available. Install google-genai package.")
        
        prompt = f"""Generate 10 relevant interview questions based on the job description and candidate's resume.

Job Description:
{job_description}

Resume:
{resume}

Generate questions that:
1. Test technical skills mentioned in the job description
2. Explore experiences from the resume
3. Assess cultural fit
4. Include behavioral questions

Return as JSON array of questions:
{{"questions": ["question1", "question2", ...]}}

Return ONLY valid JSON."""
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Failed to generate interview questions: {e}")
    
    def generate_ats_resume(self, user_profile: Dict, job_description: str) -> Dict:
        """Generate a highly ATS-optimized, human-quality resume."""
        if not self.enabled:
            raise RuntimeError("RAG Service is not available.")
        
        # Extract all candidate info
        full_name = f"{user_profile.get('first_name', '')} {user_profile.get('last_name', '')}".strip() or "Candidate"
        email = user_profile.get('email', '')
        phone = user_profile.get('phone', '')
        location = user_profile.get('location', '')
        linkedin = user_profile.get('linkedin', '')
        github = user_profile.get('github', '')
        portfolio = user_profile.get('portfolio', '')
        summary = user_profile.get('summary', '')
        skills = user_profile.get('skills', [])
        work_experience = user_profile.get('work_experience', [])
        education = user_profile.get('education', [])
        extra_activities = user_profile.get('extra_activities', [])
        leadership = user_profile.get('leadership', [])
        certifications = user_profile.get('certifications', [])
        projects = user_profile.get('projects', [])
        
        # Build profile text
        profile_text = f"Name: {full_name}\nEmail: {email}\nPhone: {phone}\nLocation: {location}\nLinkedIn: {linkedin}\nGitHub: {github}\nPortfolio: {portfolio}\n\nSummary: {summary}\n\nSkills: {', '.join(skills) if skills else 'N/A'}\n"
        
        profile_text += "\n=== WORK EXPERIENCE ===\n"
        for exp in work_experience:
            profile_text += f"• {exp.get('title')} at {exp.get('company')} ({exp.get('start_date')} - {exp.get('end_date', 'Present')})\n  {exp.get('description', '')}\n"
        
        profile_text += "\n=== EDUCATION ===\n"
        for edu in education:
            profile_text += f"• {edu.get('degree')} - {edu.get('institution')} ({edu.get('start_date')} - {edu.get('end_date')})\n"
        
        profile_text += "\n=== PROJECTS (Select relevant ones for JD) ===\n"
        for proj in projects:
            profile_text += f"• {proj.get('name')}: {proj.get('description')} | Tech: {proj.get('technologies')} | URL: {proj.get('url', 'N/A')}\n"
        
        if certifications:
            profile_text += "\n=== CERTIFICATIONS ===\n"
            for cert in certifications:
                profile_text += f"• {cert.get('name')} - {cert.get('issuer')} ({cert.get('date')})\n"
        
        if extra_activities:
            profile_text += "\n=== EXTRA-CURRICULAR ACTIVITIES ===\n"
            for act in extra_activities:
                if isinstance(act, dict):
                    profile_text += f"• {act.get('title', '')} - {act.get('description', '')}\n"
                else:
                    profile_text += f"• {act}\n"
        
        if leadership:
            profile_text += "\n=== LEADERSHIP ===\n"
            for lead in leadership:
                if isinstance(lead, dict):
                    profile_text += f"• {lead.get('title', '')} - {lead.get('description', '')}\n"
                else:
                    profile_text += f"• {lead}\n"
        
        prompt = f"""You are a TOP resume writer. Create an ATS-optimized resume that reads like a human wrote it.

CANDIDATE PROFILE:
{profile_text}

JOB DESCRIPTION:
{job_description}

CRITICAL INSTRUCTIONS:
1. SELECT 2-3 MOST RELEVANT PROJECTS based on JD technologies
2. Write bullets like a human: "Built payment API handling $2M/month" NOT "Spearheaded implementation of comprehensive solution"
3. Include ALL work experience and education
4. Add metrics to every bullet point
5. Match JD keywords naturally

CANDIDATE PROFILE:
{profile_text}

JOB DESCRIPTION:
{job_description}

INSTRUCTIONS:
1. Create a resume that matches the job description keywords
2. Use action verbs and quantifiable achievements
3. Keep bullet points concise (1 line each)
4. Include ALL work experiences from the profile
5. Include ALL education entries from the profile
6. Organize skills by category matching the JD requirements

IMPORTANT RULES FOR BULLET POINTS:
- Start with strong action verbs: Built, Led, Developed, Implemented, Reduced, Increased, Managed, Created
- Include metrics where possible: percentages, dollar amounts, team sizes, time saved
- Keep each bullet to ONE line (max 15 words)
- Make bullets specific and achievement-focused, not task-focused

Return a JSON object with this EXACT structure (no markdown, no code blocks, just raw JSON):

{{
    "resume_data": {{
        "name": "{full_name}",
        "contact": {{
            "phone": "{phone}",
            "email": "{email}",
            "location": "{location}",
            "linkedin": "{linkedin}",
            "github": "{github}",
            "portfolio": "{portfolio}"
        }},
        "objective": "A 1-2 sentence professional summary tailored to the job",
        "education": [
            {{
                "degree": "Degree Name",
                "institution": "University Name",
                "date": "Year or Date Range",
                "location": "City, State",
                "coursework": "Relevant courses if applicable",
                "gpa": "GPA if provided"
            }}
        ],
        "skills": {{
            "technical_skills": ["skill1", "skill2"],
            "soft_skills": ["skill1", "skill2"],
            "tools": ["tool1", "tool2"],
            "languages": ["lang1", "lang2"]
        }},
        "experience": [
            {{
                "title": "Job Title",
                "company": "Company Name",
                "location": "City, State",
                "start_date": "Month Year",
                "end_date": "Month Year or Present",
                "bullets": [
                    "Achievement bullet 1 with metric",
                    "Achievement bullet 2 with metric",
                    "Achievement bullet 3 with metric"
                ]
            }}
        ],
        "projects": [
            {{
                "name": "Project Name",
                "technologies": "Tech stack used",
                "description": "One line description with impact",
                "url": "URL if available"
            }}
        ],
        "certifications": [
            {{
                "name": "Certification Name",
                "issuer": "Issuing Organization",
                "date": "Year"
            }}
        ],
        "extra_activities": [
            "Activity or achievement"
        ],
        "leadership": [
            "Leadership role or achievement"
        ]
    }},
    "keywords_used": ["keyword1", "keyword2"],
    "skills_from_profile": ["skills from candidate profile"],
    "skills_added_by_ai": ["skills added to match JD"],
    "suggestions_for_profile": [
        {{"type": "skill", "value": "skill name", "reason": "why add this"}}
    ],
    "ats_score_estimate": 85,
    "optimization_notes": ["what was optimized"]
}}

CRITICAL: 
- Include ALL work experiences from the profile (do not skip any)
- Include ALL education entries from the profile
- Generate 3-5 bullet points per job experience
- Make bullets achievement-focused with metrics
- Return ONLY valid JSON, no markdown formatting"""
        
        try:
            response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            raise RuntimeError(f"Failed to generate ATS resume: {e}")


# Singleton instance
rag_service = RAGService()
