import django_filters

from .models import Word


class WordFilter(django_filters.FilterSet):
    """?category=<id>&mine=true"""
    mine = django_filters.BooleanFilter(method='filter_mine', label='Only my words (true) or only built-in (false)')

    class Meta:
        model = Word
        fields = ['category', 'mine']

    def filter_mine(self, queryset, name, value):
        if value:
            return queryset.filter(owner=self.request.user)
        return queryset.filter(owner__isnull=True)
