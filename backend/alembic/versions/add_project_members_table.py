"""Add project members table

Revision ID: 001_add_project_members
Revises: (previous_revision_id)
Create Date: 2024-01-15 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '001_add_project_members'
down_revision = '000_create_initial_tables'  # Update this to your previous migration
branch_labels = None
depends_on = None


def upgrade():
    """Create project_members table and indexes"""
    op.create_table(
        'project_members',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('role', sa.String(20), nullable=False),
        sa.Column('added_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('added_by', postgresql.UUID(as_uuid=True), nullable=False),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['added_by'], ['users.id']),
        sa.UniqueConstraint('project_id', 'user_id', name='uq_project_user'),
        sa.CheckConstraint("role IN ('viewer', 'editor', 'admin')", name='check_valid_role')
    )
    
    # Create indexes for performance
    op.create_index('idx_project_members_project', 'project_members', ['project_id'])
    op.create_index('idx_project_members_user', 'project_members', ['user_id'])


def downgrade():
    """Drop project_members table and indexes"""
    op.drop_index('idx_project_members_user', table_name='project_members')
    op.drop_index('idx_project_members_project', table_name='project_members')
    op.drop_table('project_members')
