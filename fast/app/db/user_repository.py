from datetime import datetime

from sqlalchemy.orm import Session

from ..model.user_model import UserModel


class UserRepository:
    """Repository for user database operations."""

    @staticmethod
    def get_list(
        db: Session, skip: int = 0, limit: int = 100, search: str | None = None
    ) -> list[UserModel]:
        """Get list of users with optional search filter."""
        query = db.query(UserModel)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (UserModel.full_name.like(search_filter)) 
                | (UserModel.email.like(search_filter))
                | (UserModel.phone_number.like(search_filter))
            )
        
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def get_count(db: Session, search: str | None = None) -> int:
        """Get total count of users with optional search filter."""
        query = db.query(UserModel)
        
        if search:
            search_filter = f"%{search}%"
            query = query.filter(
                (UserModel.full_name.like(search_filter)) 
                | (UserModel.email.like(search_filter))
                | (UserModel.phone_number.like(search_filter))
            )
        
        return query.count()

    @staticmethod
    def get_by_id(db: Session, user_id: int) -> UserModel | None:
        """Get a single user by ID."""
        return db.query(UserModel).filter(UserModel.id == user_id).first()

    @staticmethod
    def get_by_email(db: Session, email: str) -> UserModel | None:
        """Get a single user by email."""
        return db.query(UserModel).filter(UserModel.email == email).first()

    @staticmethod
    def create(db: Session, user_data: dict) -> UserModel:
        """Create a new user."""
        user = UserModel(**user_data)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update(db: Session, user: UserModel, user_data: dict) -> UserModel:
        """Update an existing user."""
        for key, value in user_data.items():
            if value is not None:
                setattr(user, key, value)
        
        user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete(db: Session, user: UserModel) -> None:
        """Delete a user (hard delete)."""
        db.delete(user)
        db.commit()

    @staticmethod
    def soft_delete(db: Session, user: UserModel) -> UserModel:
        """Soft delete a user by setting status to 'Inactive'."""
        user.status = "Inactive"
        user.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def update_last_login(db: Session, user: UserModel) -> UserModel:
        """Update user's last login timestamp."""
        user.last_login_at = datetime.utcnow()
        db.commit()
        db.refresh(user)
        return user
