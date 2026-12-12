"""Общие данные для тестов всех приложений."""
import datetime
from decimal import Decimal

from accounts.models import User
from catalog.models import Brand, Category, Tool, ToolUnit


def day(offset):
    return datetime.date.today() + datetime.timedelta(days=offset)


def make_tool(name="Перфоратор Makita HR2470", slug="hammer", units=1, price="500", deposit="3000",
              condition=ToolUnit.Condition.GOOD, power=Tool.PowerSource.MAINS):
    category, _ = Category.objects.get_or_create(slug="drills", defaults={"name": "Дрели и перфораторы"})
    brand, _ = Brand.objects.get_or_create(name="Makita", defaults={"country": "Япония"})
    tool = Tool.objects.create(
        category=category, brand=brand, name=name, slug=slug, power_source=power,
        price_per_day=Decimal(price), deposit=Decimal(deposit),
    )
    for number in range(units):
        ToolUnit.objects.create(tool=tool, inventory_number=f"{slug}-{number}", condition=condition)
    return tool


def make_user(username="klient"):
    return User.objects.create_user(username=username, password="Test-Pass-26")
