from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class WorkspaceSchema(BaseModel):
    """Base schema for workspace data."""
    
    id: int
    tenant_id: int
    name: str
    code: str | None = None
    status: Literal["Active", "Archived"]
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class WorkspaceCreateSchema(BaseModel):
    """Schema for creating a new workspace."""
    
    tenant_id: int = Field(..., gt=0)
    name: str = Field(..., min_length=1, max_length=120)
    code: str | None = Field(None, max_length=50)
    status: Literal["Active", "Archived"] = "Active"


class WorkspaceUpdateSchema(BaseModel):
    """Schema for updating an existing workspace."""
    
    name: str | None = Field(None, min_length=1, max_length=120)
    code: str | None = Field(None, max_length=50)
    status: Literal["Active", "Archived"] | None = None


# Aliases for simpler imports
WorkspaceRead = WorkspaceSchema
WorkspaceCreate = WorkspaceCreateSchema
WorkspaceUpdate = WorkspaceUpdateSchema
