
import json
from kafka import KafkaConsumer
from database import SessionLocal
from models import EventRecord

KAFKA_SERVER = "localhost:9092"
KAFKA_TOPIC = "user-events"
CONSUMER_GROUP = "analytics-consumer-group"


def start_kafka_consumer():
    consumer = KafkaConsumer(
        KAFKA_TOPIC,
        bootstrap_servers=[KAFKA_SERVER],
        group_id=CONSUMER_GROUP,
        auto_offset_reset="earliest",
        enable_auto_commit=False,
        value_deserializer=lambda value: json.loads(value.decode("utf-8"))
    )

    print("Kafka Consumer started. Waiting for events...")

    for message in consumer:
        db = SessionLocal()

        try:
            event = message.value

            new_event = EventRecord(
                event_type=event.get("eventType"),
                user_id=event.get("userId"),
                session_id=event.get("sessionId"),
                product_id=event.get("productId"),
                price=event.get("price"),
                currency=event.get("currency"),
                timestamp=event.get("timestamp")
            )

            db.add(new_event)
            db.commit()
            consumer.commit()

            print("Event saved to MySQL:", event)

        except Exception as e:
            db.rollback()
            print("Error saving Kafka event:", e)

        finally:
            db.close()
