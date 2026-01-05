import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.db import connection


@csrf_exempt
def room_devices(request, room_name):

    # =====================
    # GET – lista deviceva u sobi
    # =====================
    if request.method == "GET":
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT d.id, d.device_id, d.name
                FROM device d
                JOIN room r ON r.id = d.room_id
                WHERE r.name = %s
                ORDER BY d.id
            """, [room_name])

            rows = cursor.fetchall()

        return JsonResponse([
            {
                "id": r[0],
                "device_id": r[1],
                "name": r[2],
            } for r in rows
        ], safe=False)

    # =====================
    # POST – dodaj device u TU sobu
    # =====================
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            device_id = data.get("device_id")
            name = data.get("name")

            if not device_id or not name:
                return JsonResponse(
                    {"error": "device_id and name required"},
                    status=400
                )

            with connection.cursor() as cursor:
                # nađi room_id po imenu
                cursor.execute(
                    "SELECT id FROM room WHERE name = %s",
                    [room_name]
                )
                room = cursor.fetchone()

                if not room:
                    return JsonResponse(
                        {"error": "Room not found"},
                        status=404
                    )

                room_id = room[0]

                # insert device s room_id
                cursor.execute("""
                    INSERT INTO device (device_id, name, room_id)
                    VALUES (%s, %s, %s)
                    RETURNING id
                """, [device_id, name, room_id])

                new_id = cursor.fetchone()[0]

            return JsonResponse({
                "id": new_id,
                "device_id": device_id,
                "name": name,
            }, status=201)

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)
