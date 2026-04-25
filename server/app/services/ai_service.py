"""
AI Service — Gemini API integration with full mock fallback.
All AI logic lives here: resume analysis, interview evaluation, roadmap generation, career coaching.
"""
import json
import random
import re
from typing import Optional
from app.core.config import settings

# --- Gemini client (lazy init) ---
_gemini_model = None

def _get_gemini_model():
    global _gemini_model
    if _gemini_model is None and settings.GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=settings.GEMINI_API_KEY)
            _gemini_model = genai.GenerativeModel("gemini-2.0-flash")
        except Exception as e:
            print(f"⚠️ Gemini init failed: {e}")
    return _gemini_model

async def _call_gemini(prompt: str, fallback_fn) -> dict:
    """Call Gemini API or return mock fallback."""
    model = _get_gemini_model()
    if model:
        try:
            response = model.generate_content(prompt)
            text = response.text.strip()
            # Try to extract JSON from the response
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            return json.loads(text)
        except Exception as e:
            print(f"⚠️ Gemini call failed, using mock fallback: {e}")
    return fallback_fn()

# ─────────────────────────────────────────────
# RESUME ANALYSIS
# ─────────────────────────────────────────────
async def analyze_resume(resume_text: str, target_role: Optional[str] = None) -> dict:
    role_hint = f" for a {target_role} role" if target_role else ""
    prompt = f"""
    Analyze this resume{role_hint} and return a JSON object with EXACTLY these fields:
    {{
      "atsScore": <0-100 float>,
      "roleScore": <0-100 float>,
      "grammarScore": <0-100 float>,
      "missingSkills": ["skill1", "skill2", ...],
      "strengths": ["strength1", ...],
      "improvements": ["suggestion1", "suggestion2", ...]
    }}

    Resume text:
    {resume_text[:3000]}

    Return ONLY valid JSON, no extra text.
    """
    return await _call_gemini(prompt, _mock_resume_analysis)

def _mock_resume_analysis() -> dict:
    return {
        "atsScore": round(random.uniform(60, 85), 1),
        "roleScore": round(random.uniform(55, 90), 1),
        "grammarScore": round(random.uniform(70, 95), 1),
        "missingSkills": ["Docker", "Kubernetes", "CI/CD", "System Design"],
        "strengths": ["Python proficiency", "REST API design", "SQL databases", "Problem-solving"],
        "improvements": [
            "Add quantified achievements (e.g., 'Improved performance by 40%')",
            "Include keywords matching job descriptions",
            "Add a professional summary at the top",
            "List certifications and courses",
        ],
    }

# ─────────────────────────────────────────────
# INTERVIEW QUESTION GENERATION
# ─────────────────────────────────────────────
async def generate_interview_questions(role: str, difficulty: str, count: int, company: Optional[str] = None) -> list:
    company_hint = f" specifically for {company}" if company else ""
    prompt = f"""
    Generate exactly {count} interview questions for a {difficulty} {role} interview{company_hint}.
    Return a JSON array of strings like: ["question1", "question2", ...]
    Mix technical, behavioral, and situational questions.
    Return ONLY the JSON array, no extra text.
    """
    async def call():
        model = _get_gemini_model()
        if model:
            try:
                response = model.generate_content(prompt)
                text = response.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()
                return json.loads(text)
            except Exception as e:
                print(f"⚠️ Question gen failed: {e}")
        return _mock_questions(role, difficulty, count)

    return await call()

def _mock_questions(role: str, difficulty: str, count: int) -> list:
    q_bank = {
        "Python Developer": [
            "Explain Python's GIL and its impact on multithreading.",
            "What are Python decorators? Give a real-world example.",
            "Explain the difference between `deepcopy` and `shallowcopy`.",
            "How does Python's memory management work?",
            "What is the difference between `__str__` and `__repr__`?",
            "Describe a time you optimized a slow Python script.",
            "How would you design a RESTful API with FastAPI?",
        ],
        "React Developer": [
            "Explain the React reconciliation algorithm.",
            "What are React hooks and why were they introduced?",
            "Describe the difference between `useMemo` and `useCallback`.",
            "How does React Context API work?",
            "What is the virtual DOM and how does it improve performance?",
            "Explain code splitting and lazy loading in React.",
            "How would you handle state management in a large React app?",
        ],
        "Data Scientist": [
            "Explain the bias-variance tradeoff.",
            "How does gradient descent work?",
            "What is regularization and when would you use it?",
            "Explain the difference between L1 and L2 regularization.",
            "How would you handle imbalanced datasets?",
            "Describe a machine learning project you've worked on.",
            "What is cross-validation and why is it important?",
        ],
        "Full Stack Developer": [
            "Explain the difference between REST and GraphQL.",
            "How does JWT authentication work?",
            "What is CORS and how do you handle it?",
            "Describe your approach to database schema design.",
            "How do you ensure security in a web application?",
            "Explain the difference between SQL and NoSQL databases.",
            "How would you optimize a slow web application?",
        ],
    }
    default_q = [
        "Tell me about yourself and your background.",
        "Describe a challenging project you worked on.",
        "Where do you see yourself in 5 years?",
        "How do you handle tight deadlines?",
        "Describe your debugging approach when facing a bug.",
    ]
    questions = q_bank.get(role, default_q)
    return (questions * 3)[:count]

# ─────────────────────────────────────────────
# ANSWER EVALUATION
# ─────────────────────────────────────────────
async def evaluate_answer(question: str, answer: str, role: str) -> dict:
    prompt = f"""
    Evaluate this interview answer for a {role} position and return a JSON object with EXACTLY these fields:
    {{
      "relevanceScore": <0-100 float>,
      "confidenceScore": <0-100 float>,
      "technicalScore": <0-100 float>,
      "communicationScore": <0-100 float>,
      "overallScore": <0-100 float>,
      "betterAnswer": "<ideal answer in 2-3 sentences>",
      "feedback": "<constructive feedback in 1-2 sentences>"
    }}

    Score strictly:
    - Empty, gibberish, random characters, or unrelated answers must receive 0-15 overall.
    - Answers that do not address the question must receive low relevance and low overall scores.
    - Do not reward confidence, length, or grammar when the answer is technically wrong or off-topic.
    - High scores require direct relevance, correct technical details, and a concrete explanation.

    Question: {question}
    Answer: {answer[:1000]}

    Return ONLY valid JSON, no extra text.
    """
    raw_eval = await _call_gemini(prompt, lambda: _mock_answer_evaluation(question, answer, role))
    return _guard_answer_evaluation(raw_eval, question, answer, role)

_STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for",
    "from", "give", "how", "in", "is", "it", "of", "on", "or", "real", "the",
    "this", "to", "what", "when", "where", "why", "with", "would", "you", "your",
    "developer", "world",
}

_TECH_TERMS = {
    "api", "array", "async", "class", "closure", "component", "context", "data",
    "database", "decorator", "decorators", "dependency", "django", "fastapi",
    "function", "generator", "gil", "hook", "hooks", "jwt", "memory", "method",
    "model", "mongodb", "object", "python", "react", "request", "response",
    "rest", "sql", "state", "thread", "wrapper",
}

def _mock_answer_evaluation(question: str, answer: str, role: str) -> dict:
    relevance = _heuristic_relevance_score(question, answer, role)
    quality = _answer_quality(answer)
    communication = min(85.0, quality["communication"])
    technical = min(90.0, relevance * 0.85 + quality["detail"] * 0.15)
    confidence = min(80.0, quality["confidence"])
    overall = _weighted_overall(relevance, confidence, technical, communication)
    return {
        "relevanceScore": round(relevance, 1),
        "confidenceScore": round(confidence, 1),
        "technicalScore": round(technical, 1),
        "communicationScore": round(communication, 1),
        "overallScore": round(overall, 1),
        "betterAnswer": _generic_better_answer(question),
        "feedback": _feedback_for_score(overall, relevance),
    }

def _tokens(text: str) -> list[str]:
    tokens = []
    for token in re.findall(r"[a-zA-Z][a-zA-Z0-9_+#.]{1,}", (text or "").lower()):
        if token.endswith("s") and len(token) > 4:
            token = token[:-1]
        if token not in _STOP_WORDS:
            tokens.append(token)
    return tokens

def _clamp_score(value, default: float = 0.0) -> float:
    try:
        return round(max(0.0, min(100.0, float(value))), 1)
    except (TypeError, ValueError):
        return default

def _answer_quality(answer: str) -> dict:
    stripped = (answer or "").strip()
    tokens = _tokens(stripped)
    word_count = len(tokens)
    alpha_chars = sum(ch.isalpha() for ch in stripped)
    visible_chars = sum(not ch.isspace() for ch in stripped)
    alpha_ratio = alpha_chars / max(visible_chars, 1)
    vowel_ratio = sum(ch.lower() in "aeiou" for ch in stripped if ch.isalpha()) / max(alpha_chars, 1)
    has_sentence_signal = bool(re.search(r"\b(because|for example|such as|when|if|then|used|means|works)\b", stripped.lower()))
    has_tech_term = any(t in _TECH_TERMS for t in tokens) or "@" in stripped

    gibberish = (
        visible_chars < 16
        or word_count <= 3
        or alpha_ratio < 0.55
        or (alpha_chars >= 8 and vowel_ratio < 0.18)
    )
    communication = 15.0 if gibberish else 45.0
    if word_count >= 12:
        communication += 15
    if word_count >= 35:
        communication += 15
    if has_sentence_signal:
        communication += 10

    detail = 10.0 if gibberish else 35.0
    if has_tech_term:
        detail += 20
    if word_count >= 25:
        detail += 20
    if re.search(r"\d|@|`|\(|\)|:", stripped):
        detail += 10

    confidence = 20.0 if gibberish else min(80.0, 35.0 + word_count * 1.2)
    return {
        "gibberish": gibberish,
        "word_count": word_count,
        "has_tech_term": has_tech_term,
        "communication": _clamp_score(communication),
        "detail": _clamp_score(detail),
        "confidence": _clamp_score(confidence),
    }

def _heuristic_relevance_score(question: str, answer: str, role: str) -> float:
    quality = _answer_quality(answer)
    if quality["gibberish"]:
        return 5.0

    question_terms = set(_tokens(f"{role} {question}"))
    answer_terms = set(_tokens(answer))
    if not answer_terms:
        return 0.0

    overlap = question_terms & answer_terms
    overlap_ratio = len(overlap) / max(1, min(len(question_terms), 8))
    relevance = 20.0 + overlap_ratio * 65.0
    if quality["has_tech_term"]:
        relevance += 10.0
    if question_terms and not overlap and not quality["has_tech_term"]:
        relevance = 15.0
    return _clamp_score(relevance)

def _weighted_overall(relevance: float, confidence: float, technical: float, communication: float) -> float:
    overall = relevance * 0.4 + technical * 0.35 + communication * 0.15 + confidence * 0.10
    if relevance < 15:
        overall = min(overall, 12)
    elif relevance < 30:
        overall = min(overall, 35)
    elif relevance < 45:
        overall = min(overall, 55)
    return _clamp_score(overall)

def _guard_answer_evaluation(raw_eval: dict, question: str, answer: str, role: str) -> dict:
    if not isinstance(raw_eval, dict):
        raw_eval = {}
    quality = _answer_quality(answer)
    heuristic_relevance = _heuristic_relevance_score(question, answer, role)
    relevance = min(_clamp_score(raw_eval.get("relevanceScore", heuristic_relevance)), heuristic_relevance + 15)
    technical = _clamp_score(raw_eval.get("technicalScore", heuristic_relevance))
    confidence = _clamp_score(raw_eval.get("confidenceScore", quality["confidence"]))
    communication = _clamp_score(raw_eval.get("communicationScore", quality["communication"]))

    if quality["gibberish"]:
        relevance = min(relevance, 8)
        technical = min(technical, 8)
        confidence = min(confidence, 20)
        communication = min(communication, 20)
    elif quality["word_count"] < 12:
        relevance = min(relevance, 45)
        technical = min(technical, 40)
        communication = min(communication, 45)

    overall = min(_clamp_score(raw_eval.get("overallScore", 0)), _weighted_overall(relevance, confidence, technical, communication))
    return {
        "relevanceScore": round(relevance, 1),
        "confidenceScore": round(confidence, 1),
        "technicalScore": round(technical, 1),
        "communicationScore": round(communication, 1),
        "overallScore": round(overall, 1),
        "betterAnswer": raw_eval.get("betterAnswer") or _generic_better_answer(question),
        "feedback": raw_eval.get("feedback") if overall >= 45 else _feedback_for_score(overall, relevance),
    }

def _generic_better_answer(question: str) -> str:
    return (
        "A strong answer should directly address the question, define the key concept, "
        "and include a concrete example that shows how it is used in practice."
    )

def _feedback_for_score(overall: float, relevance: float) -> str:
    if overall < 15:
        return "The answer is too short, unclear, or unrelated to the question. Give a direct technical explanation before adding examples."
    if relevance < 45:
        return "The answer only partially addresses the question. Focus on the specific concept being asked and include accurate technical details."
    return "Good start. Add more precise technical detail and a practical example to make the answer stronger."

# ─────────────────────────────────────────────
# ROADMAP GENERATION
# ─────────────────────────────────────────────
async def generate_roadmap(role: str, level: str, weekly_hours: int, missing_skills: list = None) -> dict:
    skills_hint = f" The user is missing these skills: {', '.join(missing_skills[:10])}." if missing_skills else ""
    prompt = f"""
    Create a detailed learning roadmap for a {level} {role}.{skills_hint}
    The user can dedicate {weekly_hours} hours per week.
    Return a JSON object with EXACTLY these fields:
    {{
      "weeklyPlan": [
        {{
          "week": 1,
          "title": "Week title",
          "topics": ["topic1", "topic2"],
          "projects": ["project1"],
          "resources": ["resource1", "resource2"],
          "estimatedHours": {weekly_hours}
        }}
      ],
      "totalWeeks": <integer>,
      "missingSkills": ["skill1", "skill2"],
      "suggestedProjects": ["project1", "project2"]
    }}

    Create {min(12, 52 // max(1, weekly_hours // 10 + 1))} weeks. Return ONLY valid JSON.
    """
    return await _call_gemini(prompt, lambda: _mock_roadmap(role, level, weekly_hours))

def _mock_roadmap(role: str, level: str, weekly_hours: int) -> dict:
    weeks = []
    plans = {
        "Python Developer": [
            ("Python Foundations", ["Variables, Data Types, Control Flow", "Functions, OOP"], ["CLI Calculator"], ["Python Docs", "Real Python"]),
            ("Advanced Python", ["Decorators, Generators, Context Managers", "File I/O, Error Handling"], ["File Organizer Script"], ["Fluent Python"]),
            ("Web Frameworks", ["FastAPI basics", "REST API design", "Pydantic models"], ["Build a CRUD API"], ["FastAPI Docs"]),
            ("Databases", ["SQL with SQLAlchemy", "MongoDB with PyMongo", "Redis caching"], ["API + Database project"], ["SQLAlchemy Docs"]),
            ("Testing & Deployment", ["pytest, unittest", "Docker basics", "CI/CD with GitHub Actions"], ["Dockerized API"], ["Docker Docs"]),
        ],
        "React Developer": [
            ("React Fundamentals", ["JSX, Components, Props", "State with useState"], ["Counter App"], ["React Docs"]),
            ("Hooks & Effects", ["useEffect, useCallback, useMemo", "Custom hooks"], ["Todo App with hooks"], ["React Docs Hooks"]),
            ("State Management", ["Context API", "Zustand / Redux Toolkit"], ["Shopping Cart"], ["Zustand Docs"]),
            ("Advanced Patterns", ["Code splitting, Lazy loading", "React Query"], ["Dashboard with API"], ["React Query Docs"]),
            ("Performance & Testing", ["React Testing Library", "Performance profiling"], ["Tested App"], ["Testing Library Docs"]),
        ],
    }
    role_plans = plans.get(role, plans["Python Developer"])
    for i, (title, topics, projects, resources) in enumerate(role_plans, 1):
        weeks.append({
            "week": i, "title": title, "topics": topics,
            "projects": projects, "resources": resources, "estimatedHours": weekly_hours
        })
    return {
        "weeklyPlan": weeks,
        "totalWeeks": len(weeks),
        "missingSkills": ["Docker", "Testing", "CI/CD", "System Design", "Cloud (AWS/GCP)"],
        "suggestedProjects": ["Portfolio Website", "Full-Stack CRUD App", "Real-time Chat", "AI-powered Tool"],
    }

# ─────────────────────────────────────────────
# CAREER COACH CHAT
# ─────────────────────────────────────────────
async def career_coach_chat(message: str, history: list, user_context: dict) -> str:
    role = user_context.get("targetRole", "Software Developer")
    model = _get_gemini_model()
    if model:
        try:
            system_context = f"""You are an expert AI Career Coach for HireMind AI.
            The user is preparing for a {role} position.
            Their interview score: {user_context.get('avgScore', 'N/A')}/100.
            Be concise, practical, and encouraging. Give actionable advice."""

            full_prompt = f"{system_context}\n\nConversation history:\n"
            for h in history[-5:]:
                full_prompt += f"User: {h['user']}\nAssistant: {h['assistant']}\n"
            full_prompt += f"\nUser: {message}\nAssistant:"

            response = model.generate_content(full_prompt)
            return response.text.strip()
        except Exception as e:
            print(f"⚠️ Coach chat failed: {e}")
    return _mock_coach_response(message)

def _mock_coach_response(message: str) -> str:
    responses = [
        "Great question! Focus on demonstrating your problem-solving process step by step. Employers value how you think, not just the final answer.",
        "I recommend practicing the STAR method (Situation, Task, Action, Result) for behavioral questions. This gives structure to your answers.",
        "For technical interviews, always clarify requirements before coding. This shows communication skills and prevents wasted effort.",
        "Build a strong GitHub portfolio with 3-5 impressive projects. Recruiters check this before interviews at top companies.",
        "Research the company's tech stack and recent news. Mentioning specific details in interviews shows genuine interest.",
    ]
    return random.choice(responses)

# ─────────────────────────────────────────────
# SKILL GAP DETECTION
# ─────────────────────────────────────────────
async def detect_skill_gaps(resume_text: str, interview_history: list, target_role: str) -> dict:
    prompt = f"""
    Based on this resume and interview history, detect skill gaps for a {target_role} role.
    Return JSON with:
    {{
      "missingSkills": ["skill1", ...],
      "weakTopics": ["topic1", ...],
      "strongSkills": ["skill1", ...],
      "recommendations": ["action1", ...],
      "suggestedProjects": ["project1", ...]
    }}

    Resume snippet: {resume_text[:1500]}
    Interview roles attempted: {[i.get('role', '') for i in interview_history[:5]]}

    Return ONLY valid JSON.
    """
    return await _call_gemini(prompt, _mock_skill_gaps)

def _mock_skill_gaps() -> dict:
    return {
        "missingSkills": ["Docker", "Kubernetes", "System Design", "GraphQL", "Redis"],
        "weakTopics": ["Algorithms & Data Structures", "Database Optimization", "Security Practices"],
        "strongSkills": ["Python", "REST APIs", "React", "MongoDB", "Git"],
        "recommendations": [
            "Complete LeetCode Top 150 questions",
            "Build and deploy a Docker-based microservice",
            "Study System Design concepts on ByteByteGo",
            "Take AWS Cloud Practitioner certification",
        ],
        "suggestedProjects": [
            "Distributed task queue system",
            "Real-time collaborative editor",
            "ML-powered recommendation engine",
        ],
    }
