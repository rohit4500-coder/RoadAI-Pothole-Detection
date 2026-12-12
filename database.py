import sqlite3
from datetime import datetime
from pathlib import Path
import uuid
from datetime import datetime, timedelta
BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "roadai.db"

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "roadai.db"


# YAHAN SE PASTE KARO
def cleanup_old_data():

    cutoff_time = (datetime.now() - timedelta(hours=24)).strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute(
        "DELETE FROM detections WHERE created_at < ?",
        (cutoff_time,)
    )

    cursor.execute(
        "DELETE FROM live_sessions WHERE started_at < ?",
        (cutoff_time,)
    )

    conn.commit()
    conn.close()


# Create database and table
def init_db():

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS detections (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            detection_type TEXT NOT NULL,

            pothole_count INTEGER DEFAULT 0,

            filename TEXT,

            created_at TEXT NOT NULL

        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS live_sessions (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            session_id TEXT UNIQUE,

            pothole_count INTEGER DEFAULT 0,

            started_at TEXT NOT NULL,

            ended_at TEXT,

            duration_seconds INTEGER DEFAULT 0

        )
    """)

    conn.commit()
    conn.close()


# Save detection record
def save_detection(detection_type, pothole_count, filename=None):

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO detections
        (detection_type, pothole_count, filename, created_at)

        VALUES (?, ?, ?, ?)
    """, (
        detection_type,
        pothole_count,
        filename,
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))

    conn.commit()
    conn.close()


# Get dashboard statistics
def get_stats():

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("""
        SELECT
            COALESCE(SUM(pothole_count), 0),
            COUNT(CASE WHEN detection_type = 'Image' THEN 1 END),
            COUNT(CASE WHEN detection_type = 'Video' THEN 1 END),
            COUNT(CASE WHEN detection_type = 'Live' THEN 1 END)
        FROM detections
    """)

    result = cursor.fetchone()
    conn.close()

    return {
        "total_detections": result[0],
        "images_analyzed": result[1],
        "videos_analyzed": result[2],
        "live_sessions": result[3]
    }


# Get recent detection history
def get_recent_detections():

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM detections
        ORDER BY id DESC
        LIMIT 10
    """)

    records = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return records

def start_live_session():

    session_id = str(uuid.uuid4())

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    started_at = datetime.now()

    cursor.execute("""
        INSERT INTO live_sessions
        (session_id, started_at)
        VALUES (?, ?)
    """, (
        session_id,
        started_at.strftime("%Y-%m-%d %H:%M:%S")
    ))

    conn.commit()
    conn.close()

    return session_id


def end_live_session(session_id, pothole_count):

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    ended_at = datetime.now()

    cursor.execute("""
        SELECT started_at
        FROM live_sessions
        WHERE session_id = ?
    """, (session_id,))

    record = cursor.fetchone()

    if record:

        started_at = datetime.strptime(
            record[0], "%Y-%m-%d %H:%M:%S"
        )

        duration = int((ended_at - started_at).total_seconds())

        cursor.execute("""
            UPDATE live_sessions

            SET pothole_count = ?,
                ended_at = ?,
                duration_seconds = ?

            WHERE session_id = ?
        """, (
            pothole_count,
            ended_at.strftime("%Y-%m-%d %H:%M:%S"),
            duration,
            session_id
        ))

    conn.commit()
    conn.close()


def get_live_session_history():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    cursor = conn.cursor()

    cursor.execute("""
        SELECT *
        FROM live_sessions
        ORDER BY id DESC
        LIMIT 10
    """)

    records = [dict(row) for row in cursor.fetchall()]

    conn.close()

    return records
