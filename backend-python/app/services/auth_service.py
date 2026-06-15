"""
Authentication Service - Registration, login, 2FA, email verification, password reset
"""
import secrets
from datetime import datetime, timedelta
from typing import Optional
from bson import ObjectId

from app.database import get_database
from app.models.user import UserModel, UserCreate, UserResponse, TokenResponse
from app.utils.security import (
    hash_password, verify_password, create_access_token, create_refresh_token,
    create_temp_token, decode_token, generate_secure_token,
    generate_2fa_secret, get_totp_uri, generate_qr_code_base64,
    verify_totp_code, generate_backup_codes, validate_password_strength
)


def _user_to_response(user: dict) -> UserResponse:
    """Convert a MongoDB user document to a UserResponse"""
    return UserResponse(
        id=str(user["_id"]),
        email=user["email"],
        username=user["username"],
        first_name=user.get("first_name"),
        last_name=user.get("last_name"),
        phone=user.get("phone"),
        country=user.get("country"),
        kyc_status=user.get("kyc_status", "PENDING"),
        email_verified=user.get("email_verified", False),
        two_factor_enabled=user.get("two_factor_enabled", False),
        created_at=user.get("created_at", datetime.utcnow()),
        kyc_doc_type=user.get("kyc_doc_type"),
        kyc_doc_num=user.get("kyc_doc_num"),
        kyc_file_front=user.get("kyc_file_front"),
        google_connected=user.get("google_connected", False),
        google_email=user.get("google_email"),
        bank_details=user.get("bank_details"),
        card_details=user.get("card_details"),
        billing_address=user.get("billing_address"),
    )


async def register_user(user_data: UserCreate) -> dict:
    """Register a new user"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    # Check if email already exists
    existing = await db.users.find_one({"email": user_data.email.lower()})
    if existing:
        raise ValueError("Email already registered")

    # Check if username already exists
    existing_username = await db.users.find_one({"username": user_data.username.lower()})
    if existing_username:
        raise ValueError("Username already taken")

    # Validate password strength
    if not validate_password_strength(user_data.password):
        raise ValueError("Password must be at least 8 characters with uppercase, lowercase, and a number")

    # Generate email verification token
    verification_token = generate_secure_token()

    user_doc = {
        "email": user_data.email.lower(),
        "username": user_data.username.lower(),
        "hashed_password": hash_password(user_data.password),
        "email_verified": False,
        "email_verification_token": verification_token,
        "two_factor_enabled": False,
        "two_factor_secret": None,
        "kyc_status": "PENDING",
        "devices": [],
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id

    return {
        "message": "Registration successful. Please check your email to verify your account.",
        "user_id": str(result.inserted_id),
        "verification_token": verification_token,  # In prod, would email this
    }


async def login_user(email: str, password: str, device_info: Optional[dict] = None) -> dict:
    """Login a user and return tokens or 2FA challenge"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"email": email.lower()})
    if not user:
        raise ValueError("Invalid email or password")

    if not verify_password(password, user["hashed_password"]):
        raise ValueError("Invalid email or password")

    user_response = _user_to_response(user)

    # If 2FA is enabled, return a temp token for the 2FA step
    if user.get("two_factor_enabled"):
        temp_token = create_temp_token(str(user["_id"]))
        return {
            "requires2FA": True,
            "tempToken": temp_token,
            "message": "2FA required",
        }

    # Create tokens
    user_id = str(user["_id"])
    access_token = create_access_token({"sub": user_id})
    refresh_token = create_refresh_token({"sub": user_id})

    return {
        "requires2FA": False,
        "token": access_token,
        "refreshToken": refresh_token,
        "user": user_response.model_dump(),
    }


async def verify_2fa_login(temp_token: str, totp_code: str) -> dict:
    """Complete login by verifying 2FA code"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    payload = decode_token(temp_token)
    if not payload or payload.get("type") != "temp_2fa":
        raise ValueError("Invalid or expired 2FA token")

    user_id = payload.get("sub")
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    if not verify_totp_code(user["two_factor_secret"], totp_code):
        raise ValueError("Invalid 2FA code")

    access_token = create_access_token({"sub": user_id})
    refresh_token = create_refresh_token({"sub": user_id})
    user_response = _user_to_response(user)

    return {
        "token": access_token,
        "refreshToken": refresh_token,
        "user": user_response.model_dump(),
    }


async def verify_email(token: str) -> dict:
    """Verify user email with token"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"email_verification_token": token})
    if not user:
        raise ValueError("Invalid or expired verification token")

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"email_verified": True, "email_verification_token": None, "updated_at": datetime.utcnow()}}
    )

    return {"message": "Email verified successfully"}


async def request_password_reset(email: str) -> dict:
    """Request a password reset"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"email": email.lower()})
    # Always return success to prevent email enumeration
    if not user:
        return {"message": "If an account with that email exists, a reset link has been sent."}

    reset_token = generate_secure_token()
    reset_expires = datetime.utcnow() + timedelta(hours=1)

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "password_reset_token": reset_token,
            "password_reset_expires": reset_expires,
            "updated_at": datetime.utcnow()
        }}
    )

    return {
        "message": "If an account with that email exists, a reset link has been sent.",
        "reset_token": reset_token,  # In prod, would email this
    }


async def reset_password(token: str, new_password: str) -> dict:
    """Reset password using a reset token"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({
        "password_reset_token": token,
        "password_reset_expires": {"$gt": datetime.utcnow()}
    })
    if not user:
        raise ValueError("Invalid or expired reset token")

    if not validate_password_strength(new_password):
        raise ValueError("Password must be at least 8 characters with uppercase, lowercase, and a number")

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "hashed_password": hash_password(new_password),
            "password_reset_token": None,
            "password_reset_expires": None,
            "updated_at": datetime.utcnow()
        }}
    )

    return {"message": "Password reset successfully"}


async def get_current_user(user_id: str) -> dict:
    """Get the current authenticated user"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    return _user_to_response(user).model_dump()


async def setup_2fa(user_id: str) -> dict:
    """Generate 2FA secret and QR code for setup"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    secret = generate_2fa_secret()
    uri = get_totp_uri(secret, user["email"])
    qr_code = generate_qr_code_base64(uri)
    backup_codes = generate_backup_codes()

    # Store the secret temporarily (not enabled yet until verified)
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"two_factor_secret": secret, "updated_at": datetime.utcnow()}}
    )

    return {
        "secret": secret,
        "qr_code_url": qr_code,
        "backup_codes": backup_codes,
    }


async def enable_2fa(user_id: str, totp_code: str) -> dict:
    """Verify TOTP code and enable 2FA"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user or not user.get("two_factor_secret"):
        raise ValueError("2FA setup not initiated")

    if not verify_totp_code(user["two_factor_secret"], totp_code):
        raise ValueError("Invalid 2FA code")

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"two_factor_enabled": True, "updated_at": datetime.utcnow()}}
    )

    return {"message": "2FA enabled successfully"}


async def disable_2fa(user_id: str, totp_code: str) -> dict:
    """Disable 2FA after verifying current TOTP code"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user or not user.get("two_factor_enabled"):
        raise ValueError("2FA is not enabled")

    if not verify_totp_code(user["two_factor_secret"], totp_code):
        raise ValueError("Invalid 2FA code")

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"two_factor_enabled": False, "two_factor_secret": None, "updated_at": datetime.utcnow()}}
    )

    return {"message": "2FA disabled successfully"}


async def refresh_access_token(refresh_token: str) -> dict:
    """Create a new access token from a refresh token"""
    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise ValueError("Invalid refresh token")

    user_id = payload.get("sub")
    new_access_token = create_access_token({"sub": user_id})

    return {"token": new_access_token}
