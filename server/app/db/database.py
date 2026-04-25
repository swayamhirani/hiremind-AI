from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings


class Database:
    client: AsyncIOMotorClient = None


db_instance = Database()


# ===============================
# CONNECT DATABASE
# ===============================
async def connect_db():
    try:
        db_instance.client = AsyncIOMotorClient(
            settings.MONGO_URI,
            serverSelectionTimeoutMS=5000
        )

        # Test connection
        await db_instance.client.admin.command("ping")

        print(f"[OK] Connected to MongoDB at {settings.MONGO_URI}")

        await create_indexes()

    except Exception as e:
        print(f"[ERROR] MongoDB Connection Failed: {e}")


# ===============================
# CLOSE DATABASE
# ===============================
async def close_db():
    if db_instance.client:
        db_instance.client.close()
        print("[CLOSED] MongoDB connection closed")


# ===============================
# GET DATABASE
# ===============================
def get_database():
    return db_instance.client[settings.DB_NAME]


# ===============================
# PROXY ACCESS
# ===============================
class DBProxy:
    def __getattr__(self, name):
        return getattr(get_database(), name)


db = DBProxy()


# ===============================
# CREATE INDEXES
# ===============================
async def create_indexes():
    try:
        database = get_database()

        await database.users.create_index(
            "email",
            unique=True
        )

        await database.users.create_index(
            "createdAt"
        )

        await database.resumes.create_index(
            "userId"
        )

        await database.resumes.create_index(
            "createdAt"
        )

        await database.interviews.create_index(
            "userId"
        )

        await database.interviews.create_index(
            [("userId", 1), ("createdAt", -1)]
        )

        await database.interviews.create_index(
            "role"
        )

        await database.analytics.create_index(
            "userId",
            unique=True
        )

        await database.roadmaps.create_index(
            "userId"
        )

        await database.admin_logs.create_index(
            [("createdAt", -1)]
        )

        await database.question_bank.create_index(
            [("role", 1), ("difficulty", 1)]
        )

        await database.leaderboard.create_index(
            [("avgScore", -1)]
        )

        print("[OK] MongoDB indexes created")

    except Exception as e:
        print(f"[ERROR] Index creation failed: {e}")