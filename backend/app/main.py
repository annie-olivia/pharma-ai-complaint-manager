from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .api.routes import api_router
from .config import settings
from . import models  # noqa: registers all ORM models with SQLAlchemy

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Complaint Management System",
    description="AI-Powered Customer Complaint Management for Pharmaceutical QMS",
    version="1.0.0",
    docs_url="/docs" if settings.enable_docs else None,
    redoc_url="/redoc" if settings.enable_docs else None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.allowed_origins.split(",")],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(api_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "Complaint Management System"}
