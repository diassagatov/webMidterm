from django.db.models import Count, Max, Q
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import WordFilter
from .models import Category, Word
from .permissions import IsOwnerOrReadOnly
from .serializers import (AttemptSerializer, CardSerializer, CategorySerializer,
                          HistorySerializer, WordSerializer, visible_words)


def int_param(request, name):
    value = request.query_params.get(name)
    if value in (None, ''):
        return None
    if not value.isdigit():
        raise ValidationError({name: 'Must be a positive integer.'})
    return int(value)


# ---------- Public (guests too) ----------

class CategoryListView(generics.ListAPIView):
    """GET /api/categories/ - all categories, not paginated"""
    queryset = Category.objects.order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    pagination_class = None
    filter_backends = []


class RandomCardView(APIView):
    """GET /api/cards/random/?category=&exclude= - one random card.
    Guests get built-in words only, logged-in users also get their own words."""
    permission_classes = [AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter('category', int, description='Category id'),
            OpenApiParameter('exclude', int, description='Word id to skip (the card shown right before)'),
        ],
        responses=CardSerializer,
    )
    def get(self, request):
        words = visible_words(request.user)
        category = int_param(request, 'category')
        if category is not None:
            words = words.filter(category_id=category)
        exclude = int_param(request, 'exclude')
        if exclude is not None and words.exclude(pk=exclude).exists():
            words = words.exclude(pk=exclude)
        card = words.select_related('category').order_by('?').first()
        if card is None:
            raise NotFound('No cards found.')
        return Response(CardSerializer(card).data)


# ---------- Words (logged-in users) ----------

class WordListView(generics.ListCreateAPIView):
    """GET /api/words/?category=&mine=&search=&ordering=&page=  |  POST /api/words/"""
    serializer_class = WordSerializer
    filterset_class = WordFilter
    search_fields = ['word', 'translation']
    ordering_fields = ['word', 'created_at']
    ordering = ['word']

    def get_queryset(self):
        return visible_words(self.request.user).select_related('category')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class WordDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET / PUT / PATCH / DELETE /api/words/<id>/ - only the owner may change or delete"""
    serializer_class = WordSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]

    def get_queryset(self):
        return visible_words(self.request.user).select_related('category')


# ---------- Answers and history (logged-in users) ----------

class AttemptCreateView(generics.CreateAPIView):
    """POST /api/attempts/ - save "guessed" / "not guessed" for a shown card"""
    serializer_class = AttemptSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class HistoryView(generics.ListAPIView):
    """GET /api/history/?search=&ordering=&page= - every word the user was shown:
    how many times, how many times guessed / not guessed, when last"""
    serializer_class = HistorySerializer
    search_fields = ['word', 'translation']
    ordering_fields = ['word', 'shown', 'guessed', 'not_guessed', 'last_seen']
    ordering = ['-last_seen']

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False):
            return Word.objects.none()
        mine = Q(attempts__user=self.request.user)
        return (visible_words(self.request.user)
                .annotate(shown=Count('attempts', filter=mine),
                          guessed=Count('attempts', filter=mine & Q(attempts__correct=True)),
                          not_guessed=Count('attempts', filter=mine & Q(attempts__correct=False)),
                          last_seen=Max('attempts__created_at', filter=mine))
                .filter(shown__gt=0))
