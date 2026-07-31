from fastapi import APIRouter
from .endpoints.chat import router as chat_router
from .endpoints.upload import router as upload_router
from .endpoints.complaints import router as complaints_router

api_router = APIRouter()
api_router.include_router(chat_router, tags=["AI Chat"])
api_router.include_router(upload_router, tags=["Document Upload"])
api_router.include_router(complaints_router, tags=["Complaints"])
