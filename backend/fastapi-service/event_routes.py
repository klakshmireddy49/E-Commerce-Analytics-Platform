from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from models import EventRecord
from schemas import UserEvent
from kafka_producer import send_event

router = APIRouter()


# Database connection for each request
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/api/events", status_code=202)

def create_event(event: UserEvent, db: Session = Depends(get_db)):

    allowed_events = ["VIEW", "CLICK", "ADD_TO_CART", "PURCHASE"]

    if event.eventType not in allowed_events:
        raise HTTPException(
            status_code=400,
            detail="Invalid event type"
        )

    if event.eventType == "PURCHASE" and event.price is None:
        raise HTTPException(
            status_code=400,
            detail="price is required for PURCHASE events"
        )

    event_data = event.model_dump(by_alias=True)

    try:
        # Send event to Kafka
        send_event(event_data)

        return {
            "message": "Event sent to Kafka successfully",
            "eventType": event.eventType
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to send event to Kafka: {str(e)}"
        )
