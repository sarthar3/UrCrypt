"""
User Service - Profile management, notifications, devices
"""
from datetime import datetime
from typing import Optional, List
from bson import ObjectId

from app.database import get_database
from app.utils.security import hash_password, verify_password, validate_password_strength


def _profile_to_response(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "username": user["username"],
        "first_name": user.get("first_name"),
        "last_name": user.get("last_name"),
        "phone": user.get("phone"),
        "country": user.get("country"),
        "kyc_status": user.get("kyc_status", "PENDING"),
        "kyc_doc_type": user.get("kyc_doc_type"),
        "kyc_doc_num": user.get("kyc_doc_num"),
        "kyc_file_front": user.get("kyc_file_front"),
        "google_connected": user.get("google_connected", False),
        "google_email": user.get("google_email"),
        "bank_details": user.get("bank_details"),
        "card_details": user.get("card_details"),
        "billing_address": user.get("billing_address"),
        "email_verified": user.get("email_verified", False),
        "two_factor_enabled": user.get("two_factor_enabled", False),
        "created_at": user.get("created_at", datetime.utcnow()).isoformat(),
    }


async def get_profile(user_id: str) -> dict:
    """Get user profile"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    return _profile_to_response(user)


async def update_profile(user_id: str, update_data: dict) -> dict:
    """Update user profile"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    allowed_fields = [
        "first_name", "last_name", "phone", "country", 
        "kyc_status", "kyc_doc_type", "kyc_doc_num", "kyc_file_front", 
        "google_connected", "google_email", "bank_details", "card_details", "billing_address"
    ]
    update = {k: v for k, v in update_data.items() if k in allowed_fields}
    update["updated_at"] = datetime.utcnow()

    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": update}
    )

    if result.matched_count == 0:
        raise ValueError("User not found")

    return await get_profile(user_id)


async def change_password(user_id: str, current_password: str, new_password: str) -> dict:
    """Change user password"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    if not verify_password(current_password, user["hashed_password"]):
        raise ValueError("Current password is incorrect")

    if not validate_password_strength(new_password):
        raise ValueError("New password must be at least 8 characters with uppercase, lowercase, and a number")

    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"hashed_password": hash_password(new_password), "updated_at": datetime.utcnow()}}
    )

    return {"message": "Password changed successfully"}


async def get_devices(user_id: str) -> List[dict]:
    """Get user's registered devices"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    return user.get("devices", [])


async def remove_device(user_id: str, device_id: str) -> dict:
    """Remove a device from user's account"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    result = await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$pull": {"devices": {"id": device_id}}}
    )

    if result.matched_count == 0:
        raise ValueError("User not found")

    return {"message": "Device removed successfully"}


async def create_notification(user_id: str, notification_type: str, title: str, message: str) -> dict:
    """Create a notification for a user"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    notification = {
        "user_id": user_id,
        "type": notification_type,
        "title": title,
        "message": message,
        "read": False,
        "created_at": datetime.utcnow(),
    }

    result = await db.notifications.insert_one(notification)
    notification["_id"] = result.inserted_id
    return {
        "id": str(notification["_id"]),
        "type": notification["type"],
        "title": notification["title"],
        "message": notification["message"],
        "read": notification["read"],
        "created_at": notification["created_at"].isoformat(),
    }


async def get_notifications(user_id: str, limit: int = 20, offset: int = 0, unread_only: bool = False) -> dict:
    """Get user notifications"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    query = {"user_id": user_id}
    if unread_only:
        query["read"] = False

    cursor = db.notifications.find(query).sort("created_at", -1).skip(offset).limit(limit)
    notifications = await cursor.to_list(length=limit)

    formatted = []
    for n in notifications:
        formatted.append({
            "id": str(n["_id"]),
            "type": n.get("type", "INFO"),
            "title": n.get("title", ""),
            "message": n.get("message", ""),
            "read": n.get("read", False),
            "created_at": n["created_at"].isoformat(),
        })

    return {"notifications": formatted, "total": len(formatted)}


async def mark_notification_read(user_id: str, notification_id: str) -> dict:
    """Mark a notification as read"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    await db.notifications.update_one(
        {"_id": ObjectId(notification_id), "user_id": user_id},
        {"$set": {"read": True}}
    )

    return {"message": "Notification marked as read"}


async def mark_all_notifications_read(user_id: str) -> dict:
    """Mark all notifications as read"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    await db.notifications.update_many(
        {"user_id": user_id, "read": False},
        {"$set": {"read": True}}
    )

    return {"message": "All notifications marked as read"}
