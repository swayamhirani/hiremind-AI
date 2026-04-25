from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ResumeAnalysis(BaseModel):
    userId: str
    filename: str
    atsScore: float
    roleScore: float
    grammarScore: float
    missingSkills: List[str]
    strengths: List[str]
    improvements: List[str]
    rawText: str
    role: Optional[str] = None
    tfidfScore: Optional[float] = None
    sentimentScore: Optional[float] = None
    createdAt: datetime = None

class ResumeOut(BaseModel):
    id: str
    filename: str
    atsScore: float
    roleScore: float
    grammarScore: float
    missingSkills: List[str]
    strengths: List[str]
    improvements: List[str]
    role: Optional[str] = None
    createdAt: datetime
