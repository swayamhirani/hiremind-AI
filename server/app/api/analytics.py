"""Analytics API routes — dashboard stats, leaderboard, daily challenge."""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.db.database import db
from app.services.ml_service import predict_readiness_score

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard")
async def get_dashboard(current_user=Depends(get_current_user)):
    user = current_user
    analytics = await db.analytics.find_one({"userId": user["_id"]})

    score_history = []
    weak_topics = []
    strong_skills = []
    interviews_by_role = {}

    if analytics:
        score_history = analytics.get("scoreHistory", [])[-30:]
        interviews_by_role = analytics.get("interviewsByRole", {})

    # Get latest resume stats
    latest_resume = await db.resumes.find_one({"userId": user["_id"]}, sort=[("createdAt", -1)])
    ats_score = latest_resume.get("atsScore", 0) if latest_resume else 0
    missing_skills = latest_resume.get("missingSkills", []) if latest_resume else []
    extracted_skills = latest_resume.get("extractedSkills", []) if latest_resume else []

    # Compute readiness score using ML
    readiness = predict_readiness_score(
        avg_interview_score=user.get("avgScore", 0),
        ats_score=ats_score,
        tfidf_score=60.0,
        interviews_completed=user.get("totalInterviews", 0),
        streak=user.get("streak", 0),
    )

    # Weak topics from low-scoring answers
    cursor = db.interviews.find({"userId": user["_id"], "status": "completed"}).sort("completedAt", -1).limit(5)
    low_score_topics = []
    async for iv in cursor:
        for ans in iv.get("answers", []):
            if ans.get("overallScore", 100) < 60:
                low_score_topics.append(iv.get("role", "General"))

    # Recent activity for streak calculation
    recent_interviews = await db.interviews.count_documents({
        "userId": user["_id"],
        "status": "completed",
        "completedAt": {"$gte": datetime.utcnow() - timedelta(days=7)}
    })

    return {
        "totalInterviews": user.get("totalInterviews", 0),
        "avgScore": user.get("avgScore", 0.0),
        "streak": user.get("streak", 0),
        "atsScore": ats_score,
        "readinessScore": readiness,
        "scoreHistory": score_history,
        "interviewsByRole": interviews_by_role,
        "weakTopics": list(set(low_score_topics))[:5] or missing_skills[:3],
        "strongSkills": extracted_skills[:6],
        "recentInterviews": recent_interviews,
        "improvementRate": _calc_improvement(score_history),
    }

def _calc_improvement(score_history: list) -> float:
    if len(score_history) < 2:
        return 0.0
    first_half = score_history[:len(score_history)//2]
    second_half = score_history[len(score_history)//2:]
    avg_first = sum(s["score"] for s in first_half) / len(first_half)
    avg_second = sum(s["score"] for s in second_half) / len(second_half)
    return round(avg_second - avg_first, 1)

@router.get("/leaderboard")
async def get_leaderboard():
    """Top 20 users by average interview score."""
    cursor = db.users.find(
        {"totalInterviews": {"$gte": 1}},
        {"name": 1, "avgScore": 1, "totalInterviews": 1, "streak": 1}
    ).sort("avgScore", -1).limit(20)
    board = []
    rank = 1
    async for u in cursor:
        board.append({
            "rank": rank, "name": u["name"],
            "avgScore": u.get("avgScore", 0),
            "totalInterviews": u.get("totalInterviews", 0),
            "streak": u.get("streak", 0),
        })
        rank += 1
    return {"leaderboard": board}

@router.get("/daily-challenge")
async def get_daily_challenge(current_user=Depends(get_current_user)):
    """Return today's daily challenge question."""
    today = datetime.utcnow().strftime("%Y-%m-%d")
    challenge = await db.question_bank.find_one({"dailyDate": today})
    if not challenge:
        # Pick a random question and mark it as today's
        challenge = await db.question_bank.find_one({})
        if challenge:
            await db.question_bank.update_one({"_id": challenge["_id"]}, {"$set": {"dailyDate": today}})
        else:
            return {
                "question": "Explain the concept of time complexity and provide an example.",
                "role": "General", "difficulty": "medium", "date": today
            }
    return {
        "question": challenge.get("question", ""),
        "role": challenge.get("role", "General"),
        "difficulty": challenge.get("difficulty", "medium"),
        "date": today,
    }

@router.post("/daily-challenge/submit")
async def submit_daily_challenge(data: dict, current_user=Depends(get_current_user)):
    from app.services.ai_service import evaluate_answer
    question = data.get("question", "")
    answer = data.get("answer", "")
    result = await evaluate_answer(question, answer, "General")
    return result
