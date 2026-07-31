from pydantic import BaseModel, Field
from typing import Optional, List
from uuid import UUID
from datetime import datetime


class ComplaintExtraction(BaseModel):
    complaint_source: Optional[str] = Field(None, description="Source of complaint")
    customer_name: Optional[str] = Field(None, description="Customer name")
    product_name: Optional[str] = Field(None, description="Product name")
    product_strength: Optional[str] = Field(None, description="Strength or grade")
    batch_number: Optional[str] = Field(None, description="Batch or lot number")
    manufacturing_date: Optional[str] = Field(None, description="Manufacturing date YYYY-MM-DD")
    expiry_date: Optional[str] = Field(None, description="Expiry date YYYY-MM-DD")
    quantity_affected: Optional[str] = Field(None, description="Quantity affected with units")
    complaint_type: Optional[str] = Field(None, description="Physical/Chemical/Microbiological/Labeling/Packaging/Other")
    complaint_date: Optional[str] = Field(None, description="Date of complaint YYYY-MM-DD")
    description: Optional[str] = Field(None, description="Detailed complaint description")


class RiskAssessmentResult(BaseModel):
    severity: str = Field(..., description="Critical/Major/Minor")
    priority: str = Field(..., description="High/Medium/Low")
    risk_score: int = Field(..., description="Risk score 1-10")
    regulatory_reportability: bool = Field(..., description="Requires regulatory reporting")
    suggested_action: str = Field(..., description="Recommended next action")
    root_cause_hypothesis: str = Field(..., description="Likely root cause")
    capa_recommendation: str = Field(..., description="CAPA recommendation")
    complaint_summary: str = Field(..., description="Executive summary")


class CompletenessResult(BaseModel):
    is_complete: bool
    missing_fields: List[str]
    completeness_score: int
    message: str


class ChatRequest(BaseModel):
    message: str = Field(..., max_length=4000)
    session_id: str = Field(..., max_length=100)
    existing_complaint: Optional[dict] = None


class ChatResponse(BaseModel):
    complaint_data: dict
    risk_assessment: dict
    completeness: dict
    message: str
    session_id: str


class ComplaintCreate(BaseModel):
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    product_strength: Optional[str] = None
    batch_number: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    quantity_affected: Optional[str] = None
    complaint_type: Optional[str] = None
    complaint_date: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    priority: Optional[str] = None
    risk_score: Optional[int] = None
    regulatory_reportable: Optional[bool] = None
    suggested_action: Optional[str] = None
    root_cause_hypothesis: Optional[str] = None
    capa_recommendation: Optional[str] = None
    complaint_summary: Optional[str] = None


class ComplaintResponse(ComplaintCreate):
    id: UUID
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
