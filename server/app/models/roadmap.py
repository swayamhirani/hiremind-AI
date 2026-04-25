from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class RoadmapRequest(BaseModel):
    role: str  # Python Developer, React Developer, Data Scientist, Full Stack Developer
    currentLevel: str = "beginner"  # beginner, intermediate, advanced
    weeklyHours: int = 10
    targetDate: Optional[str] = None

class WeekPlan(BaseModel):
    week: int
    title: str
    topics: List[str]
    projects: List[str]
    resources: List[str]
    estimatedHours: int

class RoadmapOut(BaseModel):
    id: str
    userId: str
    role: str
    currentLevel: str
    weeklyPlan: List[WeekPlan]
    totalWeeks: int
    missingSkills: List[str]
    suggestedProjects: List[str]
    createdAt: datetime
