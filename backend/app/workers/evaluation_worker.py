import asyncio
from celery import current_task
from uuid import UUID
from app.workers.celery_app import celery_app
from app.database import AsyncSessionLocal
from app.models.evaluation import Evaluation # Import Evaluation model
from app.models.dataset import Dataset # Import Dataset model
from app.models.model import Model # Import Model model
from app.core.evaluation_engine import run_evaluation_sync # Import the standalone function
from app.services import evaluation_service, dataset_service, model_service

@celery_app.task(bind=True)
def run_evaluation_task(self, evaluation_id: str):
    """Background task to run evaluation"""
    
    async def async_run():
        db: AsyncSession = AsyncSessionLocal()
        try:
            eval_id_uuid = UUID(evaluation_id)

            # Update status to running
            await evaluation_service.update_evaluation_status(db, eval_id_uuid, "running", 0)
            
            # Get evaluation details from database
            # Note: The user ID is not available in the worker context.
            # Authorization checks are done before queuing the task.
            # We need a way to get data without the user context here.
            # For now, we assume a temporary bypass or internal service-to-service auth.
            # A better approach would be to pass the user_id or use a service account.
            evaluation = await db.get(evaluation_service.Evaluation, eval_id_uuid)
            if not evaluation:
                raise Exception("Evaluation not found in worker.")

            dataset = await db.get(dataset_service.Dataset, evaluation.dataset_id)
            if not dataset:
                raise Exception("Dataset not found in worker.")
            
            model = await db.get(model_service.Model, evaluation.model_id)
            if not model:
                raise Exception("Model not found in worker.")
            
            # Progress callback
            async def progress_callback(eval_id: str, progress: int):
                await evaluation_service.update_evaluation_status(db, UUID(eval_id), "running", progress)
                self.update_state(
                    state="PROGRESS",
                    meta={"current": progress, "total": 100}
                )
            
            # Run evaluation
            engine = EvaluationEngine()
            results = await engine.run_evaluation(
                evaluation_id,
                dataset_rows,
                model_config,
                evaluation.metrics,
                progress_callback
            )
            
            # Save results
            await save_evaluation_results(evaluation_id, results)
            
            # Update status to completed
            await update_evaluation_status(evaluation_id, "completed", 100)
            
            return {"status": "completed", "results_count": len(results)}
            
        except Exception as e:
            await update_evaluation_status(evaluation_id, "failed", 0, str(e))
            raise
    
    # Run async function in event loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        return loop.run_until_complete(async_run())
    finally:
        loop.close()