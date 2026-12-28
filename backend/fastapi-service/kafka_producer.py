
import json
from kafka import KafkaProducer

KAFKA_SERVER = "localhost:9092"
KAFKA_TOPIC = "user-events"

producer = None


def get_kafka_producer():
    global producer

    if producer is None:
        producer = KafkaProducer(
            bootstrap_servers=[KAFKA_SERVER],
            key_serializer=lambda key: key.encode("utf-8") if key else None,
            value_serializer=lambda value: json.dumps(value).encode("utf-8")
        )

    return producer


def send_event(event_data: dict):
    kafka_producer = get_kafka_producer()

    future = kafka_producer.send(
        KAFKA_TOPIC,
        key=event_data.get("userId"),
        value=event_data
    )

    return future.get(timeout=10)
