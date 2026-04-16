from sqlalchemy import BigInteger, Column, DateTime, Enum, ForeignKey
from sqlalchemy.sql import func

from ..db import Base


class WorkspaceUserModel(Base):
    """Database model for workspace_users table."""
    
    __tablename__ = "workspace_users"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    tenant_id = Column(
        BigInteger, 
        ForeignKey("tenants.id", ondelete="CASCADE"), 
        nullable=False,
        index=True
    )
    workspace_id = Column(
        BigInteger,
        ForeignKey("workspaces.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id = Column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    role = Column(
        Enum("owner", "admin", "member", "viewer", name="workspace_user_role"),
        nullable=False,
        default="member",
    )
    joined_at = Column(DateTime, nullable=False, server_default=func.now())
