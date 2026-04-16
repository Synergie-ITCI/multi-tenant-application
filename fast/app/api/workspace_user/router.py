from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ...db import get_db
from ...db.tenant_repository import TenantRepository
from ...db.user_repository import UserRepository
from ...db.workspace_repository import WorkspaceRepository
from ...db.workspace_user_repository import WorkspaceUserRepository
from ...schema.workspace_user_schema import (
    WorkspaceUserCreate,
    WorkspaceUserRead,
    WorkspaceUserUpdate,
)
from ...security.auth import get_current_user

router = APIRouter(prefix="/workspace-users", tags=["workspace-users"])


@router.get("", response_model=list[WorkspaceUserRead])
def list_workspace_users(
    response: Response,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    workspace_id: int | None = None,
    user_id: int | None = None,
    tenant_id: int | None = None,
    role: str | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """List workspace users with pagination and optional filters. (Protected)"""
    total = WorkspaceUserRepository.get_count(
        db,
        workspace_id=workspace_id,
        user_id=user_id,
        tenant_id=tenant_id,
        role=role,
    )
    response.headers["X-Total-Count"] = str(total)
    return WorkspaceUserRepository.get_list(
        db,
        skip=skip,
        limit=limit,
        workspace_id=workspace_id,
        user_id=user_id,
        tenant_id=tenant_id,
        role=role,
    )


@router.post("", response_model=WorkspaceUserRead, status_code=status.HTTP_201_CREATED)
def add_user_to_workspace(
    payload: WorkspaceUserCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Add a user to a workspace. (Protected)"""
    # Verify tenant exists
    tenant = TenantRepository.get_by_id(db, payload.tenant_id)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant with id {payload.tenant_id} not found",
        )

    # Verify workspace exists
    workspace = WorkspaceRepository.get_by_id(db, payload.workspace_id)
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace with id {payload.workspace_id} not found",
        )

    # Verify user exists
    user = UserRepository.get_by_id(db, payload.user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {payload.user_id} not found",
        )

    # Check if user is already in the workspace (unique constraint)
    existing = WorkspaceUserRepository.get_by_workspace_and_user(
        db, payload.workspace_id, payload.user_id
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User with id {payload.user_id} is already in workspace {payload.workspace_id}",
        )

    workspace_user_data = payload.model_dump()
    return WorkspaceUserRepository.create(db, workspace_user_data)


@router.get("/{workspace_user_id}", response_model=WorkspaceUserRead)
def get_workspace_user(
    workspace_user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a single workspace user by ID. (Protected)"""
    workspace_user = WorkspaceUserRepository.get_by_id(db, workspace_user_id)
    if not workspace_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace user with id {workspace_user_id} not found",
        )
    return workspace_user


@router.put("/{workspace_user_id}", response_model=WorkspaceUserRead)
def update_workspace_user_role(
    workspace_user_id: int,
    payload: WorkspaceUserUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update a workspace user's role. (Protected)"""
    workspace_user = WorkspaceUserRepository.get_by_id(db, workspace_user_id)
    if not workspace_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace user with id {workspace_user_id} not found",
        )

    workspace_user_data = payload.model_dump(exclude_unset=True)
    return WorkspaceUserRepository.update(db, workspace_user, workspace_user_data)


@router.delete("/{workspace_user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_user_from_workspace(
    workspace_user_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Remove a user from a workspace. (Protected)"""
    workspace_user = WorkspaceUserRepository.get_by_id(db, workspace_user_id)
    if not workspace_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace user with id {workspace_user_id} not found",
        )

    WorkspaceUserRepository.delete(db, workspace_user)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/workspace/{workspace_id}/users", response_model=list[WorkspaceUserRead])
def get_users_in_workspace(
    workspace_id: int,
    response: Response,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    role: str | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """Get all users in a specific workspace with optional role filter. (Protected)"""
    # Verify workspace exists
    workspace = WorkspaceRepository.get_by_id(db, workspace_id)
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace with id {workspace_id} not found",
        )

    total = WorkspaceUserRepository.get_count(
        db, workspace_id=workspace_id, role=role
    )
    response.headers["X-Total-Count"] = str(total)
    return WorkspaceUserRepository.get_list(
        db, skip=skip, limit=limit, workspace_id=workspace_id, role=role
    )


@router.get("/user/{user_id}/workspaces", response_model=list[WorkspaceUserRead])
def get_workspaces_for_user(
    user_id: int,
    response: Response,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    role: str | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """Get all workspaces for a specific user with optional role filter. (Protected)"""
    # Verify user exists
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found",
        )

    total = WorkspaceUserRepository.get_count(db, user_id=user_id, role=role)
    response.headers["X-Total-Count"] = str(total)
    return WorkspaceUserRepository.get_list(
        db, skip=skip, limit=limit, user_id=user_id, role=role
    )
