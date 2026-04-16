from sqlalchemy import BigInteger, Column, DateTime, Enum, String
from sqlalchemy.sql import func

from ..db import Base


class UserModel(Base):
    """Database model for users table."""
    
    __tablename__ = "users"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    email = Column(String(255), nullable=False, unique=True)
    full_name = Column(String(150), nullable=False)
    password_hash = Column(String(255), nullable=False)
    status = Column(
        Enum("Active", "Inactive", name="user_status"),
        nullable=False,
        default="Active",
    )
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=True, onupdate=func.now())
    phone_number = Column(String(45), nullable=False)
