"""
Authentication routes — register, login, profile, password reset
FULL FIXED VERSION
"""

import uuid
from datetime import datetime, timedelta

from fastapi import APIRouter, HTTPException, Depends, status
from app.models.user import (
    UserCreate,
    UserLogin,
    UserOut,
    UserUpdate,
    PasswordReset,
    PasswordResetConfirm,
    TokenResponse,
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

from app.db.database import db
from app.services.email_service import (
    send_welcome_email,
    send_password_reset_email,
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ==========================================
# Convert DB user to frontend response
# ==========================================
def _user_to_out(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "role": user.get("role", "user"),
        "avatar": user.get("avatar"),
        "createdAt": user.get("createdAt"),
        "streak": user.get("streak", 0),
        "totalInterviews": user.get("totalInterviews", 0),
        "avgScore": user.get("avgScore", 0.0),
    }


# ==========================================
# REGISTER
# ==========================================
@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED
)
async def register(data: UserCreate):
    try:
        existing = await db.users.find_one({
            "email": data.email.lower().strip()
        })

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Email already registered"
            )

        user_id = str(uuid.uuid4())

        user_doc = {
            "_id": user_id,
            "name": data.name.strip(),
            "email": data.email.lower().strip(),
            "password": hash_password(data.password),
            "role": "user",
            "avatar": None,
            "createdAt": datetime.utcnow(),
            "streak": 0,
            "totalInterviews": 0,
            "avgScore": 0.0,
            "lastActive": datetime.utcnow(),
        }

        # INSERT USER
        await db.users.insert_one(user_doc)

        # CREATE ANALYTICS
        await db.analytics.insert_one({
            "_id": str(uuid.uuid4()),
            "userId": user_id,
            "scoreHistory": [],
            "interviewsByRole": {},
            "updatedAt": datetime.utcnow(),
        })

        # TOKEN
        token = create_access_token({
            "sub": user_id,
            "role": "user"
        })

        

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": _user_to_out(user_doc)
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Registration failed: {str(e)}"
        )


# ==========================================
# LOGIN
# ==========================================
@router.post(
    "/login",
    response_model=TokenResponse
)
async def login(data: UserLogin):
    try:
        user = await db.users.find_one({
            "email": data.email.lower().strip()
        })

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid credentials"
            )

        if not verify_password(
            data.password,
            user["password"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid credentials"
            )

        await db.users.update_one(
            {"_id": user["_id"]},
            {
                "$set": {
                    "lastActive": datetime.utcnow()
                }
            }
        )

        token = create_access_token({
            "sub": str(user["_id"]),
            "role": user.get("role", "user")
        })

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": _user_to_out(user)
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Login failed: {str(e)}"
        )


# ==========================================
# GET PROFILE
# ==========================================
@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    return _user_to_out(current_user)


# ==========================================
# UPDATE PROFILE
# ==========================================
@router.put("/me")
async def update_profile(
    data: UserUpdate,
    current_user=Depends(get_current_user)
):
    update = {
        k: v for k, v in data.dict().items()
        if v is not None
    }

    if update:
        await db.users.update_one(
            {"_id": current_user["_id"]},
            {"$set": update}
        )

    updated = await db.users.find_one({
        "_id": current_user["_id"]
    })

    return _user_to_out(updated)


# ==========================================
# FORGOT PASSWORD
# ==========================================
@router.post("/forgot-password")
async def forgot_password(data: PasswordReset):
    user = await db.users.find_one({
        "email": data.email.lower().strip()
    })

    if not user:
        return {
            "message":
            "If this email exists, reset link sent."
        }

    reset_token = str(uuid.uuid4())
    expire = datetime.utcnow() + timedelta(hours=1)

    await db.users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "resetToken": reset_token,
                "resetTokenExpiry": expire
            }
        }
    )

    try:
        await send_password_reset_email(
            data.email,
            reset_token,
            user["name"]
        )
    except:
        pass

    return {
        "message":
        "If this email exists, reset link sent."
    }


# ==========================================
# RESET PASSWORD
# ==========================================
@router.post("/reset-password")
async def reset_password(
    data: PasswordResetConfirm
):
    user = await db.users.find_one({
        "resetToken": data.token,
        "resetTokenExpiry": {
            "$gt": datetime.utcnow()
        }
    })

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired token"
        )

    await db.users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "password": hash_password(
                    data.new_password
                )
            },
            "$unset": {
                "resetToken": "",
                "resetTokenExpiry": ""
            }
        }
    )

    return {
        "message": "Password reset successful"
    }