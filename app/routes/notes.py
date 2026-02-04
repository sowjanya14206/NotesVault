from fastapi import APIRouter, Depends, HTTPException
from uuid import UUID
from sqlalchemy.orm import Session
from typing import List

from app.database.session import get_db
from app.schemas.notes_schemas import NoteCreate, NoteResponse
from app.services import notes_services
from app.core.deps import get_current_user

router = APIRouter(prefix="/notes", tags=["notes"])

@router.post("/", response_model=NoteResponse)
def create_note(
    note: NoteCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return notes_services.create_note(db, current_user.id, note)

@router.get("/", response_model=List[NoteResponse])
def get_notes(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    return notes_services.get_notes(db, current_user.id, skip, limit)

@router.put("/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: UUID,
    note: NoteCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return notes_services.update_note(db, note_id, current_user.id, note)

@router.delete("/{note_id}")
def delete_note(
    note_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    notes_services.delete_note(db, note_id, current_user.id)

@router.get("/search", response_model=List[NoteResponse])
def search_notes(
    q: str,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return notes_services.search_notes(db, current_user.id, q, skip, limit)