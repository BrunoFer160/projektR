import csv
import psycopg2
from dateutil import parser

# ===== POSTAVKE =====
DB_CONFIG = {
    "host": "localhost",
    "dbname": "projekt_r",
    "user": "postgres",
    "password": "bazepodataka",
    "port": 5432,
}

CSV_FILE = "backend/data/soba_istok.csv"

SENSOR_COLUMNS = [
    "zid_unutra",
    "zid_vani",
    "radijator",
    "zrak_u_sobi",
    "zrak_vani",
]

# ====================

def get_or_create_room(cur, room_name):
    cur.execute(
        "SELECT id FROM room WHERE name = %s",
        (room_name,)
    )
    row = cur.fetchone()
    if row:
        return row[0]

    cur.execute(
        "INSERT INTO room (name) VALUES (%s) RETURNING id",
        (room_name,)
    )
    return cur.fetchone()[0]


def get_or_create_sensor(cur, sensor_name, room_id):
    cur.execute(
        """
        SELECT id FROM sensor
        WHERE sensor_id = %s AND room_id = %s
        """,
        (sensor_name, room_id)
    )
    row = cur.fetchone()
    if row:
        return row[0]

    cur.execute(
        """
        INSERT INTO sensor (sensor_id, name, room_id)
        VALUES (%s, %s, %s)
        RETURNING id
        """,
        (sensor_name, sensor_name, room_id)
    )
    return cur.fetchone()[0]


def insert_measurement(cur, sensor_id, timestamp, temperature):
    cur.execute(
        """
        INSERT INTO measurement (sensor_id, timestamp, temperature_c)
        VALUES (%s, %s, %s)
        """,
        (sensor_id, timestamp, temperature)
    )


def main():
    conn = psycopg2.connect(**DB_CONFIG)
    cur = conn.cursor()

    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        for row in reader:
            # vrijeme
            timestamp = parser.parse(row["vrijeme"], dayfirst=True)

            # soba
            room_name = row["soba"]
            room_id = get_or_create_room(cur, room_name)

            # senzori + mjerenja
            for sensor_name in SENSOR_COLUMNS:
                value = row.get(sensor_name)

                if value is None or value.strip() == "":
                    continue

                temperature = float(value)

                sensor_id = get_or_create_sensor(
                    cur, sensor_name, room_id
                )

                insert_measurement(
                    cur, sensor_id, timestamp, temperature
                )

    conn.commit()
    cur.close()
    conn.close()

    print("✅ CSV uspješno importiran")


if __name__ == "__main__":
    main()
