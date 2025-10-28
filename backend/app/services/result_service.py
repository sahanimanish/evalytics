"""
Service layer for evaluation result operations
"""
from typing import Any, List, Dict
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from fastapi import HTTPException, status

from app.models.evaluation_result import EvaluationResult as EvaluationResultModel
from app.models.evaluation import Evaluation # Assuming Evaluation is imported for context
from app.schemas.result import EvaluationResult , MetricSummary, EvaluationSummary
from app.services import project_member_service
from app.models.model import Model



async def get_detailed_results(
    db: AsyncSession,
    evaluation_id: UUID,
    current_user_id: UUID,
    skip: int = 0,
    limit: int = 100
) -> List[EvaluationResult]:
    """
    Get paginated detailed results for an evaluation.
    """
    # First, check if user has access to the project this evaluation belongs to
    eval_result = await db.execute(select(Evaluation).where(Evaluation.id == evaluation_id))
    evaluation = eval_result.scalar_one_or_none()

    if not evaluation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evaluation not found")

    if not await project_member_service.can_access_project(db, evaluation.project_id, current_user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You don't have access to this evaluation's results")

  
    # Fetch results
    results_query = await db.execute(
        select(EvaluationResultModel)
        .where(EvaluationResultModel.evaluation_id == evaluation_id)
        .order_by(EvaluationResultModel.row_index)
        .offset(skip)
        .limit(limit)
    )

    return results_query.scalars().all()

async def get_results_summary(
    db: AsyncSession,
    evaluation_id: UUID,
    current_user_id: UUID
) -> EvaluationSummary:
    """
    Get a summary of results for an evaluation.
    """
    # Check access and get evaluation
    eval_result = await db.execute(select(Evaluation).where(Evaluation.id == evaluation_id))
    evaluation = eval_result.scalar_one_or_none()
    model_result = await db.execute(select(Model).where(Model.id == evaluation.model_id))
    model = model_result.scalar_one_or_none()
    # print("Fetched evaluation for summary:", {**evaluation.__dict__})

    if not evaluation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evaluation not found")

    if not await project_member_service.can_access_project(db, evaluation.project_id, current_user_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You don't have access to this evaluation's summary")

    # This is a placeholder for a more complex aggregation query.
    # A real implementation would iterate through results or use database JSON functions
    # to calculate min, max, avg, stddev for each metric.
    # important: This requires that metrics are stored in a way that allows aggregation.
    evaluation_results_query = await db.execute(
        select(EvaluationResultModel).where(EvaluationResultModel.evaluation_id == evaluation_id)
    )
    evaluation_results = evaluation_results_query.scalars().all()   
    #calculate summaries
    metric_summaries = []
    for metric in evaluation.metrics:
        metric_name = metric.get('name')
        metric_scores = [result.metric_scores.get(metric_name, 0) for result in evaluation_results]
        if metric_scores:
            average_score = sum(metric_scores) / len(metric_scores)
            min_score = min(metric_scores)
            max_score = max(metric_scores)
            std_deviation = (sum((x - average_score) ** 2 for x in metric_scores) / len(metric_scores)) ** 0.5
        else:
            average_score = min_score = max_score = std_deviation = 0.0         
        metric_summaries.append(MetricSummary(
            metric_name=metric_name,
            metric_scores=metric_scores,
            average_score=average_score,
            min_score=min_score,
            max_score=max_score,
            std_deviation=std_deviation,
            total_rows=len(evaluation_results)
        ))


    total_rows_query = await db.execute(select(func.count(EvaluationResultModel.id)).where(EvaluationResultModel.evaluation_id == evaluation_id))
    completed_rows = total_rows_query.scalar_one()
    # implement total_rows=completed_rows, # This should come from the dataset
    total_rows = await db.execute(
        select(func.count()).select_from(EvaluationResultModel).where(EvaluationResultModel.evaluation_id == evaluation_id)
    )
    total_rows = total_rows.scalar_one()
    


    summary = EvaluationSummary(
        id=evaluation.id,
        evaluation_id=evaluation_id,
        metrics=metric_summaries,
        overall_score=sum([m.average_score for m in metric_summaries]) / len(metric_summaries) if metric_summaries else 0.0,
        total_rows=total_rows, # This should come from the dataset
        completed_rows=completed_rows,
        status=evaluation.status,
        name=evaluation.name,
        model_name=model.name if model else None,
        updated_at=evaluation.updated_at
    )

    return summary

async def create_evaluation_result(
    db: AsyncSession,
    result_data: Dict[str, Any]
) -> EvaluationResult:
    """
    Create a single evaluation result.
    """
    evaluation_result = EvaluationResultModel(**result_data)
    db.add(evaluation_result)
    await db.flush() # Use flush to get ID if needed, but don't commit here
    return evaluation_result

async def create_evaluation_results_batch(
    db: AsyncSession,
    results_data: List[Dict[str, Any]]
) -> List[EvaluationResult]:
    """
    Create multiple evaluation results in a batch.
    """
    print("Creating batch of evaluation results...", len(results_data))
    print(results_data)
    evaluation_results = [EvaluationResultModel(**data) for data in results_data]
    db.add_all(evaluation_results)
    # No flush needed here if we commit after the loop in evaluation_engine
    # If IDs are needed before commit, then flush.
    # For now, we'll assume commit happens outside this function.
    return evaluation_results
