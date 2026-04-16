from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ...db import get_db
from ...db.tenant_repository import TenantRepository
from ...db.workspace_repository import WorkspaceRepository
from ...schema.workspace_schema import WorkspaceCreate, WorkspaceRead, WorkspaceUpdate
from ...security.auth import get_current_user

router = APIRouter(prefix="/workspaces", tags=["workspaces"])


@router.get("", response_model=list[WorkspaceRead])
def list_workspaces(
    response: Response,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    search: str | None = None,
    tenant_id: int | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """List all workspaces with pagination and optional filters. (Protected)"""
    total = WorkspaceRepository.get_count(db, search=search, tenant_id=tenant_id)
    response.headers["X-Total-Count"] = str(total)
    return WorkspaceRepository.get_list(
        db, skip=skip, limit=limit, search=search, tenant_id=tenant_id
    )


@router.post("", response_model=WorkspaceRead, status_code=status.HTTP_201_CREATED)
def create_new_workspace(
    payload: WorkspaceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Create a new workspace. (Protected)"""
    # Verify tenant exists
    tenant = TenantRepository.get_by_id(db, payload.tenant_id)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant with id {payload.tenant_id} not found",
        )
    
    # Check if tenant_id + code combination already exists (if code is provided)
    if payload.code:
        existing_workspace = WorkspaceRepository.get_by_tenant_and_code(
            db, payload.tenant_id, payload.code
        )
        if existing_workspace:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Workspace with code '{payload.code}' already exists for this tenant",
            )
    
    workspace_data = payload.model_dump()
    return WorkspaceRepository.create(db, workspace_data)


@router.get("/{workspace_id}", response_model=WorkspaceRead)
def get_workspace(
    workspace_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Get a single workspace by ID. (Protected)"""
    workspace = WorkspaceRepository.get_by_id(db, workspace_id)
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace with id {workspace_id} not found",
        )
    return workspace


@router.put("/{workspace_id}", response_model=WorkspaceRead)
def update_existing_workspace(
    workspace_id: int,
    payload: WorkspaceUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """Update an existing workspace. (Protected)"""
    workspace = WorkspaceRepository.get_by_id(db, workspace_id)
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace with id {workspace_id} not found",
        )
    
    # Check if code is being updated and if tenant_id + code combination exists
    if payload.code and payload.code != workspace.code:
        existing_workspace = WorkspaceRepository.get_by_tenant_and_code(
            db, workspace.tenant_id, payload.code
        )
        if existing_workspace:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Workspace with code '{payload.code}' already exists for this tenant",
            )
    
    workspace_data = payload.model_dump(exclude_unset=True)
    return WorkspaceRepository.update(db, workspace, workspace_data)


@router.delete("/{workspace_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_workspace(
    workspace_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
    hard_delete: bool = False,
):
    """
    Delete a workspace. (Protected)
    
    By default, performs a soft delete (sets status to 'Archived').
    Use hard_delete=true query parameter for permanent deletion.
    """
    workspace = WorkspaceRepository.get_by_id(db, workspace_id)
    if not workspace:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Workspace with id {workspace_id} not found",
        )
    
    if hard_delete:
        WorkspaceRepository.delete(db, workspace)
    else:
        WorkspaceRepository.soft_delete(db, workspace)
    
    return Response(status_code=status.HTTP_204_NO_CONTENT)
