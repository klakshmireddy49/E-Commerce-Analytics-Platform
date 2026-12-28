
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, Field
from typing import List

from database import SessionLocal
from models import ProductReview


router = APIRouter(prefix="/api/reviews", tags=["Product Reviews"])


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Request format for submitting a review
class ReviewCreate(BaseModel):
    product_id: str
    user_name: str
    rating: int = Field(ge=1, le=5)
    review_text: str = Field(min_length=1)


# Submit a new review
@router.post("/")
def create_review(review: ReviewCreate, db: Session = Depends(get_db)):

    new_review = ProductReview(
        product_id=review.product_id,
        user_name=review.user_name,
        rating=review.rating,
        review_text=review.review_text
    )

    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    return {
        "message": "Review submitted successfully",
        "review": {
            "id": new_review.id,
            "productId": new_review.product_id,
            "userName": new_review.user_name,
            "rating": new_review.rating,
            "reviewText": new_review.review_text,
            "createdAt": new_review.created_at
        }
    }


# Get reviews for a particular product
@router.get("/{product_id}")
def get_product_reviews(product_id: str, db: Session = Depends(get_db)):

    reviews = (
        db.query(ProductReview)
        .filter(ProductReview.product_id == product_id)
        .order_by(ProductReview.created_at.desc())
        .all()
    )

    average_rating = (
        db.query(func.avg(ProductReview.rating))
        .filter(ProductReview.product_id == product_id)
        .scalar()
    )

    return {
        "productId": product_id,
        "averageRating": round(float(average_rating), 1) if average_rating else 0,
        "totalReviews": len(reviews),
        "reviews": [
            {
                "id": review.id,
                "userName": review.user_name,
                "rating": review.rating,
                "reviewText": review.review_text,
                "createdAt": review.created_at
            }
            for review in reviews
        ]
    }
