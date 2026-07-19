from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DressBase(BaseModel):
    name: str
    sku: str
    asset_path: str
    texture_url: Optional[str] = None
    price: float

class DressOut(DressBase):
    id: int

    class Config:
        from_attributes = True

class SessionCreate(BaseModel):
    room_id: str
    current_dress_id: Optional[int] = None
    calculated_shoulder_width: Optional[float] = None

class SessionOut(BaseModel):
    id: int
    room_id: str
    current_dress_id: Optional[int] = None
    calculated_shoulder_width: Optional[float] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class WSEvent(BaseModel):
    event: str
    dress_id: Optional[int] = None
    asset_path: Optional[str] = None
    name: Optional[str] = None
    message: Optional[str] = None
