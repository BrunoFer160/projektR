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
