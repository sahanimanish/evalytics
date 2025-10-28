"""Add models table

Revision ID: 003_add_models_table
Revises: 002_add_datasets_table
Create Date: 2025-10-18 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '003_add_models_table'
down_revision = '002_add_datasets_table'
branch_labels = None
depends_on = None


def upgrade():
    """Create models table"""
    op.create_table(
        'models',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('provider', sa.String, nullable=False),
        sa.Column('model_id', sa.String, nullable=False),
        sa.Column('config', postgresql.JSONB, nullable=True),
        sa.Column('is_custom', sa.Boolean, nullable=False, server_default='false'),
        sa.Column('owner_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
        sa.ForeignKeyConstraint(['owner_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_models_owner_id', 'models', ['owner_id'], unique=False)


def downgrade():
    """Drop models table"""
    op.drop_index('ix_models_owner_id', table_name='models')
    op.drop_table('models')
