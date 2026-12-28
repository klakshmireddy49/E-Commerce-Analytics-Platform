
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from database import SessionLocal
from models import ProductWishlist


router = APIRouter(
    prefix="/api/wishlist",
    tags=["Product Wishlist"]
)


# Database connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Request format
class WishlistRequest(BaseModel):
    user_id: str
    product_id: str


# Add product to wishlist
@router.post("/")
def add_to_wishlist(
    item: WishlistRequest,
    db: Session = Depends(get_db)
):
    existing_item = db.query(ProductWishlist).filter(
        ProductWishlist.user_id == item.user_id,
        ProductWishlist.product_id == item.product_id
    ).first()

    if existing_item:
        raise HTTPException(
            status_code=409,
            detail="Product already exists in wishlist"
        )

    new_item = ProductWishlist(
        user_id=item.user_id,
        product_id=item.product_id
    )

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return {
        "message": "Product added to wishlist successfully",
        "id": new_item.id,
        "userId": new_item.user_id,
        "productId": new_item.product_id
    }


# Get customer's wishlist
@router.get("/{user_id}")
def get_wishlist(
    user_id: str,
    db: Session = Depends(get_db)
):
    items = db.query(ProductWishlist).filter(
        ProductWishlist.user_id == user_id
    ).order_by(ProductWishlist.created_at.desc()).all()

    return {
        "userId": user_id,
        "totalItems": len(items),
        "wishlist": [
            {
                "id": item.id,
                "productId": item.product_id,
                "createdAt": item.created_at
            }
            for item in items
        ]
    }


# Remove product from wishlist
@router.delete("/{user_id}/{product_id}")
def remove_from_wishlist(
    user_id: str,
    product_id: str,
    db: Session = Depends(get_db)
):
    item = db.query(ProductWishlist).filter(
        ProductWishlist.user_id == user_id,
        ProductWishlist.product_id == product_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Product not found in wishlist"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Product removed from wishlist successfully"
    }
