from django.conf import settings
from django.db import models
from django.urls import reverse

from catalog.models import ToolUnit


class Order(models.Model):
    class Status(models.TextChoices):
        NEW = "new", "Новый"
        CONFIRMED = "confirmed", "Подтверждён"
        ISSUED = "issued", "Инструмент выдан"
        RETURNED = "returned", "Возвращён"
        CANCELLED = "cancelled", "Отменён"

    # куда можно перейти из каждого статуса; всё остальное запрещено
    TRANSITIONS = {
        Status.NEW: [Status.CONFIRMED, Status.CANCELLED],
        Status.CONFIRMED: [Status.ISSUED, Status.CANCELLED],
        Status.ISSUED: [Status.RETURNED],
        Status.RETURNED: [],
        Status.CANCELLED: [],
    }
    # брони этих заказов больше не занимают экземпляры
    RELEASED = [Status.RETURNED, Status.CANCELLED]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Клиент",
        on_delete=models.PROTECT,
        related_name="orders",
    )
    status = models.CharField(
        "Статус", max_length=20, choices=Status.choices, default=Status.NEW
    )
    full_name = models.CharField("ФИО", max_length=150)
    phone = models.CharField("Телефон", max_length=30)
    comment = models.TextField("Комментарий", blank=True)
    created_at = models.DateTimeField("Оформлен", auto_now_add=True)
    updated_at = models.DateTimeField("Изменён", auto_now=True)

    class Meta:
        verbose_name = "заказ"
        verbose_name_plural = "заказы"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Заказ №{self.pk}"

    def get_absolute_url(self):
        return reverse("orders:detail", args=[self.pk])

    def can_move_to(self, status):
        return status in self.TRANSITIONS[self.status]

    @property
    def can_be_cancelled(self):
        """Клиент сам отменяет только новый заказ."""
        return self.status == self.Status.NEW

    @property
    def total_price(self):
        return sum(booking.cost for booking in self.bookings.all())


class Booking(models.Model):
    """Бронь одного экземпляра на период. Цена и залог — снимок на момент заказа."""

    order = models.ForeignKey(
        Order, verbose_name="Заказ", on_delete=models.CASCADE, related_name="bookings"
    )
    unit = models.ForeignKey(
        ToolUnit, verbose_name="Экземпляр", on_delete=models.PROTECT, related_name="bookings"
    )
    start_date = models.DateField("С")
    end_date = models.DateField("По")
    price_per_day = models.DecimalField("Цена за сутки", max_digits=8, decimal_places=2)
    deposit = models.DecimalField("Залог", max_digits=10, decimal_places=2)

    class Meta:
        verbose_name = "бронь"
        verbose_name_plural = "брони"
        ordering = ["start_date"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(end_date__gte=models.F("start_date")),
                name="booking_dates_order",
            ),
        ]

    def __str__(self):
        return f"{self.unit} с {self.start_date:%d.%m} по {self.end_date:%d.%m}"

    @property
    def days(self):
        return (self.end_date - self.start_date).days + 1

    @property
    def cost(self):
        return self.price_per_day * self.days + self.deposit
