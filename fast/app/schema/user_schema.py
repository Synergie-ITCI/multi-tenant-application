from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserSchema(BaseModel):
    """Base schema for user data (without password)."""
    
    id: int
    email: EmailStr
    full_name: str
    status: Literal["Active", "Inactive"]
    last_login_at: datetime | None = None
    created_at: datetime
    updated_at: datetime | None = None
    phone_number: str

    model_config = ConfigDict(from_attributes=True)


class UserCreateSchema(BaseModel):
    """Schema for creating a new user."""
    
    email: EmailStr
    full_name: str = Field(..., min_length=1, max_length=150)
    password: str = Field(..., min_length=8)
    phone_number: str = Field(..., min_length=1, max_length=45)
    status: Literal["Active", "Inactive"] = "Active"


class UserUpdateSchema(BaseModel):
    """Schema for updating an existing user."""
    
    email: EmailStr | None = None
    full_name: str | None = Field(None, min_length=1, max_length=150)
    password: str | None = Field(None, min_length=8)
    phone_number: str | None = Field(None, min_length=1, max_length=45)
    status: Literal["Active", "Inactive"] | None = None


class UserLoginSchema(BaseModel):
    """Schema for user login."""
    
    email: EmailStr
    password: str


# Aliases for simpler imports
UserRead = UserSchema
UserCreate = UserCreateSchema
UserUpdate = UserUpdateSchema
UserLogin = UserLoginSchema
