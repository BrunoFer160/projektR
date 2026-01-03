from django.http import JsonResponse
import csv
import os

def room_data(request, room_name):
    # Absolutna putanja do glavnog foldera "smartmonitor"
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
    data_file = os.path.join(base_dir, "data", f"{room_name}.csv")

    if not os.path.exists(data_file):
        return JsonResponse({"error": f"CSV file not found: {data_file}"}, status=404)

    results = []
    with open(data_file, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            # U tvom CSV-u:
            # vrijeme, soba, zid_unutra, zid_vani, radijator, zrak_u_sobi, zrak_vani
            time_val = row.get("vrijeme")
            temp_val = row.get("zrak_u_sobi")
            hum_val = None  # nema stupca za vlagu, ali može se dodati kasnije

            if not temp_val:
                continue

            try:
                temp = float(str(temp_val).replace(",", "."))
            except:
                continue

            results.append({
                "timestamp": time_val,
                "temperature": temp,
                "humidity": hum_val,  # zasad None jer nema u CSV-u
            })

    return JsonResponse(results, safe=False)
