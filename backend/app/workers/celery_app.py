from celery import Celery

celery_app = Celery("clarityeval")
from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "clarityeval",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.workers.evaluation_worker"]
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_default_queue="default",
    worker_prefetch_multiplier=1,
    task_acks_late=True,
)
