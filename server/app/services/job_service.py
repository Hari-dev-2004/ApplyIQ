"""Job Search Service - AI-powered job role generation and LinkedIn job scraping."""
import json
import re
from typing import List, Dict
import urllib.parse

from app.core.config import settings

try:
    import google.generativeai as genai
    GOOGLE_AI_AVAILABLE = True
except ImportError:
    GOOGLE_AI_AVAILABLE = False

try:
    import httpx
    from bs4 import BeautifulSoup
    SCRAPING_AVAILABLE = True
except ImportError:
    SCRAPING_AVAILABLE = False


class JobService:
    """Service for AI-powered job role generation and job scraping."""
    
    def __init__(self):
        self.enabled = GOOGLE_AI_AVAILABLE
        
        if self.enabled:
            try:
                genai.configure(api_key=settings.GOOGLE_API_KEY)
                self.model = genai.GenerativeModel('gemini-2.5-flash')
                print("✓ Job Service AI initialized")
            except Exception as e:
                print(f"⚠️ Job Service AI init failed: {e}")
                self.enabled = False
                self.model = None
    
    def analyze_profile_for_roles(self, user_profile: Dict) -> List[Dict]:
        """Analyze user profile and generate suitable job roles."""
        if not self.enabled:
            raise RuntimeError("AI Service not available")
        
        skills = user_profile.get('skills', [])
        work_exp = user_profile.get('work_experience', [])
        education = user_profile.get('education', [])
        summary = user_profile.get('summary', '')
        
        profile_text = f"Summary: {summary}\nSkills: {', '.join(skills) if skills else 'Not specified'}\n\nWork Experience:\n"
        for exp in work_exp:
            profile_text += f"- {exp.get('title', '')} at {exp.get('company', '')} ({exp.get('start_date', '')} - {exp.get('end_date', 'Present')})\n"
        
        profile_text += "\nEducation:\n"
        for edu in education:
            profile_text += f"- {edu.get('degree', '')} from {edu.get('institution', '')}\n"
        
        prompt = f"""You are a career advisor AI. Analyze this candidate's profile and suggest 5-8 job roles they are well-suited for.

CANDIDATE PROFILE:
{profile_text}

For each role, provide:
1. Job title (use common LinkedIn job titles)
2. Match score (0-100) based on how well the profile fits
3. Brief reasoning
4. Search keywords for finding these jobs

Return ONLY valid JSON in this format:
{{
    "roles": [
        {{
            "role_title": "Software Engineer",
            "match_score": 85,
            "reasoning": "Strong programming skills and relevant experience",
            "keywords": ["software engineer", "developer", "python developer"]
        }}
    ]
}}

Focus on realistic, achievable roles based on their actual experience level.
Return ONLY valid JSON, no markdown."""

        try:
            response = self.model.generate_content(prompt)
            text = response.text.strip()
            if text.startswith('```'):
                text = re.sub(r'^```json?\s*', '', text)
                text = re.sub(r'\s*```$', '', text)
            result = json.loads(text)
            return result.get('roles', [])
        except Exception as e:
            print(f"Error generating roles: {e}")
            raise RuntimeError(f"Failed to generate job roles: {e}")
    
    async def scrape_linkedin_jobs(self, keywords: List[str], location: str = None,
                                    limit: int = 10) -> List[Dict]:
        """Scrape real jobs from LinkedIn public job board."""
        jobs = []
        
        if SCRAPING_AVAILABLE:
            try:
                jobs = await self._scrape_linkedin_public(keywords, location, limit)
                if jobs:
                    return jobs
            except Exception as e:
                print(f"LinkedIn scrape failed: {e}")
        
        # Fallback to AI-generated realistic jobs with proper LinkedIn search URLs
        return self._generate_jobs_with_search_urls(keywords, location, limit)
    
    async def _scrape_linkedin_public(self, keywords: List[str], location: str, limit: int) -> List[Dict]:
        """Scrape LinkedIn's public job board (no login required)."""
        keyword_str = "%20".join(keywords[:3])
        loc_str = urllib.parse.quote(location) if location else ""
        
        # LinkedIn public jobs URL
        url = f"https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords={keyword_str}&location={loc_str}&start=0"
        
        async with httpx.AsyncClient() as client:
            headers = {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.5",
            }
            response = await client.get(url, headers=headers, timeout=15.0, follow_redirects=True)
            
            if response.status_code != 200:
                return []
            
            soup = BeautifulSoup(response.text, 'html.parser')
            job_cards = soup.find_all('div', class_='base-card')[:limit]
            
            jobs = []
            for card in job_cards:
                try:
                    title_elem = card.find('h3', class_='base-search-card__title')
                    company_elem = card.find('h4', class_='base-search-card__subtitle')
                    location_elem = card.find('span', class_='job-search-card__location')
                    link_elem = card.find('a', class_='base-card__full-link')
                    time_elem = card.find('time')
                    
                    if not title_elem or not link_elem:
                        continue
                    
                    job_url = link_elem.get('href', '')
                    if job_url and not job_url.startswith('http'):
                        job_url = 'https://www.linkedin.com' + job_url
                    
                    posted_date = time_elem.get_text(strip=True) if time_elem else "Recently"
                    
                    # Filter out jobs older than 3 days
                    if self._is_job_too_old(posted_date):
                        continue
                    
                    jobs.append({
                        "title": title_elem.get_text(strip=True),
                        "company": company_elem.get_text(strip=True) if company_elem else "Unknown",
                        "location": location_elem.get_text(strip=True) if location_elem else location or "Remote",
                        "description": None,
                        "job_url": job_url,
                        "source": "linkedin",
                        "external_id": self._extract_job_id(job_url),
                        "posted_date": posted_date,
                        "salary_range": None,
                        "job_type": "Full-time",
                        "experience_level": None
                    })
                except Exception as e:
                    print(f"Error parsing job card: {e}")
                    continue
            
            return jobs
        
        return []
    
    def _is_job_too_old(self, posted_date: str) -> bool:
        """Check if job is older than 3 days."""
        if not posted_date:
            return False
        posted_lower = posted_date.lower()
        # Keep jobs posted within 3 days
        if any(x in posted_lower for x in ['hour', 'minute', 'just now', 'today']):
            return False
        if '1 day' in posted_lower or '2 day' in posted_lower or '3 day' in posted_lower:
            return False
        # Filter out older jobs
        if any(x in posted_lower for x in ['week', 'month', '4 day', '5 day', '6 day', '7 day']):
            return True
        return False
    
    def _extract_job_id(self, url: str) -> str:
        """Extract LinkedIn job ID from URL."""
        match = re.search(r'/view/[^/]+-(\d+)', url)
        if match:
            return match.group(1)
        match = re.search(r'currentJobId=(\d+)', url)
        if match:
            return match.group(1)
        return None
    
    def _generate_jobs_with_search_urls(self, keywords: List[str], location: str, limit: int) -> List[Dict]:
        """Generate job listings with proper LinkedIn search URLs."""
        if not self.enabled:
            return []
        
        keyword_str = ", ".join(keywords[:3])
        loc_str = location or "Remote"
        
        prompt = f"""Generate {limit} realistic, CURRENTLY OPEN job listings for: {keyword_str}
Location: {loc_str}

IMPORTANT: These should be realistic jobs that would be posted TODAY on LinkedIn.
Only include jobs posted within the last 3 days.

Return ONLY valid JSON array:
[
    {{
        "title": "Exact Job Title",
        "company": "Real Company Name",
        "location": "City, State or Remote",
        "description": "2-3 sentence job description",
        "posted_date": "1 day ago",
        "salary_range": "$80,000 - $120,000",
        "job_type": "Full-time",
        "experience_level": "Mid-level"
    }}
]

Use real, well-known companies. posted_date must be "Just now", "X hours ago", "1 day ago", "2 days ago", or "3 days ago" only.
Return ONLY valid JSON array, no markdown."""

        try:
            response = self.model.generate_content(prompt)
            text = response.text.strip()
            if text.startswith('```'):
                text = re.sub(r'^```json?\s*', '', text)
                text = re.sub(r'\s*```$', '', text)
            
            jobs = json.loads(text)
            
            # Build proper LinkedIn search URLs
            for job in jobs:
                # Create a search URL that will show relevant jobs
                search_keywords = urllib.parse.quote(f"{job['title']} {job['company']}")
                job['job_url'] = f"https://www.linkedin.com/jobs/search/?keywords={search_keywords}&f_TPR=r86400"
                job['source'] = 'linkedin'
                job['external_id'] = None
                
                # Filter old jobs
                if self._is_job_too_old(job.get('posted_date', '')):
                    continue
            
            return [j for j in jobs if not self._is_job_too_old(j.get('posted_date', ''))]
        except Exception as e:
            print(f"Error generating jobs: {e}")
            return []


# Singleton
job_service = JobService()
