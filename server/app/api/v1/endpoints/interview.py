"""
WebSocket endpoint for AI Mock Interview
Real-time video analysis with Gemini for cheating detection
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from pydantic import BaseModel
from typing import Optional, Dict, List
import json
import asyncio
import uuid

from app.services.interview_service import interview_service, InterviewSession
from app.core.security import get_current_user

router = APIRouter()


class StartInterviewRequest(BaseModel):
    job_description: str
    user_name: Optional[str] = None


# Store session metadata
session_metadata: Dict[str, Dict] = {}


@router.post("/start")
async def start_interview(
    request: StartInterviewRequest,
    current_user: dict = Depends(get_current_user)
):
    """Initialize a new interview session."""
    if not interview_service.enabled:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Interview service not available. Missing API key."
        )
    
    session_id = str(uuid.uuid4())
    
    # Create session
    session = interview_service.create_session(session_id, request.job_description)
    
    # Get opening message
    opening = await session.start_interview()
    
    # Store metadata
    session_metadata[session_id] = {
        "job_description": request.job_description,
        "user_id": current_user["user_id"],
        "status": "active"
    }
    
    return {
        "session_id": session_id,
        "message": opening,
        "status": "started",
        "websocket_url": f"/api/v1/interview/ws/{session_id}"
    }


@router.websocket("/ws/{session_id}")
async def interview_websocket(websocket: WebSocket, session_id: str):
    """
    WebSocket for real-time interview with video analysis.
    
    Client sends:
    - {"type": "text", "content": "message"} - Candidate's response
    - {"type": "video", "data": "<base64>"} - Video frame for analysis
    - {"type": "end"} - End the interview
    
    Server sends:
    - {"type": "connected"} - Connection established
    - {"type": "response", "message": "...", "question_number": N} - AI response
    - {"type": "warning", "message": "...", "count": N} - Cheating warning
    - {"type": "video_ok"} - Video frame analyzed, no issues
    - {"type": "complete", "feedback": {...}} - Interview ended
    - {"type": "error", "message": "..."} - Error
    """
    await websocket.accept()
    
    session = interview_service.get_session(session_id)
    if not session:
        await websocket.send_json({"type": "error", "message": "Session not found"})
        await websocket.close()
        return
    
    await websocket.send_json({
        "type": "connected",
        "session_id": session_id,
        "message": "Connected to interview session"
    })
    
    # Track video analysis timing
    last_video_analysis = 0
    video_analysis_interval = 3  # Analyze every 3 seconds
    
    try:
        while session.is_active:
            try:
                # Wait for message with timeout
                data = await asyncio.wait_for(
                    websocket.receive_json(),
                    timeout=60.0
                )
            except asyncio.TimeoutError:
                await websocket.send_json({
                    "type": "ping",
                    "message": "Are you still there?"
                })
                continue
            
            msg_type = data.get("type", "")
            
            if msg_type == "text":
                # Process candidate's response
                content = data.get("content", "").strip()
                if content:
                    result = await session.process_response(content)
                    
                    if result.get("is_complete"):
                        feedback = session.get_feedback()
                        await websocket.send_json({
                            "type": "complete",
                            "message": result["message"],
                            "feedback": feedback
                        })
                        break
                    else:
                        await websocket.send_json({
                            "type": "response",
                            "message": result["message"],
                            "question_number": result.get("question_number", 1),
                            "warning_count": result.get("warning_count", 0)
                        })
            
            elif msg_type == "video":
                # Analyze video frame (throttled)
                import time
                current_time = time.time()
                
                if current_time - last_video_analysis >= video_analysis_interval:
                    last_video_analysis = current_time
                    frame_data = data.get("data", "")
                    
                    if frame_data:
                        analysis = await session.analyze_video_frame(frame_data)
                        
                        if analysis.get("warning"):
                            await websocket.send_json({
                                "type": "warning",
                                "message": analysis.get("message", "Suspicious behavior detected"),
                                "count": analysis.get("warning_count", 0)
                            })
                        else:
                            await websocket.send_json({"type": "video_ok"})
            
            elif msg_type == "end":
                session.is_active = False
                feedback = session.get_feedback()
                await websocket.send_json({
                    "type": "complete",
                    "message": "Interview ended",
                    "feedback": feedback
                })
                break
    
    except WebSocketDisconnect:
        print(f"Client disconnected: {session_id}")
    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.send_json({"type": "error", "message": str(e)})
        except:
            pass
    finally:
        # Update metadata
        if session_id in session_metadata:
            session_metadata[session_id]["status"] = "completed"
        
        # Cleanup after delay
        asyncio.create_task(cleanup_session(session_id))


async def cleanup_session(session_id: str, delay: int = 300):
    """Clean up session after delay."""
    await asyncio.sleep(delay)
    interview_service.close_session(session_id)
    if session_id in session_metadata:
        del session_metadata[session_id]


@router.post("/respond")
async def respond_to_interview(
    session_id: str,
    message: str,
    current_user: dict = Depends(get_current_user)
):
    """HTTP endpoint for sending responses (fallback if WebSocket unavailable)."""
    session = interview_service.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    result = await session.process_response(message)
    
    if result.get("is_complete"):
        return {
            "status": "completed",
            "message": result["message"],
            "feedback": session.get_feedback()
        }
    
    return {
        "status": "ongoing",
        "message": result["message"],
        "question_number": result.get("question_number", 1)
    }


@router.post("/end/{session_id}")
async def end_interview(
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    """End an interview and get feedback."""
    session = interview_service.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.is_active = False
    feedback = session.get_feedback()
    
    # Schedule cleanup
    asyncio.create_task(cleanup_session(session_id, 60))
    
    return {
        "status": "completed",
        "feedback": feedback
    }


@router.get("/session/{session_id}")
async def get_session_status(
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get session status."""
    session = interview_service.get_session(session_id)
    metadata = session_metadata.get(session_id, {})
    
    return {
        "session_id": session_id,
        "exists": session is not None,
        "is_active": session.is_active if session else False,
        "warning_count": session.warning_count if session else 0,
        "question_count": session.question_count if session else 0,
        "status": metadata.get("status", "unknown")
    }
