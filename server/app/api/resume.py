"""Resume API routes — upload, analyze, history, export."""
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form, Query
from fastapi.responses import StreamingResponse
import io
from typing import Optional, List

from app.core.security import get_current_user
from app.db.database import db
from app.services.file_parser import parse_file
from app.services.ai_service import analyze_resume
from app.services.ml_service import (
    compute_tfidf_similarity, compute_ats_score_ml, extract_skills_from_text
)
from app.services.report_service import generate_resume_pdf_report

router = APIRouter(prefix="/resume", tags=["Resume"])

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

@router.post("/upload")
async def upload_and_analyze(
    file: UploadFile = File(...),
    role: Optional[str] = Form(None),
    current_user=Depends(get_current_user)
):
    """Upload resume PDF/DOCX and run AI + ML analysis."""
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Max 10MB.")

    file_bytes = await file.read()
    text, error = parse_file(file_bytes, file.filename)
    if error:
        raise HTTPException(status_code=400, detail=error)

    # Run AI analysis (Gemini or mock)
    ai_result = await analyze_resume(text, role)

    # Run ML analysis (TF-IDF, ATS keyword)
    ml_ats = compute_ats_score_ml(text, role or "Python Developer")
    extracted_skills = extract_skills_from_text(text)

    # Blend AI + ML scores
    final_ats = (ai_result.get("atsScore", 70) * 0.6 + ml_ats * 0.4)

    resume_id = str(uuid.uuid4())
    doc = {
        "_id": resume_id,
        "userId": current_user["_id"],
        "filename": file.filename,
        "atsScore": round(final_ats, 1),
        "roleScore": ai_result.get("roleScore", 70),
        "grammarScore": ai_result.get("grammarScore", 80),
        "missingSkills": ai_result.get("missingSkills", []),
        "strengths": ai_result.get("strengths", []),
        "improvements": ai_result.get("improvements", []),
        "extractedSkills": extracted_skills,
        "rawText": text[:5000],  # Store truncated for privacy
        "role": role,
        "mlAtsScore": ml_ats,
        "createdAt": datetime.utcnow(),
    }
    await db.resumes.insert_one(doc)

    return {
        "id": resume_id,
        "filename": file.filename,
        "atsScore": doc["atsScore"],
        "roleScore": doc["roleScore"],
        "grammarScore": doc["grammarScore"],
        "missingSkills": doc["missingSkills"],
        "strengths": doc["strengths"],
        "improvements": doc["improvements"],
        "extractedSkills": extracted_skills,
        "role": role,
        "createdAt": doc["createdAt"].isoformat(),
    }

@router.get("/history")
async def get_resume_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, le=50),
    current_user=Depends(get_current_user)
):
    skip = (page - 1) * limit
    cursor = db.resumes.find({"userId": current_user["_id"]}).sort("createdAt", -1).skip(skip).limit(limit)
    resumes = []
    async for r in cursor:
        resumes.append({
            "id": r["_id"],
            "filename": r.get("filename", ""),
            "atsScore": r.get("atsScore", 0),
            "roleScore": r.get("roleScore", 0),
            "role": r.get("role"),
            "createdAt": r["createdAt"].isoformat(),
        })
    total = await db.resumes.count_documents({"userId": current_user["_id"]})
    return {"resumes": resumes, "total": total, "page": page, "pages": -(-total // limit)}

@router.get("/{resume_id}")
async def get_resume(resume_id: str, current_user=Depends(get_current_user)):
    r = await db.resumes.find_one({"_id": resume_id, "userId": current_user["_id"]})
    if not r:
        raise HTTPException(status_code=404, detail="Resume not found")
    r["id"] = r.pop("_id")
    r["createdAt"] = r["createdAt"].isoformat()
    return r

@router.get("/{resume_id}/export/pdf")
async def export_resume_pdf(resume_id: str, current_user=Depends(get_current_user)):
    r = await db.resumes.find_one({"_id": resume_id, "userId": current_user["_id"]})
    if not r:
        raise HTTPException(status_code=404, detail="Resume not found")
    pdf_bytes = generate_resume_pdf_report(r, r.get("filename", "resume"))
    if not pdf_bytes:
        raise HTTPException(status_code=500, detail="PDF generation failed")
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=hiremind_resume_report.pdf"}
    )

@router.delete("/{resume_id}")
async def delete_resume(resume_id: str, current_user=Depends(get_current_user)):
    result = await db.resumes.delete_one({"_id": resume_id, "userId": current_user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Resume not found")
    return {"message": "Resume deleted"}
