import os
from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List
import json

from . import models, schemas
from .database import engine, get_db, SessionLocal
from .ws_manager import manager

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Boutique AR Room API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Optional: Seed the database if using SQLite fallback and it's empty
def seed_db_if_empty():
    db = SessionLocal()
    try:
        if db.query(models.Dress).count() == 0:
            print("Seeding database...")
            dresses = [
                models.Dress(name='Realistic Dress Shirt', sku='SKU-RDS-001', asset_path='/assets/models/realistic_dress_shirt.glb', price=125.00),
                models.Dress(name='Steampunk Captain Uniform', sku='SKU-SCU-002', asset_path='/assets/models/steampunk_airship_captain_dress_uniform.glb', price=1450.00),
                models.Dress(name='Elegant Dress', sku='SKU-ED-003', asset_path='/assets/models/dress.glb', price=890.00)
            ]
            db.add_all(dresses)
            db.commit()
    finally:
        db.close()

seed_db_if_empty()


# REST Endpoints
@app.get("/api/dresses", response_model=List[schemas.DressOut])
def get_dresses(db: Session = Depends(get_db)):
    dresses = db.query(models.Dress).all()
    return dresses

@app.post("/api/sessions", response_model=schemas.SessionOut)
def create_or_update_session(session: schemas.SessionCreate, db: Session = Depends(get_db)):
    db_session = models.CustomerSession(
        room_id=session.room_id,
        current_dress_id=session.current_dress_id,
        calculated_shoulder_width=session.calculated_shoulder_width
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session


# WebSocket Endpoint
@app.websocket("/ws/room")
async def websocket_endpoint(websocket: WebSocket, client: str = "unknown", room_id: str = "room_101"):
    await manager.connect(websocket, room_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Expecting JSON data: {"event": "change_dress", ...}
            try:
                payload = json.loads(data)
                # Broadcast the event to all clients in the room (e.g. tablet -> mirror)
                await manager.broadcast_to_room(room_id, payload)
            except json.JSONDecodeError:
                print("Invalid JSON received")
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)

# Mount static folders
os.makedirs("frontend/tablet", exist_ok=True)
os.makedirs("frontend/mirror", exist_ok=True)
os.makedirs("assets", exist_ok=True)

app.mount("/tablet", StaticFiles(directory="frontend/tablet", html=True), name="tablet")
app.mount("/mirror", StaticFiles(directory="frontend/mirror", html=True), name="mirror")
app.mount("/assets", StaticFiles(directory="assets"), name="assets")
