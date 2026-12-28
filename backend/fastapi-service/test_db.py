
from sqlalchemy import text
from database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT VERSION()"))
        version = result.fetchone()

        print("MySQL connected successfully!")
        print("MySQL Version:", version[0])

except Exception as error:
    print("MySQL connection failed!")
    print("Error:", error)
