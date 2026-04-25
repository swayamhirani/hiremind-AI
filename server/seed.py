"""
Seed script — creates demo user, admin, and sample data.
Run: python seed.py
"""
import asyncio
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
from app.core.security import hash_password
from datetime import datetime, timedelta
import uuid, random

async def seed():
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client[settings.DB_NAME]

    print("[SEED] Connecting to MongoDB...")

    # Demo user
    demo_email = "demo@hiremind.ai"
    existing = await db.users.find_one({"email": demo_email})
    if not existing:
        demo_id = str(uuid.uuid4())
        await db.users.insert_one({
            "_id": demo_id,
            "name": "Demo User",
            "email": demo_email,
            "password": hash_password("demo123456"),
            "role": "user",
            "createdAt": datetime.utcnow(),
            "streak": 5,
            "totalInterviews": 8,
            "avgScore": 72.5,
            "lastActive": datetime.utcnow(),
        })
        # Seed analytics
        score_history = []
        for i in range(8, 0, -1):
            date = (datetime.utcnow() - timedelta(days=i*3)).strftime("%Y-%m-%d")
            score_history.append({"date": date, "score": round(random.uniform(55, 85), 1), "role": "Python Developer"})
        await db.analytics.insert_one({
            "_id": str(uuid.uuid4()),
            "userId": demo_id,
            "scoreHistory": score_history,
            "interviewsByRole": {"Python Developer": 5, "React Developer": 2, "Data Scientist": 1},
            "updatedAt": datetime.utcnow(),
        })
        print(f"[SEED] Demo user created: {demo_email} / demo123456")
    else:
        print(f"[SEED] Demo user already exists: {demo_email}")

    # Admin user
    admin_email = "admin@hiremind.ai"
    existing_admin = await db.users.find_one({"email": admin_email})
    if not existing_admin:
        await db.users.insert_one({
            "_id": str(uuid.uuid4()),
            "name": "Admin",
            "email": admin_email,
            "password": hash_password("admin123456"),
            "role": "admin",
            "createdAt": datetime.utcnow(),
            "streak": 0,
            "totalInterviews": 0,
            "avgScore": 0.0,
            "lastActive": datetime.utcnow(),
        })
        print(f"[SEED] Admin created: {admin_email} / admin123456")
    else:
        print(f"[SEED] Admin already exists")

    # Company question packs
    questions = [
        # Google
        {"question": "Design a URL shortener like bit.ly.", "role": "Full Stack Developer", "difficulty": "hard", "company": "Google", "category": "System Design"},
        {"question": "Implement an LRU cache.", "role": "Python Developer", "difficulty": "medium", "company": "Google", "category": "Data Structures"},
        {"question": "Explain how PageRank algorithm works.", "role": "Data Scientist", "difficulty": "hard", "company": "Google", "category": "ML"},
        {"question": "Reverse a linked list in-place.", "role": "Python Developer", "difficulty": "easy", "company": "Google", "category": "DSA"},
        # Amazon
        {"question": "Tell me about a time you failed. What did you learn?", "role": "General", "difficulty": "medium", "company": "Amazon", "category": "Leadership Principles"},
        {"question": "Design Amazon's recommendation system.", "role": "Data Scientist", "difficulty": "hard", "company": "Amazon", "category": "ML"},
        {"question": "How would you design a distributed job scheduler?", "role": "Full Stack Developer", "difficulty": "hard", "company": "Amazon", "category": "System Design"},
        {"question": "Describe a time you delivered results under pressure.", "role": "General", "difficulty": "medium", "company": "Amazon", "category": "Leadership Principles"},
        # TCS
        {"question": "What is the difference between process and thread?", "role": "Python Developer", "difficulty": "easy", "company": "TCS", "category": "OS"},
        {"question": "Explain ACID properties in databases.", "role": "Full Stack Developer", "difficulty": "medium", "company": "TCS", "category": "Database"},
        {"question": "What is normalization in DBMS?", "role": "Full Stack Developer", "difficulty": "easy", "company": "TCS", "category": "Database"},
        {"question": "Write a program to check if a string is a palindrome.", "role": "Python Developer", "difficulty": "easy", "company": "TCS", "category": "Coding"},
        # Infosys
        {"question": "Explain the REST architectural constraints.", "role": "Full Stack Developer", "difficulty": "medium", "company": "Infosys", "category": "API"},
        {"question": "What are design patterns? Name five commonly used ones.", "role": "Python Developer", "difficulty": "medium", "company": "Infosys", "category": "Architecture"},
        {"question": "How does agile methodology work?", "role": "General", "difficulty": "easy", "company": "Infosys", "category": "Agile"},
        # General
        {"question": "Explain time complexity with an example.", "role": "General", "difficulty": "medium", "company": None, "category": "DSA"},
        {"question": "What is the difference between SQL and NoSQL?", "role": "Full Stack Developer", "difficulty": "easy", "company": None, "category": "Database"},
        {"question": "Explain the concept of closures in Python.", "role": "Python Developer", "difficulty": "medium", "company": None, "category": "Python"},
        {"question": "What is the virtual DOM in React?", "role": "React Developer", "difficulty": "easy", "company": None, "category": "React"},
        {"question": "Explain overfitting vs underfitting.", "role": "Data Scientist", "difficulty": "medium", "company": None, "category": "ML"},
    ]

    inserted = 0
    for q in questions:
        existing_q = await db.question_bank.find_one({"question": q["question"]})
        if not existing_q:
            q["_id"] = str(uuid.uuid4())
            q["createdAt"] = datetime.utcnow()
            await db.question_bank.insert_one(q)
            inserted += 1

    print(f"[SEED] Inserted {inserted} questions into question bank")

    # Create indexes
    await db.users.create_index("email", unique=True)
    await db.resumes.create_index("userId")
    await db.interviews.create_index([("userId", 1), ("createdAt", -1)])
    await db.question_bank.create_index([("role", 1), ("difficulty", 1)])
    print("[SEED] Indexes created")
    print("[SEED] Done! You can now login with demo@hiremind.ai / demo123456")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
