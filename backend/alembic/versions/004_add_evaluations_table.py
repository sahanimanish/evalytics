"""Add evaluations table

Revision ID: 004_add_evaluations_table
Revises: 003_add_models_table
Create Date: 2025-10-18 13:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic
revision = '004_add_evaluations_table'
down_revision = '003_add_models_table'
branch_labels = None
depends_on = None


def upgrade():
    """Create evaluations table"""
    op.create_table(
        'evaluations',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('project_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('dataset_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('model_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('metrics', postgresql.JSONB, nullable=False),
        sa.Column('prompt_template', sa.Text, nullable=True),
        sa.Column('status', sa.String(50), nullable=False, server_default='pending'),
        sa.Column('progress', sa.Float, nullable=False, server_default='0.0'),
        sa.Column('error_message', sa.Text, nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
        sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['dataset_id'], ['datasets.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['model_id'], ['models.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index('ix_evaluations_project_id', 'evaluations', ['project_id'], unique=False)
    op.create_index('ix_evaluations_dataset_id', 'evaluations', ['dataset_id'], unique=False)
    op.create_index('ix_evaluations_model_id', 'evaluations', ['model_id'], unique=False)


def downgrade():
    """Drop evaluations table"""
    op.drop_index('ix_evaluations_model_id', table_name='evaluations')
    op.drop_index('ix_evaluations_dataset_id', table_name='evaluations')
    op.drop_index('ix_evaluations_project_id', table_name='evaluations')
    op.drop_table('evaluations')
