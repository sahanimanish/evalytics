"""Add datasets table

Revision ID: 002_add_datasets_table
Revises: 001_add_project_members
Create Date: 2025-10-18 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '002_add_datasets_table'
down_revision = '001_add_project_members'
branch_labels = None
depends_on = None


def upgrade():
    """Create datasets table"""
    op.create_table(
        'datasets',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('description', sa.Text, nullable=True),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('original_file_path', sa.String, nullable=False),
        sa.Column('processed_file_path', sa.String, nullable=True),
        sa.Column('file_type', sa.String(50), nullable=False),
        sa.Column('file_size', sa.Integer, nullable=False),
        sa.Column('original_columns', postgresql.JSONB, nullable=True),
        sa.Column('processed_columns', postgresql.JSONB, nullable=True),
        sa.Column('row_count', sa.Integer, nullable=False),
        sa.Column('has_evaluation_results', sa.Boolean, nullable=False, server_default='false'),
        sa.Column('last_evaluation_update', sa.DateTime(timezone=True), nullable=True),
        sa.Column('status', sa.String(50), nullable=False, server_default='processing'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_datasets_project_id', 'datasets', ['project_id'], unique=False)


def downgrade():
    """Drop datasets table"""
    op.drop_index('ix_datasets_project_id', table_name='datasets')
    op.drop_table('datasets')
