from typing import TypedDict, Optional


class ComplaintAgentState(TypedDict):
    intent: str                          # "log" | "edit" | "extract"
    user_message: str
    document_text: Optional[str]
    existing_complaint: dict
    complaint_data: dict
    risk_assessment: dict
    completeness: dict
    ai_response_message: str
