import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from core.models import Room, Device  # import modela


@csrf_exempt
def room_devices(request, room_name):
    if request.method == "GET":

        room = Room.objects.filter(name=room_name).first()
        if room is None:
            return JsonResponse({"error": "Room not found"}, status=404)

        devices = Device.objects.filter(room=room)

        device_list = []
        for device in devices:
            device_list.append({
                "id": device.id,
                "device_id": device.device_id,
                "name": device.name
            })

        return JsonResponse(device_list, safe=False)


   
    # POST – dodaj device u TU sobu

    if request.method == "POST":
        try:
            data = json.loads(request.body)
            device_id = data.get("device_id")
            name = data.get("name")

            if not device_id or not name:
                return JsonResponse({"error": "device_id and name required"}, status=400)

            try:
                room = Room.objects.get(name=room_name)
            except Room.DoesNotExist:
                return JsonResponse({"error": "Room not found"}, status=404)

            device = Device.objects.create(device_id=device_id, name=name, room=room)

            return JsonResponse({
                "id": device.id,
                "device_id": device.device_id,
                "name": device.name,
            }, status=201)

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)
