"""Roadmap API routes — generate and manage learning roadmaps."""
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends
from app.core.security import get_current_user
from app.db.database import db
from app.models.roadmap import RoadmapRequest
from app.services.ai_service import generate_roadmap, detect_skill_gaps
from app.services.ml_service import recommend_resources

router = APIRouter(prefix="/roadmap", tags=["Roadmap"])

@router.post("/generate")
async def generate_user_roadmap(data: RoadmapRequest, current_user=Depends(get_current_user)):
    """Generate a personalized roadmap using AI + user's resume/interview history."""
    # Fetch latest resume for skill gap context
    latest_resume = await db.resumes.find_one(
        {"userId": current_user["_id"]}, sort=[("createdAt", -1)]
    )
    missing_skills = latest_resume.get("missingSkills", []) if latest_resume else []

    roadmap_data = await generate_roadmap(data.role, data.currentLevel, data.weeklyHours, missing_skills)
    resources = recommend_resources(roadmap_data.get("missingSkills", []))

    roadmap_id = str(uuid.uuid4())
    doc = {
        "_id": roadmap_id,
        "userId": current_user["_id"],
        "role": data.role,
        "currentLevel": data.currentLevel,
        "weeklyHours": data.weeklyHours,
        "weeklyPlan": roadmap_data.get("weeklyPlan", []),
        "totalWeeks": roadmap_data.get("totalWeeks", 8),
        "missingSkills": roadmap_data.get("missingSkills", []),
        "suggestedProjects": roadmap_data.get("suggestedProjects", []),
        "resources": resources,
        "createdAt": datetime.utcnow(),
    }
    await db.roadmaps.insert_one(doc)
    doc["id"] = doc.pop("_id")
    doc["createdAt"] = doc["createdAt"].isoformat()
    return doc

@router.get("/my-roadmaps")
async def get_my_roadmaps(current_user=Depends(get_current_user)):
    cursor = db.roadmaps.find({"userId": current_user["_id"]}).sort("createdAt", -1)
    roadmaps = []
    async for r in cursor:
        roadmaps.append({
            "id": r["_id"], "role": r["role"], "currentLevel": r["currentLevel"],
            "totalWeeks": r["totalWeeks"], "createdAt": r["createdAt"].isoformat(),
        })
    return {"roadmaps": roadmaps}

@router.get("/{roadmap_id}")
async def get_roadmap(roadmap_id: str, current_user=Depends(get_current_user)):
    r = await db.roadmaps.find_one({"_id": roadmap_id, "userId": current_user["_id"]})
    if not r:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    r["id"] = r.pop("_id")
    r["createdAt"] = r["createdAt"].isoformat()
    return r

@router.get("/skill-gap/detect")
async def detect_gaps(current_user=Depends(get_current_user)):
    """Detect skill gaps from resume + interview history."""
    latest_resume = await db.resumes.find_one(
        {"userId": current_user["_id"]}, sort=[("createdAt", -1)]
    )
    resume_text = latest_resume.get("rawText", "") if latest_resume else ""
    cursor = db.interviews.find({"userId": current_user["_id"], "status": "completed"}).limit(10)
    history = [iv async for iv in cursor]
    target_role = latest_resume.get("role", "Software Developer") if latest_resume else "Software Developer"

    gaps = await detect_skill_gaps(resume_text, history, target_role)
    resources = recommend_resources(gaps.get("missingSkills", []))
    gaps["resources"] = resources
    return gaps
