"""
AI Mock Interview Service using Gemini
Supports real-time video/audio analysis for interview simulation
"""
import asyncio
import base64
import json
from typing import Optional, Dict, Any, List, Callable
import google.generativeai as genai
from app.core.config import settings


class InterviewSession:
    """Manages an interview session with video analysis."""
    
    def __init__(self, api_key: str, job_description: str):
        self.api_key = api_key
        self.job_description = job_description
        self.conversation_history: List[Dict] = []
        self.warning_count = 0
        self.is_active = True
        self.question_count = 0
        self.last_video_analysis = None
        
        # Configure Gemini
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
        self.vision_model = genai.GenerativeModel('gemini-2.0-flash-exp')
        
    def _create_system_prompt(self) -> str:
        """Create the system prompt for the AI interviewer."""
        return f"""You are an expert AI interviewer conducting a job interview.

JOB DESCRIPTION:
{self.job_description}

INSTRUCTIONS:
1. Act as a professional interviewer
2. Ask relevant technical and behavioral questions
3. Keep responses SHORT (2-3 sentences max)
4. After each answer, briefly acknowledge and ask the next question
5. Mix technical questions with behavioral ones
6. Be professional but friendly
7. After 5-6 questions, wrap up professionally

Current question number: {self.question_count + 1}
"""

    async def start_interview(self) -> str:
        """Start the interview with an opening message."""
        prompt = self._create_system_prompt() + """

Start the interview now. Introduce yourself briefly as the AI interviewer and ask your first question.
Keep it natural and conversational."""

        try:
            response = self.model.generate_content(prompt)
            opening = response.text
            self.conversation_history.append({
                "role": "assistant",
                "content": opening
            })
            return opening
        except Exception as e:
            print(f"Error starting interview: {e}")
            return "Hello! I'm your AI interviewer today. Let's begin - can you tell me about yourself and why you're interested in this position?"

    async def process_response(self, candidate_message: str) -> Dict[str, Any]:
        """Process candidate's response and generate next question."""
        self.conversation_history.append({
            "role": "user",
            "content": candidate_message
        })
        self.question_count += 1
        
        # Check if interview should end
        if self.question_count >= 6:
            self.is_active = False
            return {
                "message": "Thank you for your time today. The interview is now complete. You'll receive your feedback shortly.",
                "is_complete": True,
                "warning_count": self.warning_count
            }
        
        # Build conversation context
        conversation_text = "\n".join([
            f"{'Interviewer' if h['role'] == 'assistant' else 'Candidate'}: {h['content']}"
            for h in self.conversation_history[-6:]  # Last 6 exchanges
        ])
        
        prompt = f"""{self._create_system_prompt()}

CONVERSATION SO FAR:
{conversation_text}

The candidate just responded. Briefly acknowledge their answer (1 sentence) and ask your next interview question.
Keep it natural and conversational. Don't repeat questions already asked."""

        try:
            response = self.model.generate_content(prompt)
            interviewer_response = response.text
            
            self.conversation_history.append({
                "role": "assistant",
                "content": interviewer_response
            })
            
            return {
                "message": interviewer_response,
                "is_complete": False,
                "question_number": self.question_count + 1,
                "warning_count": self.warning_count
            }
        except Exception as e:
            print(f"Error generating response: {e}")
            return {
                "message": "That's interesting. Can you tell me more about a challenging project you've worked on?",
                "is_complete": False,
                "question_number": self.question_count + 1,
                "warning_count": self.warning_count
            }

    async def analyze_video_frame(self, frame_base64: str) -> Dict[str, Any]:
        """Analyze a video frame for suspicious behavior."""
        try:
            image_data = base64.b64decode(frame_base64)
            
            prompt = """Analyze this interview candidate's video frame. Look for:
1. Is the person looking at the camera? (yes/no)
2. Are they looking at another screen? (yes/no)
3. Is anyone else visible in the frame? (yes/no)
4. Overall assessment (normal/suspicious)

Respond in JSON format only:
{"looking_at_camera": true/false, "looking_elsewhere": true/false, "others_visible": true/false, "assessment": "normal/suspicious", "note": "brief note"}"""

            response = self.vision_model.generate_content([
                prompt,
                {"mime_type": "image/jpeg", "data": image_data}
            ])
            
            # Try to parse JSON response
            try:
                text = response.text.strip()
                if text.startswith("```"):
                    text = text.split("```")[1]
                    if text.startswith("json"):
                        text = text[4:]
                analysis = json.loads(text)
                
                # Check for suspicious behavior
                if analysis.get("assessment") == "suspicious" or \
                   analysis.get("looking_elsewhere") or \
                   analysis.get("others_visible"):
                    self.warning_count += 1
                    return {
                        "warning": True,
                        "warning_count": self.warning_count,
                        "message": analysis.get("note", "Suspicious behavior detected"),
                        "analysis": analysis
                    }
                
                self.last_video_analysis = analysis
                return {"warning": False, "analysis": analysis}
                
            except json.JSONDecodeError:
                return {"warning": False, "raw": response.text[:200]}
                
        except Exception as e:
            print(f"Error analyzing video: {e}")
            return {"error": str(e)}

    def get_feedback(self) -> Dict[str, Any]:
        """Generate final interview feedback."""
        candidate_responses = [h for h in self.conversation_history if h["role"] == "user"]
        
        # Calculate scores
        base_score = min(10, max(5, 7 + len(candidate_responses) - self.warning_count))
        integrity_score = max(1, 10 - (self.warning_count * 3))
        
        return {
            "overall_score": base_score,
            "communication_score": base_score,
            "technical_score": base_score - 1 if self.warning_count > 0 else base_score,
            "confidence_score": max(1, base_score - self.warning_count),
            "integrity_score": integrity_score,
            "warnings_issued": self.warning_count,
            "total_questions": self.question_count,
            "strengths": [
                "Completed the interview",
                "Engaged with questions" if len(candidate_responses) >= 3 else "Participated"
            ],
            "areas_to_improve": [
                "Maintain focus on camera" if self.warning_count > 0 else "Continue practicing",
                "Provide more detailed examples" if len(candidate_responses) < 4 else "Good detail level"
            ],
            "recommendations": [
                "Practice answering while maintaining eye contact",
                "Use the STAR method for behavioral questions",
                "Research the company before interviews"
            ],
            "summary": f"Interview completed with {len(candidate_responses)} responses. " +
                      (f"Note: {self.warning_count} warning(s) issued." if self.warning_count > 0 else "Good conduct.")
        }


class InterviewService:
    """Service for managing AI mock interviews."""
    
    def __init__(self):
        self.api_key = settings.GOOGLE_API_KEY
        self.enabled = bool(self.api_key)
        self.sessions: Dict[str, InterviewSession] = {}
        
        if self.enabled:
            print("✓ Interview Service initialized (Gemini 2.0 Flash)")
        else:
            print("⚠️ Interview Service disabled: Missing GOOGLE_API_KEY")
    
    def create_session(self, session_id: str, job_description: str) -> InterviewSession:
        """Create a new interview session."""
        session = InterviewSession(self.api_key, job_description)
        self.sessions[session_id] = session
        return session
    
    def get_session(self, session_id: str) -> Optional[InterviewSession]:
        """Get an existing session."""
        return self.sessions.get(session_id)
    
    def close_session(self, session_id: str):
        """Close and remove a session."""
        if session_id in self.sessions:
            del self.sessions[session_id]


# Singleton instance
interview_service = InterviewService()
