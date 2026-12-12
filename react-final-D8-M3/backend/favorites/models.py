from django.conf import settings
from django.db import models

from catalog.models import Tool


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Клиент",
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    tool = models.ForeignKey(
        Tool, verbose_name="Инструмент", on_delete=models.CASCADE, related_name="favorites"
    )
    created_at = models.DateTimeField("Добавлен", auto_now_add=True)

    class Meta:
        verbose_name = "избранное"
        verbose_name_plural = "избранное"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["user", "tool"], name="favorite_unique"),
        ]

    def __str__(self):
        return f"{self.user} ♥ {self.tool}"


class Notification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Клиент",
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    text = models.CharField("Текст", max_length=300)
    link = models.CharField("Ссылка", max_length=300, blank=True)
    # для React-клиента: он строит ссылку на карточку сам, по id инструмента
    tool = models.ForeignKey(
        Tool, verbose_name="Инструмент", on_delete=models.SET_NULL, null=True, blank=True,
        related_name="+",
    )
    created_at = models.DateTimeField("Создано", auto_now_add=True)
    is_read = models.BooleanField("Прочитано", default=False)

    class Meta:
        verbose_name = "уведомление"
        verbose_name_plural = "уведомления"
        ordering = ["-created_at"]

    def __str__(self):
        return self.text
