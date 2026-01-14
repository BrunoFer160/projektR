import csv
from datetime import datetime
from io import TextIOWrapper

from django.conf import settings
from django.db import connection
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt


def room_measurements(request, room_name):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT m.timestamp, m.temperature_c, s.name, d.id, d.device_id
            FROM measurement m
            JOIN sensor s ON m.sensor_id = s.id
            JOIN device d ON s.device_id = d.id
            JOIN room r ON d.room_id = r.id
            WHERE r.name = %s
            ORDER BY m.timestamp ASC
            """,
            [room_name],
        )
        rows = cursor.fetchall()

    data = [
        {
            "timestamp": row[0].isoformat() if row[0] else "",
            "temperature": row[1],
            "sensor": row[2],
            "device_pk": row[3],
            "device_id": row[4],
        }
        for row in rows
    ]

    return JsonResponse(data, safe=False)


@csrf_exempt
def upload_measurements_csv(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    expected_key = getattr(settings, "CSV_API_KEY", "")
    api_key = request.headers.get("X-API-Key", "")
    if expected_key and api_key != expected_key:
        return JsonResponse({"error": "Invalid API key"}, status=403)

    upload = request.FILES.get("file")
    if not upload:
        return JsonResponse({"error": "CSV file is required"}, status=400)

    fallback_device_id = (request.POST.get("device_id") or "").strip()

    try:
        reader = csv.DictReader(TextIOWrapper(upload.file, encoding="utf-8"))
    except Exception:
        return JsonResponse({"error": "Invalid CSV file"}, status=400)

    device_cache = {}
    insert_rows = []
    skipped_rows = 0

    for row in reader:
        ts_str = (row.get("vrijeme") or "").strip()
        if not ts_str:
            skipped_rows += 1
            continue

        try:
            timestamp = datetime.strptime(ts_str, "%Y-%m-%d %H:%M:%S")
        except ValueError:
            skipped_rows += 1
            continue

        device_id = (row.get("device_id") or fallback_device_id).strip()
        if not device_id:
            skipped_rows += 1
            continue

        if device_id not in device_cache:
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT id FROM device WHERE device_id = %s",
                    [device_id],
                )
                device_row = cursor.fetchone()
                if not device_row:
                    device_cache[device_id] = None
                else:
                    device_pk = device_row[0]
                    cursor.execute(
                        "SELECT id, name FROM sensor WHERE device_id = %s",
                        [device_pk],
                    )
                    sensors = {r[1]: r[0] for r in cursor.fetchall()}
                    device_cache[device_id] = sensors

        sensors_by_name = device_cache.get(device_id)
        if not sensors_by_name:
            skipped_rows += 1
            continue

        for key, value in row.items():
            if key in ("vrijeme", "soba", "device_id"):
                continue
            if value is None or str(value).strip() == "":
                continue
            try:
                temperature = float(value)
            except ValueError:
                continue

            sensor_id = sensors_by_name.get(key)
            if not sensor_id:
                continue

            insert_rows.append((sensor_id, timestamp, temperature))

    if not insert_rows:
        return JsonResponse(
            {"inserted": 0, "skipped": skipped_rows},
            status=200,
        )

    with connection.cursor() as cursor:
        cursor.executemany(
            """
            INSERT INTO measurement (sensor_id, timestamp, temperature_c)
            VALUES (%s, %s, %s)
            """,
            insert_rows,
        )

    return JsonResponse(
        {"inserted": len(insert_rows), "skipped": skipped_rows},
        status=201,
    )
