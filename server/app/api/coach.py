"""Career Coach chat API route."""
from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.db.database import db
from app.services.ai_service import career_coach_chat

router = APIRouter(prefix="/coach", tags=["Career Coach"])

@router.post("/chat")
async def chat_with_coach(data: dict, current_user=Depends(get_current_user)):
    message = data.get("message", "")
    history = data.get("history", [])
    user_context = {
        "targetRole": data.get("targetRole", "Software Developer"),
        "avgScore": current_user.get("avgScore", 0),
    }
    response = await career_coach_chat(message, history, user_context)
    return {"response": response}
