from sqlalchemy import Column, String, Integer, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB , JSON
from sqlalchemy.orm import relationship
from app.database import Base
import uuid
from datetime import datetime

class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    original_file_path = Column(String, nullable=False)
    processed_file_path = Column(String, nullable=True)
    file_type = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    original_columns = Column(JSON, nullable=True)
    processed_columns = Column(JSON, nullable=True)
    row_count = Column(Integer, nullable=False)
    has_evaluation_results = Column(Boolean, nullable=False, default=False)
    last_evaluation_update = Column(DateTime(timezone=True), nullable=True)
    status = Column(String(50), nullable=False, default="processing")
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    project = relationship("Project", back_populates="datasets")