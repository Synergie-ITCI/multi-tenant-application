from sqlalchemy import BigInteger, Column, DateTime, Enum, String
from sqlalchemy.sql import func

from ..db import Base


class TenantModel(Base):
    """Database model for tenants table."""
    
    __tablename__ = "tenants"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(150), nullable=False)
    slug = Column(String(80), nullable=False, unique=True)
    status = Column(
        Enum("Active", "Suspended", "Deleted", name="tenant_status"),
        nullable=False,
        default="Active",
    )
    plan_code = Column(String(50), nullable=False, default="FREE")
    timezone = Column(String(50), nullable=False, default="Asia/Kolkata")
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())
