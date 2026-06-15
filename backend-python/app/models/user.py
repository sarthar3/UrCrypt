"""
User Models
"""
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, Any
from datetime import datetime
from bson import ObjectId


class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v, info=None):
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str) and ObjectId.is_valid(v):
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")

    @classmethod
    def __get_pydantic_core_schema__(cls, source_type: Any, handler: Any):
        from pydantic_core import core_schema
        return core_schema.no_info_plain_validator_function(cls.validate)


class UserModel(BaseModel):
    """User database model"""
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    email: str
    username: str
    hashed_password: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    kyc_status: str = "PENDING"  # PENDING, APPROVED, REJECTED
    kyc_doc_type: Optional[str] = None
    kyc_doc_num: Optional[str] = None
    kyc_file_front: Optional[str] = None
    google_connected: bool = False
    google_email: Optional[str] = None
    bank_details: Optional[dict] = None
    card_details: Optional[dict] = None
    billing_address: Optional[dict] = None
    email_verified: bool = False
    email_verification_token: Optional[str] = None
    password_reset_token: Optional[str] = None
    password_reset_expires: Optional[datetime] = None
    two_factor_enabled: bool = False
    two_factor_secret: Optional[str] = None
    devices: list = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class UserCreate(BaseModel):
    """User registration model"""
    email: str
    username: str
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "username": "cryptouser",
                "password": "SecurePass123!"
            }
        }


class UserUpdate(BaseModel):
    """User profile update model"""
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


class UserResponse(BaseModel):
    """User response model (safe to return to client)"""
    id: str
    email: str
    username: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    kyc_status: str
    email_verified: bool
    two_factor_enabled: bool
    created_at: datetime
    kyc_doc_type: Optional[str] = None
    kyc_doc_num: Optional[str] = None
    kyc_file_front: Optional[str] = None
    google_connected: Optional[bool] = False
    google_email: Optional[str] = None
    bank_details: Optional[dict] = None
    card_details: Optional[dict] = None
    billing_address: Optional[dict] = None


class LoginRequest(BaseModel):
    """Login request model"""
    email: str
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "password": "SecurePass123!"
            }
        }


class TokenResponse(BaseModel):
    """JWT token response"""
    token: str
    refresh_token: str
    user: UserResponse


class TwoFAVerifyRequest(BaseModel):
    """2FA verification request"""
    token: str  # temp token from login
    code: str   # 6-digit TOTP code


class ForgotPasswordRequest(BaseModel):
    """Forgot password request"""
    email: str


class ResetPasswordRequest(BaseModel):
    """Reset password request"""
    token: str
    password: str


class ChangePasswordRequest(BaseModel):
    """Change password request"""
    current_password: str
    new_password: str


class Enable2FAResponse(BaseModel):
    """2FA setup response with QR code"""
    secret: str
    qr_code_url: str
    backup_codes: list


class Verify2FASetupRequest(BaseModel):
    """Verify 2FA setup with TOTP code"""
    code: str
