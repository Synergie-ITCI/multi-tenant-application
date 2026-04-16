from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ...db import get_db
from ...db.tenant_repository import TenantRepository
from ...schema.tenant_schema import TenantCreate, TenantRead, TenantUpdate
from ...security.auth import get_current_user

router = APIRouter(prefix="/tenants", tags=["tenants"])


@router.get("", response_model=list[TenantRead])
def list_tenants(
    response: Response,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    search: str | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """List all tenants with pagination and optional search. (Protected)"""
    total = TenantRepository.get_count(db, search=search)
    response.headers["X-Total-Count"] = str(total)
    return TenantRepository.get_list(db, skip=skip, limit=limit, search=search)


@router.post("", response_model=TenantRead, status_code=status.HTTP_201_CREATED)
def create_new_tenant(
    payload: TenantCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Create a new tenant. (Protected)"""
    # Check if slug already exists
    existing_tenant = TenantRepository.get_by_slug(db, payload.slug)
    if existing_tenant:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Tenant with slug '{payload.slug}' already exists",
        )
    
    tenant_data = payload.model_dump()
    return TenantRepository.create(db, tenant_data)


@router.get("/{tenant_id}", response_model=TenantRead)
def get_tenant(
    tenant_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Get a single tenant by ID. (Protected)"""
    tenant = TenantRepository.get_by_id(db, tenant_id)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant with id {tenant_id} not found",
        )
    return tenant


@router.put("/{tenant_id}", response_model=TenantRead)
def update_existing_tenant(
    tenant_id: int,
    payload: TenantUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Update an existing tenant. (Protected)"""
    tenant = TenantRepository.get_by_id(db, tenant_id)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant with id {tenant_id} not found",
        )
    
    # Check if slug is being updated and if it already exists
    if payload.slug and payload.slug != tenant.slug:
        existing_tenant = TenantRepository.get_by_slug(db, payload.slug)
        if existing_tenant:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Tenant with slug '{payload.slug}' already exists",
            )
    
    tenant_data = payload.model_dump(exclude_unset=True)
    return TenantRepository.update(db, tenant, tenant_data)


@router.delete("/{tenant_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_tenant(
    tenant_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    hard_delete: bool = False,
):
    """
    Delete a tenant. (Protected)
    
    By default, performs a soft delete (sets status to 'Deleted').
    Use hard_delete=true query parameter for permanent deletion.
    """
    tenant = TenantRepository.get_by_id(db, tenant_id)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant with id {tenant_id} not found",
        )
    
    if hard_delete:
        TenantRepository.delete(db, tenant)
    else:
        TenantRepository.soft_delete(db, tenant)
    
    return Response(status_code=status.HTTP_204_NO_CONTENT)
