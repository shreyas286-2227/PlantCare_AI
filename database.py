
import mysql.connector
from dotenv import load_dotenv
import os
from pathlib import Path

# Load .env from the main project folder
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

def get_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        connection_timeout=10
    )

def get_all_plants():
    connection = get_connection()
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT * FROM plants")
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()

def save_chat(question, answer):
    connection = get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute(
            """INSERT INTO chat_history
            (user_message, bot_response)
            VALUES (%s, %s)""",
            (question, answer)
        )
        connection.commit()
    finally:
        cursor.close()
        connection.close()
