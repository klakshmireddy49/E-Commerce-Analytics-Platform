
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    BigInteger,
    Text,
    DateTime,
    UniqueConstraint
)
from sqlalchemy.sql import func
from database import Base


class EventRecord(Base):
    __tablename__ = "user_event_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    event_type = Column(String(50), nullable=False)
    user_id = Column(String(100), nullable=False)
    session_id = Column(String(100), nullable=False)
    product_id = Column(String(100), nullable=False)

    price = Column(Float, nullable=True)
    currency = Column(String(10), nullable=True)
    timestamp = Column(BigInteger, nullable=True)


class ProductReview(Base):
    __tablename__ = "product_reviews"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    product_id = Column(String(100), nullable=False, index=True)
    user_name = Column(String(100), nullable=False)
    rating = Column(Integer, nullable=False)
    review_text = Column(Text, nullable=False)

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )


class ProductWishlist(Base):
    __tablename__ = "product_wishlist"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)

    user_id = Column(String(100), nullable=False, index=True)
    product_id = Column(String(100), nullable=False, index=True)

    created_at = Column(
        DateTime,
        server_default=func.now(),
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "product_id",
            name="unique_user_product_wishlist"
        ),
    )
