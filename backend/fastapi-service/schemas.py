from pydantic import BaseModel
from typing import Optional


class UserEvent(BaseModel):
    eventType: str
    userId: str
    sessionId: str
    productId: str
    price: Optional[float] = None
    currency: Optional[str] = None
    timestamp: Optional[int] = None