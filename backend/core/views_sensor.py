import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.core.exceptions import MultipleObjectsReturned
from core.models import Device, Sensor


@csrf_exempt
def device_sensors(request, device_id):

    # =========================
    # GET – SENSORI ZA DEVICE
    # =========================
    if request.method == "GET":
        try:
            device = Device.objects.get(id=device_id)
        except Device.DoesNotExist:
            return JsonResponse({"error": "Device not found"}, status=404)

        sensors = Sensor.objects.filter(device=device).order_by("id")

        data = [
            {
                "id": s.id,
                "name": s.name,
                "room_id": s.room.id if s.room else None,
            }
            for s in sensors
        ]

        return JsonResponse(data, safe=False)

    # =========================
    # POST – UPSERT SENSORI
    # =========================
    if request.method == "POST":
        try:
            payload = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON"}, status=400)

        try:
            device = Device.objects.get(id=device_id)
        except Device.DoesNotExist:
            return JsonResponse({"error": "Device not found"}, status=404)

        room = device.room

        for sensor_name in payload.keys():
            sensor_name = sensor_name.strip()
            if not sensor_name:
                continue

            try:
                Sensor.objects.update_or_create(
                    device=device,
                    name=sensor_name,  # 👈 UNIQUE lookup
                    defaults={
                        "room": room
                    }
                )
            except MultipleObjectsReturned:
                # cleanup ako baza već ima duplikate
                Sensor.objects.filter(
                    device=device,
                    name=sensor_name
                ).exclude(
                    id=Sensor.objects.filter(
                        device=device,
                        name=sensor_name
                    ).first().id
                ).delete()

        return JsonResponse(
            {"message": "Sensors saved successfully"},
            status=201
        )

    return JsonResponse({"error": "Method not allowed"}, status=405)
