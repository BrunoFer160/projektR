import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db import connection


@csrf_exempt
def device_sensors(request, device_id):
    """
    GET  -> lista senzora za device
    POST -> upis/overwrite senzora za device
    """

    # =========================
    # GET – SENSORI ZA DEVICE
    # =========================
    if request.method == "GET":
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id, sensor_id, name, room_id
                FROM sensor
                WHERE device_id = %s
                ORDER BY id
            """, [device_id])

            rows = cursor.fetchall()

        sensors = [
            {
                "id": r[0],
                "sensor_id": r[1],
                "name": r[2],
                "room_id": r[3],
            }
            for r in rows
        ]

        return JsonResponse(sensors, safe=False)

    # =========================
    # POST – SPREMI SENSORE
    # =========================
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            # data = { "zid_unutra": "28-xxx", "zrak_vani": "" }

            with connection.cursor() as cursor:
                # 1️⃣ dohvat room_id preko device
                cursor.execute("""
                    SELECT room_id
                    FROM device
                    WHERE id = %s
                """, [device_id])

                row = cursor.fetchone()
                if not row:
                    return JsonResponse(
                        {"error": "Device not found"},
                        status=404
                    )

                room_id = row[0]

                # 2️⃣ za svaki senzor u payloadu
                for sensor_name, sensor_value in data.items():
                    sensor_value = sensor_value.strip()

                    # prazno = preskoči
                    if not sensor_value:
                        continue

                    # INSERT ili UPDATE (UPSERT)
                    cursor.execute("""
                        INSERT INTO sensor (sensor_id, name, device_id, room_id)
                        VALUES (%s, %s, %s, %s)
                        ON CONFLICT (sensor_id, device_id)
                        DO UPDATE SET
                          name = EXCLUDED.name,
                          room_id = EXCLUDED.room_id
                    """, [
                        sensor_value,
                        sensor_name,
                        device_id,
                        room_id
                    ])

            return JsonResponse(
                {"message": "Sensors saved successfully"},
                status=201
            )

        except json.JSONDecodeError:
            return JsonResponse(
                {"error": "Invalid JSON"},
                status=400
            )

        except Exception as e:
            return JsonResponse(
                {"error": str(e)},
                status=500
            )

    return JsonResponse(
        {"error": "Method not allowed"},
        status=405
    )
