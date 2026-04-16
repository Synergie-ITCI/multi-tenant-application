from sqlalchemy import BigInteger, Column, DateTime, Enum, ForeignKey, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from ..db import Base


class WorkspaceModel(Base):
    """Database model for workspaces table."""
    
    __tablename__ = "workspaces"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    tenant_id = Column(
        BigInteger,
        ForeignKey("tenants.id", name="fk_workspace_tenant"),
        nullable=False,
        index=True,
    )
    name = Column(String(120), nullable=False)
    code = Column(String(50), nullable=True)
    status = Column(
        Enum("Active", "Archived", name="workspace_status"),
        nullable=False,
        default="Active",
    )
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=True, onupdate=func.now())
    
    # Relationship to tenant (optional, for eager loading)
    # tenant = relationship("TenantModel", backref="workspaces")
