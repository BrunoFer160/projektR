import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from django.db import IntegrityError
from core.models import Room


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

        try:
            room = Room.objects.create(name=room_name, owner=request.user)
        except IntegrityError:
            return JsonResponse({"error": "Room with this name already exists"}, status=400)

        return JsonResponse(
            {
                "message": "Room created successfully",
                "room": {"id": room.id, "name": room.name},
            },
            status=201,
        )

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@login_required
def list_rooms(request):
    if request.method != "GET":
        return JsonResponse({"error": "Only GET method allowed"}, status=405)

    rooms = Room.objects.filter(owner=request.user).order_by("id")
    data = [{"id": r.id, "name": r.name} for r in rooms]

    return JsonResponse(data, safe=False)
