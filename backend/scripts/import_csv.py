import csv
import psycopg2
from datetime import datetime
from pathlib import Path

# ==============================
# CONFIG
# ==============================
CSV_FILE = Path(__file__).resolve().parent.parent / "data" / "soba_istok.csv"

DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "dbname": "projekt_r",
    "user": "postgres",
    "password": "bazepodataka"
}

# stupci u CSV-u koji predstavljaju senzore
SENSOR_COLUMNS = [
    "zid_unutra",
    "zid_vani",
    "radijator",
    "zrak_u_sobi",
    "zrak_vani",
]

# ==============================
# DB HELPERS
# ==============================
def get_room_id(cur, room_name):
    cur.execute(
        "SELECT id FROM room WHERE name = %s",
        (room_name,)
    )
    row = cur.fetchone()
    if not row:
        raise ValueError(f"Soba '{room_name}' ne postoji u bazi")
    return row[0]


def get_sensor_id(cur, sensor_name, room_id):
    cur.execute(
        """
        SELECT id
        FROM sensor
        WHERE name = %s
          AND room_id = %s
        """,
        (sensor_name, room_id)
    )
    row = cur.fetchone()
    if not row:
        raise ValueError(
            f"Sensor '{sensor_name}' ne postoji u room_id={room_id}"
        )
    return row[0]


def insert_measurement(cur, sensor_id, ts, temp):
    cur.execute(
        """
        INSERT INTO measurement (sensor_id, timestamp, temperature_c)
        VALUES (%s, %s, %s)
        """,
        (sensor_id, ts, temp)
    )

# ==============================
# MAIN
# ==============================
def main():
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        total = 0

        for row in reader:
            # vrijeme: 11/3/2025 21:47
            timestamp = datetime.strptime(
                row["vrijeme"].strip(),
                "%d/%m/%Y %H:%M"
            )

            room_name = row["soba"].strip().lower()
            room_id = get_room_id(cur, room_name)

            for sensor_name in SENSOR_COLUMNS:
                value = row.get(sensor_name)

                if value is None or value == "":
                    continue

                temperature = float(value)

                sensor_id = get_sensor_id(
                    cur, sensor_name, room_id
                )

                insert_measurement(
                    cur, sensor_id, timestamp, temperature
                )

                total += 1

    conn.commit()
    cur.close()
    conn.close()

    print(f"✅ Ubačeno {total} mjerenja u bazu")

if __name__ == "__main__":
    main()
