"""Admin API routes — user management, question bank, audit logs, exports."""
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
import io, csv

from app.core.security import get_admin_user
from app.db.database import db

router = APIRouter(prefix="/admin", tags=["Admin"])

async def _log_action(admin_id: str, action: str, details: dict = None):
    await db.admin_logs.insert_one({
        "_id": str(uuid.uuid4()),
        "adminId": admin_id,
        "action": action,
        "details": details or {},
        "createdAt": datetime.utcnow(),
    })

@router.get("/stats")
async def admin_stats(admin=Depends(get_admin_user)):
    total_users = await db.users.count_documents({})
    total_interviews = await db.interviews.count_documents({"status": "completed"})
    total_resumes = await db.resumes.count_documents({})
    active_today = await db.users.count_documents(
        {"lastActive": {"$gte": datetime.utcnow().replace(hour=0, minute=0, second=0)}}
    )
    return {
        "totalUsers": total_users,
        "totalInterviews": total_interviews,
        "totalResumes": total_resumes,
        "activeToday": active_today,
    }

@router.get("/users")
async def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100),
    search: str = Query(None),
    admin=Depends(get_admin_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
        ]
    skip = (page - 1) * limit
    cursor = db.users.find(query, {"password": 0, "resetToken": 0}).sort("createdAt", -1).skip(skip).limit(limit)
    users = []
    async for u in cursor:
        u["id"] = u.pop("_id")
        u["createdAt"] = u["createdAt"].isoformat()
        if u.get("lastActive"):
            u["lastActive"] = u["lastActive"].isoformat()
        users.append(u)
    total = await db.users.count_documents(query)
    return {"users": users, "total": total, "page": page, "pages": -(-total // limit)}

@router.put("/users/{user_id}/role")
async def change_user_role(user_id: str, data: dict, admin=Depends(get_admin_user)):
    new_role = data.get("role")
    if new_role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="Invalid role")
    await db.users.update_one({"_id": user_id}, {"$set": {"role": new_role}})
    await _log_action(admin["_id"], "CHANGE_ROLE", {"userId": user_id, "newRole": new_role})
    return {"message": "Role updated"}

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin=Depends(get_admin_user)):
    await db.users.delete_one({"_id": user_id})
    await db.interviews.delete_many({"userId": user_id})
    await db.resumes.delete_many({"userId": user_id})
    await _log_action(admin["_id"], "DELETE_USER", {"userId": user_id})
    return {"message": "User deleted"}

@router.get("/question-bank")
async def get_questions(
    role: str = Query(None),
    difficulty: str = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100),
    admin=Depends(get_admin_user)
):
    query = {}
    if role:
        query["role"] = role
    if difficulty:
        query["difficulty"] = difficulty
    skip = (page - 1) * limit
    cursor = db.question_bank.find(query).skip(skip).limit(limit)
    questions = []
    async for q in cursor:
        q["id"] = q.pop("_id")
        questions.append(q)
    total = await db.question_bank.count_documents(query)
    return {"questions": questions, "total": total}

@router.post("/question-bank")
async def add_question(data: dict, admin=Depends(get_admin_user)):
    q_id = str(uuid.uuid4())
    doc = {
        "_id": q_id, "question": data["question"],
        "role": data.get("role", "General"), "difficulty": data.get("difficulty", "medium"),
        "category": data.get("category", "Technical"),
        "createdAt": datetime.utcnow(), "createdBy": admin["_id"],
    }
    await db.question_bank.insert_one(doc)
    await _log_action(admin["_id"], "ADD_QUESTION", {"questionId": q_id})
    return {"id": q_id, "message": "Question added"}

@router.delete("/question-bank/{q_id}")
async def delete_question(q_id: str, admin=Depends(get_admin_user)):
    await db.question_bank.delete_one({"_id": q_id})
    await _log_action(admin["_id"], "DELETE_QUESTION", {"questionId": q_id})
    return {"message": "Question deleted"}

@router.get("/audit-logs")
async def get_audit_logs(
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100),
    admin=Depends(get_admin_user)
):
    skip = (page - 1) * limit
    cursor = db.admin_logs.find().sort("createdAt", -1).skip(skip).limit(limit)
    logs = []
    async for log in cursor:
        log["id"] = log.pop("_id")
        log["createdAt"] = log["createdAt"].isoformat()
        logs.append(log)
    total = await db.admin_logs.count_documents({})
    return {"logs": logs, "total": total}

@router.get("/export/users/csv")
async def export_users_csv(admin=Depends(get_admin_user)):
    cursor = db.users.find({}, {"password": 0, "resetToken": 0})
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["ID", "Name", "Email", "Role", "Total Interviews", "Avg Score", "Streak", "Created At"])
    async for u in cursor:
        writer.writerow([u["_id"], u["name"], u["email"], u.get("role", "user"),
                         u.get("totalInterviews", 0), u.get("avgScore", 0),
                         u.get("streak", 0), str(u.get("createdAt", ""))[:10]])
    await _log_action(admin["_id"], "EXPORT_USERS_CSV", {})
    return StreamingResponse(io.BytesIO(buffer.getvalue().encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=users_export.csv"})

@router.post("/question-bank/seed")
async def seed_question_bank(admin=Depends(get_admin_user)):
    """Seed the DB with company interview packs."""
    questions = _get_company_packs()
    for q in questions:
        existing = await db.question_bank.find_one({"question": q["question"]})
        if not existing:
            q["_id"] = str(uuid.uuid4())
            q["createdAt"] = datetime.utcnow()
            await db.question_bank.insert_one(q)
    await _log_action(admin["_id"], "SEED_QUESTION_BANK", {"count": len(questions)})
    return {"message": f"Seeded {len(questions)} questions"}

def _get_company_packs():
    return [
        # Google
        {"question": "Design a URL shortener like bit.ly.", "role": "Full Stack Developer", "difficulty": "hard", "company": "Google", "category": "System Design"},
        {"question": "Implement an LRU cache.", "role": "Python Developer", "difficulty": "medium", "company": "Google", "category": "Data Structures"},
        {"question": "Explain how Google's PageRank algorithm works.", "role": "Data Scientist", "difficulty": "hard", "company": "Google", "category": "ML"},
        # Amazon
        {"question": "Tell me about a time you failed. What did you learn?", "role": "General", "difficulty": "medium", "company": "Amazon", "category": "Leadership Principles"},
        {"question": "Design Amazon's recommendation system.", "role": "Data Scientist", "difficulty": "hard", "company": "Amazon", "category": "ML"},
        {"question": "How would you design a distributed job scheduler?", "role": "Full Stack Developer", "difficulty": "hard", "company": "Amazon", "category": "System Design"},
        # TCS
        {"question": "What is the difference between process and thread?", "role": "Python Developer", "difficulty": "easy", "company": "TCS", "category": "OS"},
        {"question": "Explain ACID properties in databases.", "role": "Full Stack Developer", "difficulty": "medium", "company": "TCS", "category": "Database"},
        {"question": "What is normalization in DBMS?", "role": "Full Stack Developer", "difficulty": "easy", "company": "TCS", "category": "Database"},
        # Infosys
        {"question": "Explain the REST architectural constraints.", "role": "Full Stack Developer", "difficulty": "medium", "company": "Infosys", "category": "API"},
        {"question": "What are design patterns? Name five commonly used ones.", "role": "Python Developer", "difficulty": "medium", "company": "Infosys", "category": "Architecture"},
        {"question": "How does agile methodology work?", "role": "General", "difficulty": "easy", "company": "Infosys", "category": "Agile"},
    ]
