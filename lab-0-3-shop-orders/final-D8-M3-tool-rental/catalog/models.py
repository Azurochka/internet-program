from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models, transaction
from django.urls import reverse


class Category(models.Model):
    name = models.CharField("Название", max_length=100, unique=True)
    slug = models.SlugField("Адрес (slug)", max_length=100, unique=True)

    class Meta:
        verbose_name = "категория"
        verbose_name_plural = "категории"
        ordering = ["name"]

    def __str__(self):
        return self.name

    def get_absolute_url(self):
        return reverse("catalog:tool_list_by_category", args=[self.slug])


class Brand(models.Model):
    name = models.CharField("Название", max_length=100, unique=True)
    country = models.CharField("Страна", max_length=60, blank=True)

    class Meta:
        verbose_name = "производитель"
        verbose_name_plural = "производители"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Tool(models.Model):
    """Модель инструмента: то, что видит клиент в каталоге."""

    class PowerSource(models.TextChoices):
        MAINS = "mains", "Сетевой"
        BATTERY = "battery", "Аккумуляторный"
        PETROL = "petrol", "Бензиновый"
        MANUAL = "manual", "Ручной"

    category = models.ForeignKey(
        Category, verbose_name="Категория", on_delete=models.PROTECT, related_name="tools"
    )
    brand = models.ForeignKey(
        Brand, verbose_name="Производитель", on_delete=models.PROTECT, related_name="tools"
    )
    name = models.CharField("Название", max_length=200)
    slug = models.SlugField("Адрес (slug)", max_length=200, unique=True)
    description = models.TextField("Описание", blank=True)
    power_source = models.CharField(
        "Питание", max_length=20, choices=PowerSource.choices, default=PowerSource.MAINS
    )
    price_per_day = models.DecimalField(
        "Цена за сутки, ₽",
        max_digits=8,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0.01"))],
    )
    deposit = models.DecimalField(
        "Залог, ₽",
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(Decimal("0"))],
    )
    image = models.ImageField("Фото", upload_to="tools/", blank=True)
    is_active = models.BooleanField("Показывать в каталоге", default=True)
    search_index = models.TextField(editable=False, blank=True)
    created_at = models.DateTimeField("Добавлен", auto_now_add=True)

    class Meta:
        verbose_name = "инструмент"
        verbose_name_plural = "инструменты"
        ordering = ["name"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(price_per_day__gt=0), name="tool_price_positive"
            ),
            models.CheckConstraint(
                condition=models.Q(deposit__gte=0), name="tool_deposit_not_negative"
            ),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        # SQLite не умеет переводить кириллицу в нижний регистр, поэтому
        # строку для поиска готовим в Python и ищем по ней
        self.search_index = f"{self.name} {self.brand.name} {self.description}".lower()
        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse("catalog:tool_detail", args=[self.slug])

    def working_units(self):
        return self.units.filter(condition=ToolUnit.Condition.GOOD)


class ToolUnit(models.Model):
    """Конкретный экземпляр инструмента с инвентарным номером."""

    class Condition(models.TextChoices):
        GOOD = "good", "Исправен"
        REPAIR = "repair", "В ремонте"
        RETIRED = "retired", "Списан"

    tool = models.ForeignKey(
        Tool, verbose_name="Инструмент", on_delete=models.PROTECT, related_name="units"
    )
    inventory_number = models.CharField("Инвентарный номер", max_length=30, unique=True)
    condition = models.CharField(
        "Состояние", max_length=20, choices=Condition.choices, default=Condition.GOOD
    )
    note = models.CharField("Заметка", max_length=200, blank=True)

    class Meta:
        verbose_name = "экземпляр"
        verbose_name_plural = "экземпляры"
        ordering = ["tool__name", "inventory_number"]

    def __str__(self):
        return f"{self.tool} — {self.inventory_number}"

    def save(self, *args, **kwargs):
        """Модуль М3: если у инструмента было 0 исправных экземпляров, а стало больше,
        всем, у кого он в избранном, уходит уведомление «снова в наличии».

        «До» считается по базе до сохранения, «после» — после, поэтому правило срабатывает
        и при добавлении нового экземпляра, и при возврате старого из ремонта.
        """
        from favorites.services import notify_back_in_stock  # favorites зависит от catalog

        with transaction.atomic():
            before = self.tool.working_units().count()
            super().save(*args, **kwargs)
            if before == 0 and self.tool.working_units().exists():
                notify_back_in_stock(self.tool)
