# Python Backend Setup – E-Commerce Analytics Platform

## 1. Project Overview

The original Java Spring Boot backend has been converted to Python using FastAPI while retaining the existing React frontend.

The application supports real-time e-commerce event tracking, analytics, product reviews, and wishlists.

## 2. Technologies Used

- Python 3.11
- FastAPI
- SQLAlchemy
- MySQL
- Apache Kafka
- kafka-python
- React
- JavaScript
- Uvicorn

## 3. Backend Features

- User event tracking
- Real-time event processing using Apache Kafka
- MySQL database integration
- Revenue analytics
- Event statistics
- Conversion-rate analytics
- Top products analysis
- Product reviews and ratings
- Wishlist management

## 4. Backend Installation

Open a terminal inside `backend/fastapi-service`.

Create a virtual environment:

```powershell
python -m venv .venv
```

Activate it:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```powershell
pip install -r requirements.txt
```

## 5. Database Configuration

Configure the MySQL database connection in the backend configuration.

Ensure MySQL is running and the database exists before starting FastAPI.

## 6. Kafka Configuration

Apache Kafka is used for real-time event processing.

- Kafka broker: localhost:9092
- Topic: user-events
- Consumer group: analytics-consumer-group

Create the Kafka topic if it does not exist.

## 7. Start the Application

### Start Kafka

Start the Kafka server using its Windows startup script.

### Start Python Backend

```powershell
uvicorn main:app --reload
```

Backend URL:

http://localhost:8000

API documentation:

http://localhost:8000/docs

### Start React Frontend

Navigate to the frontend application directory and run:

```powershell
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 8. Event Processing Architecture

React Frontend → FastAPI → Kafka Producer → Kafka Topic → Kafka Consumer → MySQL Database → Analytics APIs → React Dashboard

## 9. Testing

The following features have been tested:

- Event tracking
- Purchase event validation
- Invalid event type validation
- Kafka producer and consumer integration
- MySQL event storage
- Analytics dashboard
- Product reviews
- Wishlist management

## 10. Conclusion

The backend conversion replaces Java Spring Boot with Python FastAPI while retaining the React frontend. Kafka enables asynchronous event processing, and MySQL stores event and application data.