import os
import json
from datetime import datetime
from cryptography.fernet import Fernet, InvalidToken
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import Integer, String, DateTime, ForeignKey, UniqueConstraint, select
from sqlalchemy.orm import Mapped, mapped_column, Session

from .leads import Base, engine, get_db, current_user, User

router = APIRouter(prefix="/api/brokers", tags=["broker-connections"])

SUPPORTED_BROKERS = {"Zerodha", "Angel One", "Dhan", "Kotak Neo"}

def cipher():
    key = os.getenv("BROKER_CREDENTIALS_ENCRYPTION_KEY", "").strip()
    if not key:
        raise RuntimeError("BROKER_CREDENTIALS_ENCRYPTION_KEY is not configured")
    try:
        return Fernet(key.encode())
    except Exception as exc:
        raise RuntimeError("Invalid broker encryption key") from exc

class BrokerConnection(Base):
    __tablename__ = "user_broker_connections"
    __table_args__ = (UniqueConstraint("user_id", "broker", name="uq_user_broker_connection"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("promo_users.id", ondelete="CASCADE"), index=True)
    broker: Mapped[str] = mapped_column(String(40), nullable=False)
    encrypted_credentials: Mapped[str] = mapped_column(String(12000), nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="credentials_saved", nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

Base.metadata.create_all(engine)

class ConnectRequest(BaseModel):
    broker: str = Field(min_length=2, max_length=40)
    credentials: dict

def clean_broker(value):
    broker = value.strip()
    if broker not in SUPPORTED_BROKERS:
        raise HTTPException(422, "Unsupported broker")
    return broker

@router.get("/supported")
def supported_brokers():
    return {
        "brokers": sorted(SUPPORTED_BROKERS),
        "mode": "credential_storage_only",
        "live_authentication_enabled": False,
        "live_market_feed_enabled": False,
        "orders_enabled": False
    }

@router.get("/connections")
def list_connections(user: User = Depends(current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(BrokerConnection).where(BrokerConnection.user_id == user.id)
    ).all()
    return {
        "connections": [
            {
                "broker": row.broker,
                "status": row.status,
                "created_at": row.created_at.isoformat(),
                "updated_at": row.updated_at.isoformat()
            } for row in rows
        ],
        "notice": "Credentials are stored encrypted. Broker login and live feeds are not yet activated."
    }

@router.post("/connect")
def save_connection(
    body: ConnectRequest,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    broker = clean_broker(body.broker)
    if not body.credentials or len(json.dumps(body.credentials)) > 8000:
        raise HTTPException(422, "Credentials are empty or too large")

    # Never accept arbitrary executable values or expose credentials in responses.
    encrypted = cipher().encrypt(
        json.dumps(body.credentials, separators=(",", ":")).encode()
    ).decode()

    row = db.scalar(
        select(BrokerConnection).where(
            BrokerConnection.user_id == user.id,
            BrokerConnection.broker == broker
        )
    )
    if row:
        row.encrypted_credentials = encrypted
        row.status = "credentials_saved"
        row.updated_at = datetime.utcnow()
    else:
        row = BrokerConnection(
            user_id=user.id,
            broker=broker,
            encrypted_credentials=encrypted,
            status="credentials_saved"
        )
        db.add(row)

    db.commit()
    return {
        "ok": True,
        "broker": broker,
        "status": "credentials_saved",
        "live_authentication": False,
        "live_market_feed": False,
        "orders_enabled": False
    }

@router.delete("/{broker}")
def disconnect_broker(
    broker: str,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    broker = clean_broker(broker)
    row = db.scalar(
        select(BrokerConnection).where(
            BrokerConnection.user_id == user.id,
            BrokerConnection.broker == broker
        )
    )
    if row:
        db.delete(row)
        db.commit()
    return {"ok": True, "broker": broker, "status": "disconnected"}