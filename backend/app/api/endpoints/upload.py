import io
import uuid
import logging
import pdfplumber
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from ...schemas.complaint import ChatResponse
from ...agents.graph import complaint_graph

logger = logging.getLogger(__name__)
router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_EXTENSIONS = {".pdf", ".txt", ".eml", ".email"}
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "text/plain",
    "message/rfc822",
    "application/octet-stream",  # some clients send this for .eml
}


@router.post("/upload", response_model=ChatResponse)
async def upload_document(
    file: UploadFile = File(...),
    session_id: str = Form(default=""),
):
    if not session_id:
        session_id = str(uuid.uuid4())

    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported file type. Allowed: PDF, TXT, EML.")

    content_type = (file.content_type or "").split(";")[0].strip().lower()
    if content_type and content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail="Unsupported file type. Allowed: PDF, TXT, EML.")

    contents = await file.read()

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 10 MB.")

    document_text = ""
    try:
        if filename.lower().endswith(".pdf"):
            with pdfplumber.open(io.BytesIO(contents)) as pdf:
                for page in pdf.pages:
                    text = page.extract_text()
                    if text:
                        document_text += text + "\n"
        else:
            document_text = contents.decode("utf-8", errors="ignore")
    except Exception as e:
        logger.error("Document read error: %s", e, exc_info=True)
        raise HTTPException(status_code=400, detail="Could not read the document. Please check the file and try again.")

    if not document_text.strip():
        raise HTTPException(status_code=400, detail="No text could be extracted from the document.")

    try:
        initial_state = {
            "intent": "extract",
            "user_message": "",
            "document_text": document_text,
            "existing_complaint": {},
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
            message=result.get("ai_response_message", "Document processed."),
            session_id=session_id,
        )
    except Exception as e:
        logger.error("Document processing error: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="An error occurred while processing the document.")
