from datetime import datetime

from sqlalchemy.orm import Session

from ..model.workspace_model import WorkspaceModel


class WorkspaceRepository:
    """Repository for workspace database operations."""

    @staticmethod
    def get_list(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        search: str | None = None,
        tenant_id: int | None = None,
    ) -> list[WorkspaceModel]:
        """Get list of workspaces with optional filters."""
        query = db.query(WorkspaceModel)
        
        # Filter by tenant_id if provided
        if tenant_id:
            query = query.filter(WorkspaceModel.tenant_id == tenant_id)
        
        # Search by name or code
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (WorkspaceModel.name.like(search_filter))
                | (WorkspaceModel.code.like(search_filter))
            )
        
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_count(
        db: Session, search: str | None = None, tenant_id: int | None = None
    ) -> int:
        """Get total count of workspaces with optional filters."""
        query = db.query(WorkspaceModel)
        
        if tenant_id:
            query = query.filter(WorkspaceModel.tenant_id == tenant_id)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (WorkspaceModel.name.like(search_filter))
                | (WorkspaceModel.code.like(search_filter))
            )
        
        return query.count()

    @staticmethod
    def get_by_id(db: Session, workspace_id: int) -> WorkspaceModel | None:
        """Get a single workspace by ID."""
        return db.query(WorkspaceModel).filter(WorkspaceModel.id == workspace_id).first()

    @staticmethod
    def get_by_tenant_and_code(
        db: Session, tenant_id: int, code: str
    ) -> WorkspaceModel | None:
        """Get a workspace by tenant_id and code combination."""
        return (
            db.query(WorkspaceModel)
            .filter(
                WorkspaceModel.tenant_id == tenant_id,
                WorkspaceModel.code == code,
            )
            .first()
        )

    @staticmethod
    def create(db: Session, workspace_data: dict) -> WorkspaceModel:
        """Create a new workspace."""
        workspace = WorkspaceModel(**workspace_data)
        db.add(workspace)
        db.commit()
        db.refresh(workspace)
        return workspace

    @staticmethod
    def update(
        db: Session, workspace: WorkspaceModel, workspace_data: dict
    ) -> WorkspaceModel:
        """Update an existing workspace."""
        for key, value in workspace_data.items():
            if value is not None:
                setattr(workspace, key, value)
        
        workspace.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(workspace)
        return workspace

    @staticmethod
    def delete(db: Session, workspace: WorkspaceModel) -> None:
        """Delete a workspace (hard delete)."""
        db.delete(workspace)
        db.commit()

    @staticmethod
    def soft_delete(db: Session, workspace: WorkspaceModel) -> WorkspaceModel:
        """Soft delete a workspace by setting status to 'Archived'."""
        workspace.status = "Archived"
        workspace.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(workspace)
        return workspace
