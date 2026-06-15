"""
User Profile Routes
"""
from fastapi import APIRouter, HTTPException, status, Depends, Query
from pydantic import BaseModel
from typing import Optional

from app.services import user_service
from app.utils.security import get_current_user_id

router = APIRouter(prefix="/users", tags=["Users"])


class UpdateProfileRequest(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    kyc_status: Optional[str] = None
    kyc_doc_type: Optional[str] = None
    kyc_doc_num: Optional[str] = None
    kyc_file_front: Optional[str] = None
    google_connected: Optional[bool] = None
    google_email: Optional[str] = None
    bank_details: Optional[dict] = None
    card_details: Optional[dict] = None
    billing_address: Optional[dict] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


@router.get("/profile")
async def get_profile(user_id: str = Depends(get_current_user_id)):
    """Get user profile"""
    try:
        return await user_service.get_profile(user_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.put("/profile")
async def update_profile(data: UpdateProfileRequest, user_id: str = Depends(get_current_user_id)):
    """Update user profile"""
    try:
        return await user_service.update_profile(user_id, data.model_dump(exclude_none=True))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/change-password")
async def change_password(data: ChangePasswordRequest, user_id: str = Depends(get_current_user_id)):
    """Change user password"""
    try:
        return await user_service.change_password(user_id, data.current_password, data.new_password)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/devices")
async def get_devices(user_id: str = Depends(get_current_user_id)):
    """Get registered devices"""
    try:
        return await user_service.get_devices(user_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.delete("/devices/{device_id}")
async def remove_device(device_id: str, user_id: str = Depends(get_current_user_id)):
    """Remove a device"""
    try:
        return await user_service.remove_device(user_id, device_id)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/notifications")
async def get_notifications(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    unread_only: bool = Query(False),
    user_id: str = Depends(get_current_user_id)
):
    """Get user notifications"""
    try:
        return await user_service.get_notifications(user_id, limit, offset, unread_only)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, user_id: str = Depends(get_current_user_id)):
    """Mark a notification as read"""
    try:
        return await user_service.mark_notification_read(user_id, notification_id)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.put("/notifications/read-all")
async def mark_all_read(user_id: str = Depends(get_current_user_id)):
    """Mark all notifications as read"""
    try:
        return await user_service.mark_all_notifications_read(user_id)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
