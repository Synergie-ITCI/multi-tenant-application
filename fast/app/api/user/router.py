from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from ...db import get_db
from ...db.user_repository import UserRepository
from ...schema.user_schema import UserCreate, UserLogin, UserRead, UserUpdate
from ...security.auth import get_current_user
from ...security.security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserRead])
def list_users(
    response: Response,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    search: str | None = None,
    skip: int = 0,
    limit: int = 100,
):
    """List all users with pagination and optional search. (Protected)"""
    total = UserRepository.get_count(db, search=search)
    response.headers["X-Total-Count"] = str(total)
    return UserRepository.get_list(db, skip=skip, limit=limit, search=search)


@router.post("", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_new_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Create a new user. (Protected)"""
    # Check if email already exists
    existing_user = UserRepository.get_by_email(db, payload.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User with email '{payload.email}' already exists",
        )
    
    # Hash the password before storing
    user_data = payload.model_dump(exclude={"password"})
    user_data["password_hash"] = hash_password(payload.password)
    
    return UserRepository.create(db, user_data)


@router.get("/me", response_model=UserRead)
def get_current_user_info(
    current_user = Depends(get_current_user),
):
    """Get current authenticated user's information."""
    return current_user


@router.get("/{user_id}", response_model=UserRead)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Get a single user by ID. (Protected)"""
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found",
        )
    return user


@router.put("/{user_id}", response_model=UserRead)
def update_existing_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    """Update an existing user. (Protected)"""
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found",
        )
    
    # Check if email is being updated and if it already exists
    if payload.email and payload.email != user.email:
        existing_user = UserRepository.get_by_email(db, payload.email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"User with email '{payload.email}' already exists",
            )
    
    # Prepare update data
    user_data = payload.model_dump(exclude_unset=True, exclude={"password"})
    
    # Hash password if provided
    if payload.password:
        user_data["password_hash"] = hash_password(payload.password)
    
    return UserRepository.update(db, user, user_data)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    hard_delete: bool = False,
):
    """
    Delete a user. (Protected)
    
    By default, performs a soft delete (sets status to 'Inactive').
    Use hard_delete=true query parameter for permanent deletion.
    """
    user = UserRepository.get_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found",
        )
    
    if hard_delete:
        UserRepository.delete(db, user)
    else:
        UserRepository.soft_delete(db, user)
    
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/login")
def login_user(
    payload: UserLogin,
    db: Session = Depends(get_db),
):
    """
    Authenticate a user with email and password.
    Returns JWT access token and user data.
    """
    user = UserRepository.get_by_email(db, payload.email)
    
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    
    if user.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )
    
    # Update last login timestamp
    UserRepository.update_last_login(db, user)
    
    # Create JWT access token
    access_token = create_access_token(
        user_id=user.id,
        email=user.email,
        full_name=user.full_name,
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserRead.model_validate(user),
    }

