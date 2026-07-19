from sqlalchemy import Column, Integer, String, Numeric, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from .database import Base

class Dress(Base):
    __tablename__ = "dresses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    sku = Column(String, unique=True, index=True)
    asset_path = Column(String)
    texture_url = Column(String, nullable=True)
    price = Column(Numeric)

    sessions = relationship("CustomerSession", back_populates="dress")

class CustomerSession(Base):
    __tablename__ = "customer_sessions"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String, index=True)
    current_dress_id = Column(Integer, ForeignKey("dresses.id"), nullable=True)
    calculated_shoulder_width = Column(Numeric, nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    dress = relationship("Dress", back_populates="sessions")
