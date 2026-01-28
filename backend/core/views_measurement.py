import csv
from datetime import datetime
from io import TextIOWrapper

from django.conf import settings
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from core.models import Room, Device, SensorReading, Sensor  # ORM modeli


def room_measurements(request, room_name):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed"}, status=405)

    try:
        room = Room.objects.get(name=room_name)
    except Room.DoesNotExist:
        return JsonResponse({"error": "Room not found"}, status=404)

    # uzmi sve senzorske mjerenja za tu sobu
    readings = (
        SensorReading.objects
        .filter(room__id=room.id)
        .select_related("room", "room__owner")  # možeš dodati sensor ako treba
        .order_by("recorded_at")
    )

    data = [
        {
            "timestamp": r.recorded_at.isoformat(),
            "temperature": r.temperature_c,
            "humidity": r.humidity,
            "sensor_id": r.sensor.id if r.sensor else None,
            "sensor_name": r.sensor.name if r.sensor else None,
        }
        for r in readings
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

    inserted = 0
    skipped = 0

    for row in reader:
        ts_str = (row.get("vrijeme") or "").strip()
        if not ts_str:
            skipped += 1
            continue

        try:
            timestamp = datetime.strptime(ts_str, "%Y-%m-%d %H:%M:%S")
        except ValueError:
            skipped += 1
            continue

        device_id = (row.get("device_id") or fallback_device_id).strip()
        if not device_id:
            skipped += 1
            continue

        try:
            device = Device.objects.get(device_id=device_id)
        except Device.DoesNotExist:
            skipped += 1
            continue

        # za svaki column u CSV-u (osim vrijeme, soba, device_id)
        for key, value in row.items():
            if key in ("vrijeme", "soba", "device_id"):
                continue
            if value is None or str(value).strip() == "":
                continue

            try:
                temperature = float(value)
            except ValueError:
                continue

            try:
                sensor = Sensor.objects.get(device=device, name=key)
            except Sensor.DoesNotExist:
                continue

            SensorReading.objects.create(
                room=device.room,
                sensor=sensor,
                temperature_c=temperature
            )
            inserted += 1

    return JsonResponse({"inserted": inserted, "skipped": skipped}, status=201)
