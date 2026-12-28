
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
import threading

from event_routes import router as event_router
from analytics_routes import router as analytics_router
from review_routes import router as review_router
from wishlist_routes import router as wishlist_router

from kafka_consumer import start_kafka_consumer


app = FastAPI(
    title="E-Commerce Analytics Platform",
    description="Python FastAPI backend for real-time e-commerce analytics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(event_router)
app.include_router(analytics_router)
app.include_router(review_router)
app.include_router(wishlist_router)


@app.on_event("startup")
def start_consumer():
    consumer_thread = threading.Thread(
        target=start_kafka_consumer,
        daemon=True
    )
    consumer_thread.start()


@app.get("/")
def home():
    return {
        "message": "E-Commerce Analytics Backend is running successfully!"
    }
