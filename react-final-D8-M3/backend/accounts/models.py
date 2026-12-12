from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    """Клиент проката. Своя модель с первой миграции, чтобы потом можно было добавлять поля."""
