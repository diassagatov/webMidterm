from django.db.models import Q
from rest_framework import serializers

from .models import Attempt, Category, Word


def visible_words(user):
    """Built-in words for everyone, plus the user's own words if logged in."""
    if user.is_authenticated:
        return Word.objects.filter(Q(owner__isnull=True) | Q(owner=user))
    return Word.objects.filter(owner__isnull=True)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class CardSerializer(serializers.ModelSerializer):
    """A random card. Same shape for guests and users."""
    category = serializers.CharField(source='category.name')

    class Meta:
        model = Word
        fields = ['id', 'word', 'translation', 'example', 'category']


class WordSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(source='category', queryset=Category.objects.all())
    category = serializers.CharField(source='category.name', read_only=True)
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Word
        fields = ['id', 'word', 'translation', 'example', 'category_id', 'category', 'is_mine', 'created_at']
        read_only_fields = ['created_at']

    def get_is_mine(self, obj) -> bool:
        return obj.owner_id == self.context['request'].user.id

    def validate_word(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError('This field may not be blank.')
        user = self.context['request'].user
        same = Word.objects.filter(owner=user, word__iexact=value)
        if self.instance:
            same = same.exclude(pk=self.instance.pk)
        if same.exists():
            raise serializers.ValidationError('You already have this word.')
        return value


class AttemptSerializer(serializers.ModelSerializer):
    word_id = serializers.PrimaryKeyRelatedField(source='word', queryset=Word.objects.none())
    word = serializers.CharField(source='word.word', read_only=True)
    translation = serializers.CharField(source='word.translation', read_only=True)

    class Meta:
        model = Attempt
        fields = ['id', 'word_id', 'word', 'translation', 'correct', 'created_at']
        read_only_fields = ['created_at']

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get('request')
        if request:  # only words the user can see are valid, others give 400
            fields['word_id'].queryset = visible_words(request.user)
        return fields


class HistorySerializer(serializers.ModelSerializer):
    """One row of the history: a word and the user's results for it."""
    shown = serializers.IntegerField()
    guessed = serializers.IntegerField()
    not_guessed = serializers.IntegerField()
    last_seen = serializers.DateTimeField()

    class Meta:
        model = Word
        fields = ['id', 'word', 'translation', 'shown', 'guessed', 'not_guessed', 'last_seen']
