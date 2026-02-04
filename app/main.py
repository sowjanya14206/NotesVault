from fastapi import FastAPI
from app.database.models import Base
from app.database.session import engine
from app.routes import auth, notes

app = FastAPI()

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

# Mount the static directory
app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(auth.router)
app.include_router(notes.router)

@app.get("/")
async def read_root():
    return FileResponse('static/index.html')

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)