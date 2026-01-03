from django.contrib.auth.models import User
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    username = (request.data.get("username") or "").strip()
    email = (request.data.get("email") or "").strip()
    password = request.data.get("password") or ""

    first_name = (request.data.get("first_name") or "").strip()
    last_name  = (request.data.get("last_name") or "").strip()

    if not username or not password:
        return Response({"detail": "username and password are required"}, status=400)

    if User.objects.filter(username=username).exists():
        return Response({"detail": "username already exists"}, status=400)

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
    )
    return Response(
        {"id": user.id, "username": user.username, "email": user.email,
         "first_name": user.first_name, "last_name": user.last_name},
        status=201
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    u = request.user
    return Response({"id": u.id, "username": u.username, "email": u.email})
