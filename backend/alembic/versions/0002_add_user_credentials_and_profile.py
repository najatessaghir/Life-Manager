"""add user credentials and profile

Revision ID: 0002
Revises: 0001
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002"
down_revision: str | Sequence[str] | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("password_hash", sa.String(), nullable=True))
    op.add_column("users", sa.Column("wake_time", sa.Time(), nullable=True))
    op.add_column("users", sa.Column("sleep_time", sa.Time(), nullable=True))
    op.add_column(
        "users",
        sa.Column("food_preferences", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
    )
    op.add_column(
        "users", sa.Column("interests", postgresql.JSONB(astext_type=sa.Text()), nullable=True)
    )


def downgrade() -> None:
    op.drop_column("users", "interests")
    op.drop_column("users", "food_preferences")
    op.drop_column("users", "sleep_time")
    op.drop_column("users", "wake_time")
    op.drop_column("users", "password_hash")
