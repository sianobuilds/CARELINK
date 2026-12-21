from pydantic import BaseModel, EmailStr, Field
from typing import Optional


class CenterRegisterRequest(BaseModel):
    center_name: str = Field(min_length=2, max_length=150)
    business_number: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None

    admin_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    center_id: int = Field(gt=0)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: dict


class UserProfile(BaseModel):
    id: int
    center_id: Optional[int]
    email: str
    name: str
    phone: Optional[str]
    role: str
    is_active: bool


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=12, max_length=128)
