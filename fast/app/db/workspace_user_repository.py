from sqlalchemy.orm import Session

from ..model.workspace_user_model import WorkspaceUserModel


class WorkspaceUserRepository:
    """Repository for workspace_users database operations."""

    @staticmethod
    def get_list(
        db: Session,
        skip: int = 0,
        limit: int = 100,
        workspace_id: int | None = None,
        user_id: int | None = None,
        tenant_id: int | None = None,
        role: str | None = None,
    ) -> list[WorkspaceUserModel]:
        """Get list of workspace users with optional filters."""
        query = db.query(WorkspaceUserModel)
        
        if workspace_id is not None:
            query = query.filter(WorkspaceUserModel.workspace_id == workspace_id)
        
        if user_id is not None:
            query = query.filter(WorkspaceUserModel.user_id == user_id)
        
        if tenant_id is not None:
            query = query.filter(WorkspaceUserModel.tenant_id == tenant_id)
        
        if role is not None:
            query = query.filter(WorkspaceUserModel.role == role)
        
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_count(
        db: Session,
        workspace_id: int | None = None,
        user_id: int | None = None,
        tenant_id: int | None = None,
        role: str | None = None,
    ) -> int:
        """Get total count of workspace users with optional filters."""
        query = db.query(WorkspaceUserModel)
        
        if workspace_id is not None:
            query = query.filter(WorkspaceUserModel.workspace_id == workspace_id)
        
        if user_id is not None:
            query = query.filter(WorkspaceUserModel.user_id == user_id)
        
        if tenant_id is not None:
            query = query.filter(WorkspaceUserModel.tenant_id == tenant_id)
        
        if role is not None:
            query = query.filter(WorkspaceUserModel.role == role)
        
        return query.count()

    @staticmethod
    def get_by_id(db: Session, workspace_user_id: int) -> WorkspaceUserModel | None:
        """Get a single workspace user by ID."""
        return db.query(WorkspaceUserModel).filter(
            WorkspaceUserModel.id == workspace_user_id
        ).first()

    @staticmethod
    def get_by_workspace_and_user(
        db: Session, workspace_id: int, user_id: int
    ) -> WorkspaceUserModel | None:
        """Get a workspace user by workspace and user ID (unique constraint)."""
        return db.query(WorkspaceUserModel).filter(
            WorkspaceUserModel.workspace_id == workspace_id,
            WorkspaceUserModel.user_id == user_id
        ).first()

    @staticmethod
    def create(db: Session, workspace_user_data: dict) -> WorkspaceUserModel:
        """Create a new workspace user."""
        workspace_user = WorkspaceUserModel(**workspace_user_data)
        db.add(workspace_user)
        db.commit()
        db.refresh(workspace_user)
        return workspace_user

    @staticmethod
    def update(
        db: Session, workspace_user: WorkspaceUserModel, workspace_user_data: dict
    ) -> WorkspaceUserModel:
        """Update an existing workspace user."""
        for key, value in workspace_user_data.items():
            if value is not None:
                setattr(workspace_user, key, value)
        
        db.commit()
        db.refresh(workspace_user)
        return workspace_user

    @staticmethod
    def delete(db: Session, workspace_user: WorkspaceUserModel) -> None:
        """Delete a workspace user (remove from workspace)."""
        db.delete(workspace_user)
        db.commit()
