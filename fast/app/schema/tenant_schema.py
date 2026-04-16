from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TenantSchema(BaseModel):
    """Base schema for tenant data."""
    
    id: int
    name: str
    slug: str
    status: Literal["Active", "Suspended", "Deleted"]
    plan_code: str
    timezone: str
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class TenantCreateSchema(BaseModel):
    """Schema for creating a new tenant."""
    
    name: str = Field(..., min_length=1, max_length=150)
    slug: str = Field(..., min_length=1, max_length=80)
    status: Literal["Active", "Suspended", "Deleted"] = "Active"
    plan_code: str = Field(default="FREE", max_length=50)
    timezone: str = Field(default="Asia/Kolkata", max_length=50)


class TenantUpdateSchema(BaseModel):
    """Schema for updating an existing tenant."""
    
    name: str | None = Field(None, min_length=1, max_length=150)
    slug: str | None = Field(None, min_length=1, max_length=80)
    status: Literal["Active", "Suspended", "Deleted"] | None = None
    plan_code: str | None = Field(None, max_length=50)
    timezone: str | None = Field(None, max_length=50)


# Aliases for backward compatibility and simpler imports
TenantRead = TenantSchema
TenantCreate = TenantCreateSchema
TenantUpdate = TenantUpdateSchema
