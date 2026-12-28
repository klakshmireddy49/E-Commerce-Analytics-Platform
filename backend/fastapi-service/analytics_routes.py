
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
import time

from database import SessionLocal
from models import EventRecord

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Apply dashboard session and optional date filters
def apply_date_filter(
    query,
    start_date=None,
    end_date=None,
    session_start=None
):
    # Only include events created during this dashboard session
    if session_start is not None:
        query = query.filter(
            EventRecord.timestamp >= session_start
        )

    try:
        if start_date:
            start_timestamp = int(
                datetime.strptime(
                    start_date, "%Y-%m-%d"
                ).timestamp() * 1000
            )

            query = query.filter(
                EventRecord.timestamp >= start_timestamp
            )

        if end_date:
            end_timestamp = int(
                (
                    datetime.strptime(end_date, "%Y-%m-%d")
                    + timedelta(days=1)
                ).timestamp() * 1000
            )

            query = query.filter(
                EventRecord.timestamp < end_timestamp
            )

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid date format. Use YYYY-MM-DD."
        )

    return query


# 1. Summary API
@router.get("/api/metrics/summary")
def get_summary(
    start_date: str = None,
    end_date: str = None,
    session_start: int = None,
    db: Session = Depends(get_db)
):
    query = apply_date_filter(
        db.query(EventRecord),
        start_date,
        end_date,
        session_start
    )

    total_events = query.count()

    total_purchases = query.filter(
        EventRecord.event_type == "PURCHASE"
    ).count()

    total_revenue = query.with_entities(
        func.sum(EventRecord.price)
    ).filter(
        EventRecord.event_type == "PURCHASE"
    ).scalar() or 0

    unique_users = query.with_entities(
        func.count(func.distinct(EventRecord.user_id))
    ).scalar() or 0

    return {
        "totalEvents": total_events,
        "totalPurchases": total_purchases,
        "totalRevenue": float(total_revenue),
        "uniqueUsers": unique_users
    }


# 2. Last hour revenue API
@router.get("/api/metrics/revenue/last-hour")
def get_last_hour_revenue(
    session_start: int = None,
    db: Session = Depends(get_db)
):
    current_time = int(time.time() * 1000)
    one_hour_ago = current_time - (60 * 60 * 1000)

    query = db.query(
        func.sum(EventRecord.price)
    ).filter(
        EventRecord.event_type == "PURCHASE",
        EventRecord.timestamp >= one_hour_ago
    )

    if session_start is not None:
        query = query.filter(
            EventRecord.timestamp >= session_start
        )

    revenue = query.scalar() or 0

    return {
        "revenueLastHour": float(revenue)
    }


# 3. Events by type API
@router.get("/api/metrics/events-by-type")
def get_events_by_type(
    start_date: str = None,
    end_date: str = None,
    session_start: int = None,
    db: Session = Depends(get_db)
):
    query = apply_date_filter(
        db.query(EventRecord),
        start_date,
        end_date,
        session_start
    )

    event_counts = query.with_entities(
        EventRecord.event_type,
        func.count(EventRecord.id)
    ).group_by(
        EventRecord.event_type
    ).all()

    return {
        event_type: count
        for event_type, count in event_counts
    }


# 4. Revenue timeline API
@router.get("/api/metrics/revenue/timeline")
def get_revenue_timeline(
    start_date: str = None,
    end_date: str = None,
    session_start: int = None,
    db: Session = Depends(get_db)
):

    # No date filter: show the last hour
    if not start_date and not end_date:

        current_time = int(time.time() * 1000)
        five_minutes = 5 * 60 * 1000
        one_hour_ago = current_time - (12 * five_minutes)

        timeline = []

        for i in range(12):

            start_time = one_hour_ago + (i * five_minutes)
            end_time = start_time + five_minutes

            query = db.query(
                func.sum(EventRecord.price)
            ).filter(
                EventRecord.event_type == "PURCHASE",
                EventRecord.timestamp >= start_time,
                EventRecord.timestamp < end_time
            )

            if session_start is not None:
                query = query.filter(
                    EventRecord.timestamp >= session_start
                )

            revenue = query.scalar() or 0

            interval_time = datetime.fromtimestamp(
                start_time / 1000
            ).strftime("%H:%M")

            timeline.append({
                "time": interval_time,
                "revenue": float(revenue)
            })

        return timeline

    # Date-filtered daily revenue
    query = db.query(EventRecord).filter(
        EventRecord.event_type == "PURCHASE"
    )

    query = apply_date_filter(
        query,
        start_date,
        end_date,
        session_start
    )

    purchases = query.all()

    if start_date:
        first_date = datetime.strptime(
            start_date, "%Y-%m-%d"
        ).date()
    elif purchases:
        first_date = datetime.fromtimestamp(
            min(p.timestamp for p in purchases) / 1000
        ).date()
    else:
        first_date = datetime.now().date()

    if end_date:
        last_date = datetime.strptime(
            end_date, "%Y-%m-%d"
        ).date()
    else:
        last_date = datetime.now().date()

    daily_revenue = {}

    for purchase in purchases:
        purchase_date = datetime.fromtimestamp(
            purchase.timestamp / 1000
        ).date()

        daily_revenue[purchase_date] = (
            daily_revenue.get(purchase_date, 0)
            + (purchase.price or 0)
        )

    timeline = []
    current_date = first_date

    while current_date <= last_date:

        timeline.append({
            "time": current_date.strftime("%d %b"),
            "revenue": float(
                daily_revenue.get(current_date, 0)
            )
        })

        current_date += timedelta(days=1)

    return timeline


# 5. Conversion rate API
@router.get("/api/metrics/conversion-rate")
def get_conversion_rate(
    start_date: str = None,
    end_date: str = None,
    session_start: int = None,
    db: Session = Depends(get_db)
):
    query = apply_date_filter(
        db.query(EventRecord),
        start_date,
        end_date,
        session_start
    )

    total_views = query.filter(
        EventRecord.event_type == "VIEW"
    ).count()

    total_purchases = query.filter(
        EventRecord.event_type == "PURCHASE"
    ).count()

    conversion_rate = (
        (total_purchases / total_views) * 100
        if total_views > 0
        else 0
    )

    return {
        "totalViews": total_views,
        "totalPurchases": total_purchases,
        "conversionRate": round(conversion_rate, 2)
    }


# 6. Top performing products API
@router.get("/api/metrics/top-products")
def get_top_products(
    start_date: str = None,
    end_date: str = None,
    session_start: int = None,
    db: Session = Depends(get_db)
):
    query = apply_date_filter(
        db.query(EventRecord),
        start_date,
        end_date,
        session_start
    )

    products = query.filter(
        EventRecord.event_type == "PURCHASE"
    ).with_entities(
        EventRecord.product_id,
        func.count(EventRecord.id).label("total_purchases"),
        func.sum(EventRecord.price).label("total_revenue")
    ).group_by(
        EventRecord.product_id
    ).order_by(
        func.sum(EventRecord.price).desc()
    ).limit(10).all()

    return [
        {
            "productId": product_id,
            "totalPurchases": total_purchases,
            "totalRevenue": float(total_revenue or 0)
        }
        for product_id, total_purchases, total_revenue in products
    ]
