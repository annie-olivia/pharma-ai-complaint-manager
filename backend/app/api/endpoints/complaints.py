from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...database import get_db
from ...models.complaint import Complaint
from ...schemas.complaint import ComplaintCreate, ComplaintResponse

router = APIRouter()


@router.post("/complaints", response_model=ComplaintResponse)
def save_complaint(payload: ComplaintCreate, db: Session = Depends(get_db)):
    complaint = Complaint(**payload.model_dump())
    db.add(complaint)
    db.commit()
    db.refresh(complaint)
    return complaint


@router.get("/complaints", response_model=List[ComplaintResponse])
def list_complaints(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    return db.query(Complaint).order_by(Complaint.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/complaints/{complaint_id}", response_model=ComplaintResponse)
def get_complaint(complaint_id: str, db: Session = Depends(get_db)):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint
