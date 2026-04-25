from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime

class AnalyticsSummary(BaseModel):
    totalInterviews: int
    avgScore: float
    atsAvg: float
    streak: int
    weakTopics: List[str]
    strongSkills: List[str]
    scoreHistory: List[Dict]
    interviewsByRole: Dict[str, int]
    readinessScore: float
    improvementRate: float
