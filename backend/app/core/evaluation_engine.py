import asyncio
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.evaluation import EvaluationStatus
from datetime import datetime
from app.schemas.evaluation import Evaluation
from app.models.dataset import Dataset # Assuming Dataset is imported for context
# Assuming you will create these models and services
from app.models.evaluation_result import EvaluationResult
from app.services import result_service
from app.database import AsyncSessionLocal
from app.models.model import Model


async def _get_llm_response(model: Model, prompt: str) -> str:
    """
    Placeholder for getting a response from an LLM.
    This should use a client based on model.provider (e.g., openai, anthropic).
    """
    # print(f"  - Getting response from model '{model.name}' for prompt: '{prompt[:30]}...'")
    await asyncio.sleep(0.1) # Simulate network latency
    return f"This is a simulated response for the prompt: {prompt}"


async def _calculate_metrics(metrics_config: List[Dict[str, Any]], prompt: str, response: str, ground_truth: str) -> Dict[str, float]:
    """
    Placeholder for calculating metrics.
    This should iterate through metrics_config and apply the correct logic.
    """
    scores = {}
    for metric in metrics_config:
        metric_name = metric.get('name', 'unknown_metric')
        # print(f"  - Calculating metric: {metric_name}")
        await asyncio.sleep(0.1) # Simulate calculation time
        # Replace with actual metric calculation logic
        scores[metric_name] = round(np.random.uniform(0.4, 0.95), 2)
    return scores


async def run_evaluation_sync(
    evaluation: Evaluation,
    dataset: Dataset,
    model: Model,
    db: AsyncSession # Pass the database session
) -> None:
    """
    Run the evaluation in sync mode.
    This function reads a dataset, generates prompts, gets model responses, 
    calculates metrics, and saves the results.
    """
    # print(f"Running evaluation {evaluation.name} in sync mode.")
    # print(f"Dataset: {dataset.name}")
    # print(f"Model: {model.name}")
    
    evaluation.status = EvaluationStatus.RUNNING
    evaluation.progress = 0
    evaluation.started_at = datetime.utcnow()
    
    # List to hold all results for batch insertion
    all_results_data = []

    try:
        # 1. Read the dataset file
        if dataset.file_type == 'csv':
            df = pd.read_csv(dataset.original_file_path)
        else:
            df = pd.read_excel(dataset.original_file_path, engine='openpyxl')
        # else dataset.file_type:
        #     df = pd.read_excel(dataset.original_file_path, engine='openpyxl')
        # else:
        #     raise ValueError(f"Unsupported file type: {dataset.file_type}")

        # Ensure the dataset file path exists and is accessible
        if not df.empty:
            print(f"Loaded dataset from {dataset.original_file_path} with {len(df)} rows.")
        else:
            raise ValueError("Dataset file is empty or could not be read.")
        
        # 2. Iterate over each row in the dataset
        for index, row in df.iterrows():
            print(f"\nProcessing row {index + 1}/{len(df)}...")
            row_data = row.to_dict()

            # 3. Generate the prompt using the template
            # A simple replacement, can be made more robust (e.g., using Jinja2)
            # prompt = evaluation.prompt_template
            # for col_name, col_value in row_data.items():
            #     prompt = prompt.replace(f"{{{col_name}}}", str(col_value))

            # 4. Get the response from the LLM
            prompt = "test"
            response_text = await _get_llm_response(model, prompt)
            # response_text = "testing"

            # 5. Calculate metrics
            ground_truth = str(row_data.get('ground_truth', 'testing')) # Assuming a 'ground_truth' column
            metric_scores = await _calculate_metrics(evaluation.metrics, prompt, response_text, ground_truth)
            print(f"  - Scores: {metric_scores}")

            # 6. Save the result to the database (placeholder)
            # This part is commented out as it requires the EvaluationResult model and result_service
            result_create = {
                "evaluation_id": evaluation.id,
                "row_index": index,
                "prompt": prompt,
                "response": response_text,
                "ground_truth": ground_truth,
                "metric_scores": metric_scores,
                'row_data': row_data    
            }
            # TODO: Implement actual result saving using result_service.create_result
            all_results_data.append(result_create)
            await result_service.create_evaluation_result(db, result_create)

            # For now, just print and simulate
            print("  - Result for row saved (simulation).")
            
            # Update progress (optional, but good for long-running sync tasks)
            evaluation.progress = (index + 1) / len(df) * 100
            await db.flush() # Flush to update progress in the session
        # await result_service.create_evaluation_result(db, all_results_data)
            
        evaluation.status = EvaluationStatus.COMPLETED
        evaluation.completed_at = datetime.utcnow()
        # update dataset table status like has_evaluations etc.
        dataset = await db.get(Dataset, dataset.id)
        dataset.has_evaluation_results = True
        dataset.last_evaluation_update = datetime.utcnow()
        dataset.status = 'ready'
        await db.commit()
        await db.refresh(dataset)

    except Exception as e:
        print(f"ERROR during evaluation: {e}")
        evaluation.status = EvaluationStatus.FAILED
        evaluation.error_message = str(e)
        raise # Re-raise the exception after updating status
    finally:
        await db.commit() # Commit changes to evaluation status/progress
        await db.refresh(evaluation) # Refresh to get latest state from DB

    print(f"Evaluation {evaluation.name} finished with status: {evaluation.status}.")
