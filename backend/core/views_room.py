import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from django.db import connection


@csrf_exempt
@login_required
def create_room(request):
    if request.method != "POST":
        return JsonResponse({"error": "Only POST method allowed"}, status=405)

    try:
        data = json.loads(request.body)
        room_name = data.get("name")

        if not room_name:
            return JsonResponse({"error": "Room name is required"}, status=400)

        with connection.cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO room (name, user_id)
                VALUES (%s, %s)
                RETURNING id
                """,
                [room_name, request.user.id]
            )
            room_id = cursor.fetchone()[0]

        return JsonResponse(
            {
                "message": "Room created successfully",
                "room": {
                    "id": room_id,
                    "name": room_name
                }
            },
            status=201
        )

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@login_required
def list_rooms(request):
    if request.method != "GET":
        return JsonResponse({"error": "Only GET method allowed"}, status=405)

    with connection.cursor() as cursor:
        cursor.execute(
            """
            SELECT id, name
            FROM room
            WHERE owner_id = %s
            ORDER BY id ASC
            """,
            [request.user.id]
        )
        rows = cursor.fetchall()

    rooms = [
        {
            "id": row[0],
            "name": row[1],
        }
        for row in rows
    ]

    return JsonResponse(rooms, safe=False)