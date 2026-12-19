from django.urls import path

from . import views

urlpatterns = [
    path('categories/', views.CategoryListView.as_view()),
    path('cards/random/', views.RandomCardView.as_view()),
    path('words/', views.WordListView.as_view()),
    path('words/<int:pk>/', views.WordDetailView.as_view()),
    path('attempts/', views.AttemptCreateView.as_view()),
    path('history/', views.HistoryView.as_view()),
]
