from django.contrib.auth.models import User
from datetime import date
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth import authenticate, login, logout
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from rest_framework import status
from .models import Profile


@api_view(["POST"])
@permission_classes([AllowAny])
@csrf_exempt
def register(request):
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    first_name = (request.data.get("first_name") or "").strip()
    last_name  = (request.data.get("last_name") or "").strip()

    if not email or not password:
        return Response(
            {"detail": "Email and password are required"},
            status=400
        )

    if User.objects.filter(username=email).exists():
        return Response(
            {"detail": "User with this email already exists"},
            status=400
        )

    user = User.objects.create_user(
        username=email,     
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
    )

    return Response(
        {
            "id": user.id,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
        },
        status=201
    )
    
@api_view(["POST"])
@permission_classes([AllowAny])
@csrf_exempt
def login_view(request):
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    if not email or not password:
        return Response(
            {"detail": "Email and password are required"},
            status=400
        )

    user = authenticate(username=email, password=password)
    if user is None:
        return Response(
            {"detail": "Invalid credentials"},
            status=400
        )

    login(request, user)   # 🔑 SESSION COOKIE
    return Response({"id": user.id, "email": user.email})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@csrf_exempt
def logout_view(request):
    logout(request)
    return Response({"detail": "Logged out"})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    u = request.user
    return Response({
        "id": u.id,
        "username": u.username,
        "email": u.email,
        "first_name": u.first_name,
        "last_name": u.last_name,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf(request):
    return Response({"detail": "CSRF cookie set"})


@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    profile, _ = Profile.objects.get_or_create(user=request.user)

    if request.method == "GET":
        return Response({
            "first_name": request.user.first_name,
            "last_name": request.user.last_name,
            "email": request.user.email,
            "phone": profile.phone,
            "birth_date": profile.birth_date.isoformat() if profile.birth_date else "",
            "address": profile.address,
            "city": profile.city,
            "country": profile.country,
            "bio": profile.bio,
        })

    data = request.data or {}
    user = request.user

    if "first_name" in data:
        user.first_name = data.get("first_name") or ""
    if "last_name" in data:
        user.last_name = data.get("last_name") or ""
    if "email" in data:
        user.email = data.get("email") or ""

    profile.phone = data.get("phone") or ""
    profile.address = data.get("address") or ""
    profile.city = data.get("city") or ""
    profile.country = data.get("country") or ""
    profile.bio = data.get("bio") or ""

    birth_date = data.get("birth_date")
    if birth_date:
        try:
            profile.birth_date = date.fromisoformat(birth_date)
        except ValueError:
            return Response({"detail": "Invalid birth_date format"}, status=400)
    else:
        profile.birth_date = None

    user.save()
    profile.save()

    return Response({
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "phone": profile.phone,
        "birth_date": profile.birth_date.isoformat() if profile.birth_date else "",
        "address": profile.address,
        "city": profile.city,
        "country": profile.country,
        "bio": profile.bio,
    })
