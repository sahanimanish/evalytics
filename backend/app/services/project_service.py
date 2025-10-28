from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status

from app.models.project import Project as ProjectModel
from app.models.dataset import Dataset
from app.models.evaluation import Evaluation
from app.models.project_member import ProjectMember as ProjectMemberModel
from app.schemas.project import ProjectCreate, Project as ProjectSchema

from app.models.project import Project
from app.models.project_member import ProjectMember
from app.schemas.project import ProjectDetails, ProjectDetailsEvaluation
from app.services import project_member_service

async def get_projects_by_member(db: AsyncSession, user_id: UUID) -> List[ProjectSchema]:
    """
    Get all projects a user is a member of.
    """
    # Subquery to count datasets per project
    dataset_count_subquery = (
        select(func.count(Dataset.id))
        .where(Dataset.project_id == ProjectModel.id)
        .label("dataset_count")
    )

    # Subquery to count evaluations per project
    evaluation_count_subquery = (
        select(func.count(Evaluation.id))
        .where(Evaluation.project_id == ProjectModel.id)
        .label("evaluation_count")
    )

    stmt = (
        select(
            ProjectModel,
            dataset_count_subquery,
            evaluation_count_subquery
        )
        .join(ProjectMemberModel, ProjectModel.id == ProjectMemberModel.project_id)
        .where(ProjectMemberModel.user_id == user_id)
        .order_by(ProjectModel.updated_at.desc())
    )
    result = await db.execute(stmt)
    
    # Process the result from tuples (project, dataset_count, evaluation_count) into Project objects
    projects = []
    for project_model, dataset_count, evaluation_count in result.all():
        project_schema = ProjectSchema.model_validate(project_model)
        project_schema.dataset_count = dataset_count
        project_schema.evaluation_count = evaluation_count
        projects.append(project_schema)
    return projects

async def create_project(db: AsyncSession, project_create: ProjectCreate, creator_id: UUID) -> ProjectModel:
    # Create the project
    project = ProjectModel(
        **project_create.model_dump(),
        #owner_id=creator_id  # Explicitly set the owner
    )
    db.add(project)
    await db.flush() # Flush to get the project.id

    # Add the creator as the first admin member
    ##creator_id = str(creator_id)
    initial_member = ProjectMemberModel(
        project_id=project.id, 
        user_id=creator_id, 
        role='admin', 
        added_by=creator_id
    )
    db.add(initial_member)

    await db.commit()
    # Refresh the project to load the relationships, especially the new member
    await db.refresh(project, attribute_names=["members"])
    return project



async def get_project_details(
    db: AsyncSession,
    project_id: UUID,
    current_user_id: UUID
) -> Optional[ProjectDetails]:
    """
    Get a project with its datasets, evaluations, and member count.

    Args:
        db: Database session
        project_id: Project UUID
        current_user_id: Current user's UUID

    Returns:
        The project details or None if not found/no access.

    Raises:
        HTTPException: If user doesn't have access to the project.
    """
    if not await project_member_service.can_access_project(db, project_id, current_user_id, required_role='viewer'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this project"
        )

    result = await db.execute(
        select(Project)
        .options(
            selectinload(Project.datasets),
            selectinload(Project.evaluations).selectinload(Evaluation.model),
            selectinload(Project.evaluations).selectinload(Evaluation.dataset)
        )
        .where(Project.id == project_id)
    )
    project = result.scalar_one_or_none()

    if not project:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found")

    # Get member count
    member_count_result = await db.execute(
        select(func.count(ProjectMember.id)).where(ProjectMember.project_id == project_id)
    )
    member_count = member_count_result.scalar_one()

    # Manually construct the detailed evaluations to include model/dataset names
    evaluations_details = []
    for evaluation in project.evaluations:
        # print({**evaluation.__dict__})
        evaluation.metrics = [metric['name'] for metric in evaluation.metrics]
        eval_detail = ProjectDetailsEvaluation.model_validate(evaluation)
        if evaluation.model:
            eval_detail.model_name = evaluation.model.name
        if evaluation.dataset:
            eval_detail.dataset_name = evaluation.dataset.name
        evaluations_details.append(eval_detail)

    # Construct the final response
    # Create a dictionary from the project model and add the extra fields
    project_data = {**project.__dict__, "member_count": member_count}
    project_details = ProjectDetails.model_validate(project_data)
    
    project_details.datasets = project.datasets
    project_details.evaluations = evaluations_details

    return project_details
