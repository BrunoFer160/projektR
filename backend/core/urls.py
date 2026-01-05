from django.urls import path

from .views_device import room_devices #create_device, list_devices, room_devices
from .views import register, me
from .views_room import create_room, list_rooms
from .views_sensor import device_sensors

urlpatterns = [
    path("auth/register/", register),
    path("auth/me/", me),
    path("room/create/", create_room),
    path("rooms/", list_rooms),
    # path("device/create/", create_device),
    # path("devices/", list_devices),
    path("room/<str:room_name>/devices/", room_devices),
    path("device/<int:device_id>/sensors/", device_sensors),
]