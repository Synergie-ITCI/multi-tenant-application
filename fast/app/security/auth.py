"""
Authentication dependencies for protected routes.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from ..db import get_db
from ..db.user_repository import UserRepository
from ..model.user_model import UserModel
from .security import decode_access_token

# HTTP Bearer scheme for extracting JWT tokens
bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> UserModel:
    """
    Dependency to get the current authenticated user from JWT token.
    
    Args:
        credentials: HTTP Bearer token credentials
        db: Database session
        
    Returns:
        The authenticated user object
        
    Raises:
        HTTPException: 401 if token is invalid or user not found
        HTTPException: 403 if user account is inactive
    """
    try:
        # Decode the JWT token
        payload = decode_access_token(credentials.credentials)
        user_id: int = int(payload.get("sub"))
        
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token",
                headers={"WWW-Authenticate": "Bearer"},
            )
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Get user from database
    user = UserRepository.get_by_id(db, user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if user is active
    if user.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )
    
    return user


def get_current_active_user(
    current_user: UserModel = Depends(get_current_user),
) -> UserModel:
    """
    Dependency to get the current active user.
    
    This is an alias for get_current_user for clarity in route definitions.
    
    Args:
        current_user: The authenticated user
        
    Returns:
        The authenticated active user
    """
    return current_user


# Optional: For future role-based access control
def require_admin(
    current_user: UserModel = Depends(get_current_user),
) -> UserModel:
    """
    Dependency to require admin privileges.
    
    Note: Currently checks if email is admin@example.com.
    TODO: Implement proper role-based access control.
    
    Args:
        current_user: The authenticated user
        
    Returns:
        The authenticated admin user
        
    Raises:
        HTTPException: 403 if user is not an admin
    """
    if current_user.email != "admin@example.com":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required",
        )
    return current_user
