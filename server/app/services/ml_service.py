"""
ML Service — scikit-learn based NLP and ML features.
TF-IDF similarity, sentiment analysis, readiness prediction, recommendation engine.
"""
import re
import numpy as np
from typing import List, Dict, Optional

# ─────────────────────────────────────────────
# TF-IDF RESUME SIMILARITY SCORING
# ─────────────────────────────────────────────

def compute_tfidf_similarity(resume_text: str, job_description: str) -> float:
    """Compute TF-IDF cosine similarity between resume and job description."""
    try:
        from sklearn.feature_extraction.text import TfidfVectorizer
        from sklearn.metrics.pairwise import cosine_similarity

        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), max_features=5000)
        matrix = vectorizer.fit_transform([resume_text, job_description])
        score = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
        return round(float(score) * 100, 2)
    except Exception as e:
        print(f"TF-IDF error: {e}")
        return 0.0

# ─────────────────────────────────────────────
# SENTIMENT ANALYSIS (Answer Confidence)
# ─────────────────────────────────────────────

# Confidence indicators for interview answers
_CONFIDENCE_POSITIVE = [
    "definitely", "certainly", "absolutely", "confident", "sure", "clearly",
    "effectively", "successfully", "achieved", "accomplished", "demonstrated",
    "expertise", "proficient", "skilled", "experienced", "I implemented",
    "I designed", "I led", "I built", "I developed", "I created", "I solved",
]
_CONFIDENCE_NEGATIVE = [
    "maybe", "perhaps", "I think", "I guess", "I'm not sure", "possibly",
    "I don't know", "um", "uh", "kind of", "sort of", "not really",
    "I tried", "I attempted", "it didn't work", "failed",
]
_FILLER_WORDS = ["um", "uh", "like", "you know", "basically", "literally"]

def analyze_answer_sentiment(answer: str) -> Dict[str, float]:
    """
    Analyze interview answer for confidence and quality signals.
    Returns: confidence_score, clarity_score, filler_ratio
    """
    if not answer or len(answer.strip()) < 10:
        return {"confidence": 30.0, "clarity": 30.0, "fillerRatio": 0.5}

    text = answer.lower()
    words = text.split()
    word_count = max(len(words), 1)

    # Count positive/negative confidence signals
    pos_count = sum(1 for p in _CONFIDENCE_POSITIVE if p.lower() in text)
    neg_count = sum(1 for n in _CONFIDENCE_NEGATIVE if n.lower() in text)
    filler_count = sum(1 for f in _FILLER_WORDS if f in text)

    # Confidence score
    confidence = 60 + (pos_count * 5) - (neg_count * 8)
    confidence = max(10, min(100, confidence))

    # Filler ratio (penalize heavily)
    filler_ratio = filler_count / word_count

    # Clarity (length, structure, concrete words)
    clarity = 50
    if word_count > 50:
        clarity += 15
    if word_count > 100:
        clarity += 10
    if any(w in text for w in ["because", "therefore", "however", "for example", "such as"]):
        clarity += 10
    if re.search(r'\d+', text):  # Numbers = quantified claims
        clarity += 10
    clarity = max(10, min(100, clarity))

    return {
        "confidence": round(confidence, 1),
        "clarity": round(clarity, 1),
        "fillerRatio": round(filler_ratio, 3),
    }

# ─────────────────────────────────────────────
# READINESS SCORE PREDICTION
# ─────────────────────────────────────────────

def predict_readiness_score(
    avg_interview_score: float,
    ats_score: float,
    tfidf_score: float,
    interviews_completed: int,
    streak: int,
) -> float:
    """
    Weighted ML readiness score prediction.
    Combines multiple signals into a single readiness percentage.
    """
    try:
        # Feature weights (tuned heuristically)
        weights = {
            "interview_score": 0.40,
            "ats_score":       0.25,
            "tfidf_score":     0.15,
            "interviews":      0.10,
            "streak":          0.10,
        }

        # Normalize inputs to 0-100 scale
        interview_norm = min(avg_interview_score, 100)
        ats_norm = min(ats_score, 100)
        tfidf_norm = min(tfidf_score, 100)
        interviews_norm = min(interviews_completed * 10, 100)  # 10 interviews = 100%
        streak_norm = min(streak * 7, 100)  # 14+ day streak = 100%

        readiness = (
            interview_norm * weights["interview_score"]
            + ats_norm * weights["ats_score"]
            + tfidf_norm * weights["tfidf_score"]
            + interviews_norm * weights["interviews"]
            + streak_norm * weights["streak"]
        )

        return round(min(100, max(0, readiness)), 1)
    except Exception as e:
        print(f"Readiness prediction error: {e}")
        return 50.0

# ─────────────────────────────────────────────
# RECOMMENDATION ENGINE
# ─────────────────────────────────────────────

SKILL_TO_RESOURCES = {
    "Python": ["Real Python (realpython.com)", "Python Docs", "Automate the Boring Stuff"],
    "React": ["React Docs (react.dev)", "Scrimba React Course", "Josh Comeau's CSS for JS Devs"],
    "Docker": ["Docker Official Docs", "Play with Docker", "TechWorld with Nana (YouTube)"],
    "Kubernetes": ["Kubernetes Docs", "KodeKloud", "CKAD certification prep"],
    "Machine Learning": ["fast.ai", "Kaggle Learn", "Andrew Ng's ML Course (Coursera)"],
    "System Design": ["ByteByteGo", "Designing Data-Intensive Applications (book)", "System Design Primer (GitHub)"],
    "SQL": ["SQLZoo", "Mode Analytics SQL Tutorial", "PostgreSQL Exercises"],
    "AWS": ["AWS Free Tier", "A Cloud Guru", "AWS Solutions Architect Associate"],
    "GraphQL": ["GraphQL.org Learn", "How to GraphQL", "Apollo Docs"],
    "TypeScript": ["TypeScript Handbook", "Matt Pocock's Total TypeScript", "Execute Program"],
    "CI/CD": ["GitHub Actions Docs", "GitLab CI Tutorial", "Jenkins Docs"],
    "Redis": ["Redis University", "Redis Docs", "Redis in Action (book)"],
    "Testing": ["Testing Library Docs", "Jest Docs", "Test-Driven Development by Example (book)"],
    "Data Structures": ["LeetCode", "NeetCode.io", "CLRS Algorithms Book"],
}

def recommend_resources(missing_skills: List[str]) -> List[Dict]:
    """Return learning resources for each missing skill."""
    recommendations = []
    for skill in missing_skills[:8]:
        # Fuzzy match skill name
        matched_key = next((k for k in SKILL_TO_RESOURCES if k.lower() in skill.lower() or skill.lower() in k.lower()), None)
        resources = SKILL_TO_RESOURCES.get(matched_key, [f"Search '{skill} tutorial' on YouTube", f"Official {skill} documentation"])
        recommendations.append({"skill": skill, "resources": resources})
    return recommendations

def extract_skills_from_text(text: str) -> List[str]:
    """Extract technical skills mentioned in resume/answers using keyword matching."""
    skill_keywords = [
        "Python", "JavaScript", "TypeScript", "React", "Vue", "Angular", "Node.js",
        "FastAPI", "Django", "Flask", "Express", "Spring Boot",
        "MongoDB", "PostgreSQL", "MySQL", "Redis", "SQLite",
        "Docker", "Kubernetes", "AWS", "GCP", "Azure",
        "TensorFlow", "PyTorch", "scikit-learn", "Pandas", "NumPy",
        "Git", "GitHub", "CI/CD", "Jenkins", "GitHub Actions",
        "GraphQL", "REST API", "gRPC", "WebSockets",
        "HTML", "CSS", "Tailwind", "Bootstrap",
        "Linux", "Bash", "PowerShell",
        "Machine Learning", "Deep Learning", "NLP", "Computer Vision",
        "SQL", "NoSQL", "Elasticsearch", "Kafka",
    ]
    found = []
    text_lower = text.lower()
    for skill in skill_keywords:
        if skill.lower() in text_lower:
            found.append(skill)
    return list(dict.fromkeys(found))  # deduplicate preserving order

# ─────────────────────────────────────────────
# ATS KEYWORD SCORING (without Gemini)
# ─────────────────────────────────────────────

ATS_KEYWORDS_BY_ROLE = {
    "Python Developer": ["python", "django", "fastapi", "flask", "rest api", "sql", "docker", "git", "pytest", "celery"],
    "React Developer": ["react", "javascript", "typescript", "hooks", "redux", "node", "css", "webpack", "jest", "graphql"],
    "Data Scientist": ["python", "machine learning", "pandas", "numpy", "sklearn", "tensorflow", "statistics", "sql", "jupyter", "matplotlib"],
    "Full Stack Developer": ["react", "node", "python", "mongodb", "sql", "docker", "rest api", "git", "ci/cd", "typescript"],
}

def compute_ats_score_ml(resume_text: str, role: str) -> float:
    """Compute ATS score by keyword frequency analysis."""
    keywords = ATS_KEYWORDS_BY_ROLE.get(role, [])
    if not keywords:
        return 65.0

    text_lower = resume_text.lower()
    matched = sum(1 for kw in keywords if kw in text_lower)
    base_score = (matched / len(keywords)) * 100

    # Bonus points for structure signals
    if re.search(r'(experience|work history|employment)', text_lower):
        base_score += 5
    if re.search(r'(education|degree|university|bachelor|master)', text_lower):
        base_score += 5
    if re.search(r'(project|portfolio|github)', text_lower):
        base_score += 5
    if re.search(r'\d+\s*(year|month)', text_lower):
        base_score += 5

    return round(min(100, base_score), 1)
