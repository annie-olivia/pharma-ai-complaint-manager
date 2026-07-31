import logging
from fastapi import APIRouter, HTTPException
from ...schemas.complaint import ChatRequest, ChatResponse
from ...agents.graph import complaint_graph

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def process_chat(request: ChatRequest):
    try:
        initial_state = {
            "intent": "",
            "user_message": request.message,
            "document_text": None,
            "existing_complaint": request.existing_complaint or {},
            "complaint_data": {},
            "risk_assessment": {},
            "completeness": {},
            "ai_response_message": "",
        }
        result = complaint_graph.invoke(initial_state)
        return ChatResponse(
            complaint_data=result.get("complaint_data", {}),
            risk_assessment=result.get("risk_assessment", {}),
            completeness=result.get("completeness", {}),
            message=result.get("ai_response_message", "Processing complete."),
            session_id=request.session_id,
        )
    except Exception as e:
        logger.error("Chat processing error: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="An error occurred while processing your request.")
