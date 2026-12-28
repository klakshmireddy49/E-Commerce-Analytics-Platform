# Real-Time E-Commerce Analytics Platform

A real-time e-commerce analytics platform built using Python FastAPI, React, Apache Kafka, and MySQL.

## Project Overview

This project tracks user activities on an e-commerce platform and processes events in real time to generate useful business analytics.

The backend is developed using Python FastAPI, with the React frontend.

## Project Architecture

```mermaid
flowchart TD
    A[React Frontend]
    B[Python FastAPI Backend]
    C[Kafka Producer]
    D[Kafka Topic: user-events]
    E[Python Kafka Consumer]
    F[(MySQL Database)]

    A -->|REST API Requests| B
    B --> C
    C --> D
    D --> E
    E --> F
    B <-->|Analytics and CRUD Operations| F
```
## Key Features

1. **Real-Time Event Tracking**
   - Tracks user activities such as product views, cart additions, and purchases.

2. **Event Streaming with Kafka**
   - Uses Apache Kafka to process user events asynchronously.

3. **Python FastAPI Backend**
   - Provides REST APIs for event management and analytics.

4. **MySQL Database Integration**
   - Stores user activity records and related information.

5. **Analytics Dashboard**
   - Displays important business metrics and visualizations.

6. **Product Review Management**
   - Supports product review operations.

7. **Wishlist Management**
   - Allows users to manage their wishlist.

8. **Revenue Analytics**
   - Provides purchase and revenue-related insights.

   ## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Python |
| Backend Framework | FastAPI |
| Database | MySQL |
| ORM | SQLAlchemy |
| Event Streaming | Apache Kafka |
| API Communication | REST API |
| API Testing | Swagger UI |
| Version Control | Git and GitHub |

## Project Folder Structure

```text
E-Commerce-Analytics-Platform/
│
├── backend/
│   └── fastapi-service/
│       ├── main.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── event_routes.py
│       ├── analytics_routes.py
│       ├── review_routes.py
│       ├── wishlist_routes.py
│       ├── kafka_producer.py
│       ├── kafka_consumer.py
│       ├── requirements.txt
│       └── PYTHON_BACKEND_SETUP.md
│
├── frontend/
│   └── E-commerceAnalytics/
│       ├── public/
│       ├── src/
│       │   ├── pages/
│       │   ├── App.jsx
│       │   ├── api.js
│       │   ├── App.css
│       │   └── index.css
│       ├── package.json
│       └── vite.config.js
│
├── .gitignore
└── README.md
```

## Prerequisites

Make sure the following software is installed:

- Python 3.11
- Node.js and npm
- MySQL Server
- Apache Kafka 4.4.0
- Git
- Visual Studio Code (recommended)
## Technologies Used

- **Frontend:** React, JavaScript, Vite
- **Backend:** Python, FastAPI
- **Database:** MySQL
- **Messaging:** Apache Kafka
- **ORM:** SQLAlchemy

## Features

- Real-time user event tracking
- Product view and add-to-cart tracking
- Purchase event processing
- Revenue analytics
- Conversion-rate analytics
- Event statistics and revenue charts
- Product reviews and ratings
- Wishlist management

## Architecture

React Frontend → FastAPI Backend → Kafka Producer → Kafka Topic → Kafka Consumer → MySQL Database → Analytics Dashboard

## Project Structure

```text
E-Commerce-Analytics-Platform/
├── backend/
│   └── fastapi-service/
│       ├── main.py
│       ├── database.py
│       ├── models.py
│       ├── schemas.py
│       ├── kafka_producer.py
│       ├── kafka_consumer.py
│       ├── event_routes.py
│       ├── analytics_routes.py
│       ├── review_routes.py
│       ├── wishlist_routes.py
│       └── requirements.txt
├── frontend/
│   └── E-commerceAnalytics/
├── .gitignore
└── README.md
```

## Getting Started

Refer to `backend/fastapi-service/PYTHON_BACKEND_SETUP.md` for backend installation, database configuration, Kafka setup, and startup instructions.

## API Documentation

Once FastAPI is running, visit:

`http://localhost:8000/docs`

## Testing

The application has been tested for event processing, purchase validation, invalid event handling, database storage, dashboard analytics, reviews, and wishlist functionality.

## Project Contributors

- Lakshmi Reddy
- Ganesh

## Project Type

Group Internship Project