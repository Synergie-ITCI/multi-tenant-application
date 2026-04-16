"""Initial migration - tenants table already exists

Revision ID: 001_initial
Revises: 
Create Date: 2026-02-14 15:01:45.647091

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """
    Initial migration - tenants table already exists in database.
    This migration is a baseline for future changes.
    """
    pass


def downgrade() -> None:
    """
    No downgrade needed for baseline migration.
    """
    pass
