import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from ..database import Base


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    complaint_source = Column(String(255))
    customer_name = Column(String(255))
    product_name = Column(String(255))
    product_strength = Column(String(100))
    batch_number = Column(String(100))
    manufacturing_date = Column(String(50))
    expiry_date = Column(String(50))
    quantity_affected = Column(String(255))
    complaint_type = Column(String(100))
    complaint_date = Column(String(50))
    description = Column(Text)
    severity = Column(String(50))
    priority = Column(String(50))
    risk_score = Column(Integer)
    regulatory_reportable = Column(Boolean, default=False)
    suggested_action = Column(Text)
    root_cause_hypothesis = Column(Text)
    capa_recommendation = Column(Text)
    complaint_summary = Column(Text)
    status = Column(String(100), default="Pending Triage")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
