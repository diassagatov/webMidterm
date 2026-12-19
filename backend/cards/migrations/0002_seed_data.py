# Prefills the database with categories and built-in words (owner = empty).
# Runs once, automatically, as part of `python manage.py migrate`.
# No users are created: everyone signs up through the app.
from django.db import migrations

WORDS = {
    'Animals': [
        ('dog', 'собака', 'The dog is barking at the mailman.'),
        ('cat', 'кошка', 'My cat sleeps all day.'),
        ('horse', 'лошадь', 'She rides a horse every weekend.'),
        ('bird', 'птица', 'A bird is singing outside.'),
        ('fish', 'рыба', 'We saw a big fish in the lake.'),
    ],
    'Food': [
        ('bread', 'хлеб', 'I buy fresh bread every morning.'),
        ('apple', 'яблоко', 'An apple a day keeps the doctor away.'),
        ('cheese', 'сыр', 'This cheese is from France.'),
        ('soup', 'суп', 'Grandma makes the best soup.'),
        ('honey', 'мёд', 'Add some honey to your tea.'),
    ],
    'Travel': [
        ('ticket', 'билет', 'I lost my train ticket.'),
        ('luggage', 'багаж', 'Your luggage is too heavy.'),
        ('journey', 'путешествие', 'The journey took ten hours.'),
        ('passport', 'паспорт', 'Do not forget your passport.'),
        ('departure', 'отправление', 'Departure is at 7 a.m.'),
    ],
    'Work': [
        ('deadline', 'крайний срок', 'The deadline is next Friday.'),
        ('salary', 'зарплата', 'He asked for a higher salary.'),
        ('meeting', 'встреча', 'The meeting starts at noon.'),
        ('colleague', 'коллега', 'My colleague helped me with the report.'),
        ('hire', 'нанимать', 'We need to hire two developers.'),
    ],
    'Feelings': [
        ('happy', 'счастливый', 'I am happy to see you.'),
        ('angry', 'злой', 'Why are you so angry?'),
        ('tired', 'уставший', 'I am too tired to go out.'),
        ('proud', 'гордый', 'Her parents are proud of her.'),
        ('scared', 'испуганный', 'The child was scared of the dark.'),
    ],
}


def seed(apps, schema_editor):
    Category = apps.get_model('cards', 'Category')
    Word = apps.get_model('cards', 'Word')
    for name, words in WORDS.items():
        category = Category.objects.create(name=name)
        for word, translation, example in words:
            Word.objects.create(word=word, translation=translation, example=example, category=category)


def unseed(apps, schema_editor):
    apps.get_model('cards', 'Word').objects.filter(owner__isnull=True).delete()
    apps.get_model('cards', 'Category').objects.all().delete()


class Migration(migrations.Migration):

    dependencies = [('cards', '0001_initial')]

    operations = [migrations.RunPython(seed, unseed)]
