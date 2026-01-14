from django.urls import path
from .views_device import room_devices #create_device, list_devices, room_devices
from .views import register, me, login_view, logout_view, csrf, profile_view
from .views_room import create_room, list_rooms
from .views_sensor import device_sensors
from .views_measurement import upload_measurements_csv, room_measurements

urlpatterns = [
    path("auth/register/", register),
    path("auth/me/", me),
    path("room/create/", create_room),
    path("rooms/", list_rooms),
    path("room/<str:room_name>/devices/", room_devices),
    path("device/<int:device_id>/sensors/", device_sensors),
    path("auth/login/", login_view),
    path("auth/logout/", logout_view),
    path("auth/csrf/", csrf),
    path("profile/", profile_view),
    path("measurements/upload-csv/", upload_measurements_csv),
    path("room/<str:room_name>/measurements/", room_measurements),
]
