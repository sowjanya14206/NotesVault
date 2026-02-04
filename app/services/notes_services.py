from unittest import skip
from fastapi import HTTPException
from sqlalchemy import func, or_
from sqlalchemy.orm import Session
from app.database.models import Note


def create_note(db: Session, user_id, data):
    note = Note(
        title=data.title,
        content=data.content,
        user_id=user_id
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

# def get_notes_by_user(db: Session, user_id):
#     return db.query(Note).filter(Note.user_id == user_id).all()

def get_notes(db: Session, user_id, skip: int = 0, limit: int = 10):
    return (
        db.query(Note)
        .filter(Note.user_id == user_id)
        .offset(skip)
        .limit(limit)
        .all()
    )

def get_note_by_id(db: Session, note_id, user_id):
    note = (
        db.query(Note)
        .filter(Note.id == note_id, Note.user_id == user_id)
        .first()
    )
    if not note:
        raise  HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found"
        )
    return note

def update_note(db: Session, note_id, user_id, data):
    note =get_note_by_id(db, note_id, user_id)
    note.title = data.title
    note.content = data.content
    db.commit()
    db.refresh(note)
    return note

def delete_note(db: Session, note_id, user_id):
    note = get_note_by_id(db, note_id, user_id)
    db.delete(note)
    db.commit()

def search_notes(db: Session, user_id, query: str,skip: int = 0,
    limit: int = 10,):
    ts_query = func.websearch_to_tsquery("english", query)

    return (
        db.query(Note)
        .filter(
            Note.user_id == user_id,
            or_(
                Note.search_vector.op("@@")(ts_query),
                Note.title.ilike(f"%{query}%"),
                Note.content.ilike(f"%{query}%"),
            ),
        )
        .order_by(func.ts_rank(Note.search_vector, ts_query).desc())
        .offset(skip)
        .limit(limit)
        .all()
    )