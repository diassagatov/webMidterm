from drf_spectacular.utils import extend_schema
from rest_framework import generics, status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import AuthResponseSerializer, LoginSerializer, SignupSerializer, UserSerializer


def auth_response(user, status_code):
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'user': UserSerializer(user).data}, status=status_code)


class SignupView(APIView):
    """POST /api/auth/signup/ - create an account and get a token"""
    permission_classes = [AllowAny]

    @extend_schema(request=SignupSerializer, responses={201: AuthResponseSerializer})
    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return auth_response(user, status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login/ - exchange username + password for a token"""
    permission_classes = [AllowAny]

    @extend_schema(request=LoginSerializer, responses={200: AuthResponseSerializer})
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return auth_response(serializer.validated_data['user'], status.HTTP_200_OK)


class LogoutView(APIView):
    """POST /api/auth/logout/ - delete the current token"""

    @extend_schema(request=None, responses={204: None})
    def post(self, request):
        request.auth.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(generics.RetrieveAPIView):
    """GET /api/auth/me/ - the logged-in user (frontend checks the saved token with it)"""
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user
