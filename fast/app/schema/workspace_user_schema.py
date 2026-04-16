from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class WorkspaceUserSchema(BaseModel):
    """Base schema for workspace user data."""
    
    id: int
    tenant_id: int
    workspace_id: int
    user_id: int
    role: Literal["owner", "admin", "member", "viewer"]
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WorkspaceUserCreateSchema(BaseModel):
    """Schema for adding a user to a workspace."""
    
    tenant_id: int
    workspace_id: int
    user_id: int
    role: Literal["owner", "admin", "member", "viewer"] = "member"


class WorkspaceUserUpdateSchema(BaseModel):
    """Schema for updating a workspace user's role."""
    
    role: Literal["owner", "admin", "member", "viewer"]


# Aliases for simpler imports
WorkspaceUserRead = WorkspaceUserSchema
WorkspaceUserCreate = WorkspaceUserCreateSchema
WorkspaceUserUpdate = WorkspaceUserUpdateSchema
