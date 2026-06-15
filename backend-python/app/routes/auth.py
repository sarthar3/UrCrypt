"""
Authentication Routes
"""
from fastapi import APIRouter, HTTPException, status, Depends
from app.models.user import (
    UserCreate, LoginRequest, TwoFAVerifyRequest,
    ForgotPasswordRequest, ResetPasswordRequest,
    Verify2FASetupRequest
)
from app.services import auth_service
from app.utils.security import get_current_user_id

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    """Register a new user account"""
    try:
        result = await auth_service.register_user(user_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/login")
async def login(credentials: LoginRequest):
    """Login with email and password"""
    try:
        result = await auth_service.login_user(credentials.email, credentials.password)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/verify-2fa")
async def verify_2fa(data: TwoFAVerifyRequest):
    """Complete login with 2FA code"""
    try:
        result = await auth_service.verify_2fa_login(data.token, data.code)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/verify-email")
async def verify_email(data: dict):
    """Verify email address with token"""
    token = data.get("token")
    if not token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Token is required")
    try:
        result = await auth_service.verify_email(token)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):
    """Request a password reset email"""
    try:
        result = await auth_service.request_password_reset(data.email)
        return result
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):
    """Reset password with token"""
    try:
        result = await auth_service.reset_password(data.token, data.password)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/me")
async def get_me(user_id: str = Depends(get_current_user_id)):
    """Get current authenticated user"""
    try:
        result = await auth_service.get_current_user(user_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/2fa/setup")
async def setup_2fa(user_id: str = Depends(get_current_user_id)):
    """Begin 2FA setup - returns QR code"""
    try:
        result = await auth_service.setup_2fa(user_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/2fa/enable")
async def enable_2fa(data: Verify2FASetupRequest, user_id: str = Depends(get_current_user_id)):
    """Enable 2FA after verifying setup code"""
    try:
        result = await auth_service.enable_2fa(user_id, data.code)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/2fa/disable")
async def disable_2fa(data: Verify2FASetupRequest, user_id: str = Depends(get_current_user_id)):
    """Disable 2FA"""
    try:
        result = await auth_service.disable_2fa(user_id, data.code)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/refresh")
async def refresh_token(data: dict):
    """Refresh access token"""
    refresh_token = data.get("refresh_token")
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Refresh token required")
    try:
        result = await auth_service.refresh_access_token(refresh_token)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
