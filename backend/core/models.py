from django.db import models
from django.contrib.auth.models import User

class Room(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="rooms")
    name = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.owner.username} - {self.name}"


class SensorReading(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name="readings")
    recorded_at = models.DateTimeField(auto_now_add=True)
    temperature_c = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    humidity = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)

    def __str__(self):
        return f"{self.room.name} @ {self.recorded_at}"


class Device(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name="devices")
    device_id = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=100, blank=True, default="")

    class Meta:
        db_table = "device"

    def __str__(self):
        label = self.name or self.device_id
        return f"{self.room.name} - {label}"


class Sensor(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="sensors")
    name = models.CharField(max_length=100)
    room = models.ForeignKey(Room, null=True, blank=True, on_delete=models.SET_NULL)
    
    class Meta:
        db_table = "sensor"
        unique_together = ("device", "name")

    def __str__(self):
        return f"{self.device.device_id} - {self.name}"


class Measurement(models.Model):
    sensor = models.ForeignKey(Sensor, on_delete=models.CASCADE, related_name="measurements")
    timestamp = models.DateTimeField()
    temperature_c = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)

    class Meta:
        db_table = "measurement"

    def __str__(self):
        return f"{self.sensor.name} @ {self.timestamp}"


class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(max_length=32, blank=True, default="")
    birth_date = models.DateField(null=True, blank=True)
    address = models.CharField(max_length=255, blank=True, default="")
    city = models.CharField(max_length=100, blank=True, default="")
    country = models.CharField(max_length=100, blank=True, default="")
    bio = models.TextField(blank=True, default="")

    def __str__(self):
        return f"{self.user.username} profile"
