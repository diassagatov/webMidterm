from django.conf import settings
from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name


class Word(models.Model):
    word = models.CharField(max_length=100)
    translation = models.CharField(max_length=200)
    example = models.CharField(max_length=300, blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='words')
    # owner is empty for the built-in (public) words that guests see
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                              null=True, blank=True, related_name='words')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.word


class Attempt(models.Model):
    """One shown card: which user saw which word and whether they knew it."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='attempts')
    word = models.ForeignKey(Word, on_delete=models.CASCADE, related_name='attempts')
    correct = models.BooleanField()
    created_at = models.DateTimeField(auto_now_add=True)
