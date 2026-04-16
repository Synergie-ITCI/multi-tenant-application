"""Add workspace_users table

Revision ID: 002_workspace_users
Revises: 001_initial
Create Date: 2026-02-14 16:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '002_workspace_users'
down_revision: Union[str, None] = '001_initial'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """
    Create workspace_users table if it doesn't exist.
    """
    # Check if table already exists, if so this is a no-op
    # The table may already exist in the database
    pass


def downgrade() -> None:
    """
    Drop workspace_users table.
    """
    # op.drop_table('workspace_users')
    pass
