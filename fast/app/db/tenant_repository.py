from datetime import datetime

from sqlalchemy.orm import Session

from ..model.tenant_model import TenantModel


class TenantRepository:
    """Repository for tenant database operations."""

    @staticmethod
    def get_list(
        db: Session, skip: int = 0, limit: int = 100, search: str | None = None
    ) -> list[TenantModel]:
        """Get list of tenants with optional search filter."""
        query = db.query(TenantModel)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (TenantModel.name.like(search_filter)) | (TenantModel.slug.like(search_filter))
            )
        
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_count(db: Session, search: str | None = None) -> int:
        """Get total count of tenants with optional search filter."""
        query = db.query(TenantModel)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (TenantModel.name.like(search_filter)) | (TenantModel.slug.like(search_filter))
            )
        
        return query.count()

    @staticmethod
    def get_by_id(db: Session, tenant_id: int) -> TenantModel | None:
        """Get a single tenant by ID."""
        return db.query(TenantModel).filter(TenantModel.id == tenant_id).first()

    @staticmethod
    def get_by_slug(db: Session, slug: str) -> TenantModel | None:
        """Get a single tenant by slug."""
        return db.query(TenantModel).filter(TenantModel.slug == slug).first()

    @staticmethod
    def create(db: Session, tenant_data: dict) -> TenantModel:
        """Create a new tenant."""
        tenant = TenantModel(**tenant_data)
        db.add(tenant)
        db.commit()
        db.refresh(tenant)
        return tenant

    @staticmethod
    def update(db: Session, tenant: TenantModel, tenant_data: dict) -> TenantModel:
        """Update an existing tenant."""
        for key, value in tenant_data.items():
            if value is not None:
                setattr(tenant, key, value)
        
        tenant.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(tenant)
        return tenant

    @staticmethod
    def delete(db: Session, tenant: TenantModel) -> None:
        """Delete a tenant (hard delete)."""
        db.delete(tenant)
        db.commit()

    @staticmethod
    def soft_delete(db: Session, tenant: TenantModel) -> TenantModel:
        """Soft delete a tenant by setting status to 'Deleted'."""
        tenant.status = "Deleted"
        tenant.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(tenant)
        return tenant
