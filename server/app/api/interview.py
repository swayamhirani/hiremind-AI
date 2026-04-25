"""Interview API routes — create session, submit answers, results, history."""
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.responses import StreamingResponse
import io

from app.core.security import get_current_user
from app.db.database import db
from app.models.interview import InterviewCreate, AnswerSubmit
from app.services.ai_service import generate_interview_questions, evaluate_answer
from app.services.ml_service import analyze_answer_sentiment
from app.services.email_service import send_interview_report_email
from app.services.report_service import generate_interview_csv

router = APIRouter(prefix="/interview", tags=["Interview"])

def _final_answer_score(relevance: float, confidence: float, technical: float, communication: float) -> float:
    score = relevance * 0.4 + technical * 0.35 + communication * 0.15 + confidence * 0.10
    if relevance < 15:
        score = min(score, 12)
    elif relevance < 30:
        score = min(score, 35)
    elif relevance < 45:
        score = min(score, 55)
    return round(max(0, min(100, score)), 1)

@router.post("/create")
async def create_interview(data: InterviewCreate, current_user=Depends(get_current_user)):
    """Create a new interview session and generate questions."""
    questions = await generate_interview_questions(
        data.role, data.difficulty, data.questionCount, data.company
    )
    session_id = str(uuid.uuid4())
    session = {
        "_id": session_id,
        "userId": current_user["_id"],
        "role": data.role,
        "difficulty": data.difficulty,
        "company": data.company,
        "questions": questions,
        "answers": [],
        "status": "active",
        "createdAt": datetime.utcnow(),
    }
    await db.interviews.insert_one(session)
    return {"id": session_id, "role": data.role, "difficulty": data.difficulty,
            "questions": questions, "createdAt": session["createdAt"].isoformat()}

@router.post("/submit-answer")
async def submit_answer(data: AnswerSubmit, current_user=Depends(get_current_user)):
    """Submit and evaluate a single answer using AI + ML."""
    session = await db.interviews.find_one({"_id": data.interviewId, "userId": current_user["_id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    if session["status"] != "active":
        raise HTTPException(status_code=400, detail="Interview already completed")

    # AI evaluation
    ai_eval = await evaluate_answer(data.question, data.answer, session["role"])

    # ML sentiment analysis — blend into confidence score
    ml_sentiment = analyze_answer_sentiment(data.answer)
    blended_confidence = (ai_eval.get("confidenceScore", 70) * 0.6 + ml_sentiment["confidence"] * 0.4)
    relevance_score = ai_eval.get("relevanceScore", 0)
    technical_score = ai_eval.get("technicalScore", 0)
    communication_score = round((ai_eval.get("communicationScore", 70) * 0.7 + ml_sentiment["clarity"] * 0.3), 1)
    overall_score = min(
        ai_eval.get("overallScore", 0),
        _final_answer_score(relevance_score, blended_confidence, technical_score, communication_score),
    )

    result = {
        "question": data.question,
        "answer": data.answer,
        "relevanceScore": relevance_score,
        "confidenceScore": round(blended_confidence, 1),
        "technicalScore": technical_score,
        "communicationScore": communication_score,
        "overallScore": round(overall_score, 1),
        "betterAnswer": ai_eval.get("betterAnswer", ""),
        "feedback": ai_eval.get("feedback", ""),
        "mlSentiment": ml_sentiment,
    }

    await db.interviews.update_one(
        {"_id": data.interviewId},
        {"$push": {"answers": result}}
    )
    return result

@router.post("/{interview_id}/complete")
async def complete_interview(interview_id: str, current_user=Depends(get_current_user)):
    """Mark interview complete, compute final score, update user stats."""
    session = await db.interviews.find_one({"_id": interview_id, "userId": current_user["_id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Interview not found")

    answers = session.get("answers", [])
    if not answers:
        raise HTTPException(status_code=400, detail="No answers submitted")

    total_score = round(sum(a["overallScore"] for a in answers) / len(answers), 1)
    completed_at = datetime.utcnow()
    duration = int((completed_at - session["createdAt"]).total_seconds() // 60)

    await db.interviews.update_one(
        {"_id": interview_id},
        {"$set": {"status": "completed", "totalScore": total_score,
                  "completedAt": completed_at, "duration": duration}}
    )

    # Update user stats
    user = current_user
    total_iv = user.get("totalInterviews", 0) + 1
    old_avg = user.get("avgScore", 0.0)
    new_avg = round(((old_avg * (total_iv - 1)) + total_score) / total_iv, 1)

    # Update streak
    last_active = user.get("lastActive")
    streak = user.get("streak", 0)
    today = datetime.utcnow().date()
    if last_active and (today - last_active.date()).days == 1:
        streak += 1
    elif last_active and (today - last_active.date()).days > 1:
        streak = 1
    else:
        streak = max(1, streak)

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"totalInterviews": total_iv, "avgScore": new_avg,
                  "streak": streak, "lastActive": completed_at}}
    )

    # Update analytics
    await db.analytics.update_one(
        {"userId": current_user["_id"]},
        {"$push": {"scoreHistory": {"date": completed_at.strftime("%Y-%m-%d"),
                                    "score": total_score, "role": session["role"]}},
         "$inc": {f"interviewsByRole.{session['role']}": 1},
         "$set": {"updatedAt": completed_at}},
        upsert=True
    )

    # Send email report
    await send_interview_report_email(user["email"], user["name"], total_score, session["role"])

    return {"id": interview_id, "totalScore": total_score, "duration": duration,
            "completedAt": completed_at.isoformat(), "questionScores": answers}

@router.get("/history")
async def get_interview_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, le=50),
    role: str = Query(None),
    current_user=Depends(get_current_user)
):
    query = {"userId": current_user["_id"], "status": "completed"}
    if role:
        query["role"] = role
    skip = (page - 1) * limit
    cursor = db.interviews.find(query).sort("completedAt", -1).skip(skip).limit(limit)
    interviews = []
    async for iv in cursor:
        interviews.append({
            "id": iv["_id"], "role": iv["role"], "difficulty": iv["difficulty"],
            "totalScore": iv.get("totalScore", 0), "duration": iv.get("duration", 0),
            "questionCount": len(iv.get("questions", [])),
            "completedAt": iv.get("completedAt", iv["createdAt"]).isoformat(),
        })
    total = await db.interviews.count_documents(query)
    return {"interviews": interviews, "total": total, "page": page, "pages": -(-total // limit)}

@router.get("/history/export/csv")
async def export_history_csv(current_user=Depends(get_current_user)):
    cursor = db.interviews.find({"userId": current_user["_id"], "status": "completed"}).sort("completedAt", -1)
    interviews = [iv async for iv in cursor]
    csv_bytes = generate_interview_csv(interviews)
    return StreamingResponse(io.BytesIO(csv_bytes), media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=interview_history.csv"})

@router.get("/{interview_id}")
async def get_interview(interview_id: str, current_user=Depends(get_current_user)):
    iv = await db.interviews.find_one({"_id": interview_id, "userId": current_user["_id"]})
    if not iv:
        raise HTTPException(status_code=404, detail="Interview not found")
    iv["id"] = iv.pop("_id")
    iv["createdAt"] = iv["createdAt"].isoformat()
    if iv.get("completedAt"):
        iv["completedAt"] = iv["completedAt"].isoformat()
    return iv
