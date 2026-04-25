from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class InterviewCreate(BaseModel):
    role: str
    difficulty: str  # easy, medium, hard
    questionCount: int = 5
    company: Optional[str] = None  # TCS, Google, Amazon etc.

class AnswerSubmit(BaseModel):
    interviewId: str
    questionIndex: int
    question: str
    answer: str

class QuestionScore(BaseModel):
    question: str
    answer: str
    relevanceScore: float
    confidenceScore: float
    technicalScore: float
    communicationScore: float
    overallScore: float
    betterAnswer: str
    feedback: str

class InterviewResult(BaseModel):
    id: str
    userId: str
    role: str
    difficulty: str
    totalScore: float
    questionScores: List[QuestionScore]
    completedAt: datetime
    duration: Optional[int] = None

class InterviewSession(BaseModel):
    id: str
    role: str
    difficulty: str
    questions: List[str]
    createdAt: datetime
    status: str = "active"
