from pydantic import BaseModel, ConfigDict
from sqlalchemy import UUID
from uuid import UUID

class NoteCreate(BaseModel):
    title: str
    content: str

class NoteResponse(BaseModel):
    id: UUID
    title: str
    content: str 
    model_config = ConfigDict(from_attributes=True)