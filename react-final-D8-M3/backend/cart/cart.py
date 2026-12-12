import datetime
from dataclasses import dataclass

from catalog.models import Tool
from orders.availability import free_count, rental_cost, rental_days

CART_SESSION_KEY = "rental_cart"


def make_key(tool_id, start, end):
    return f"{tool_id}|{start.isoformat()}|{end.isoformat()}"


@dataclass
class CartLine:
    key: str
    tool: Tool
    start: datetime.date
    end: datetime.date
    quantity: int

    @property
    def days(self):
        return rental_days(self.start, self.end)

    @property
    def cost(self):
        return rental_cost(self.tool, self.start, self.end, self.quantity)

    @property
    def is_expired(self):
        """Дата начала уже прошла — такую строку оформить нельзя."""
        return self.start < datetime.date.today()


class Cart:
    """Корзина в сессии: {"id|начало|конец": количество экземпляров}."""

    def __init__(self, request):
        self.session = request.session
        self.items = self.session.get(CART_SESSION_KEY, {})

    def add(self, tool, start, end, quantity):
        """Добавляет не больше, чем свободно экземпляров на эти даты. Возвращает итог в корзине."""
        key = make_key(tool.pk, start, end)
        wanted = self.items.get(key, 0) + quantity
        in_cart = min(wanted, free_count(tool, start, end))
        if in_cart > 0:
            self.items[key] = in_cart
        else:
            self.items.pop(key, None)
        self.save()
        return in_cart

    def remove(self, key):
        self.items.pop(key, None)
        self.save()

    def clear(self):
        self.items = {}
        self.save()

    def save(self):
        self.session[CART_SESSION_KEY] = self.items
        self.session.modified = True

    def lines(self):
        parsed = []
        for key, quantity in self.items.items():
            tool_id, start, end = key.split("|")
            parsed.append((key, int(tool_id), datetime.date.fromisoformat(start),
                           datetime.date.fromisoformat(end), quantity))
        tools = Tool.objects.filter(is_active=True).in_bulk([item[1] for item in parsed])
        return [
            CartLine(key, tools[tool_id], start, end, quantity)
            for key, tool_id, start, end, quantity in parsed
            if tool_id in tools
        ]

    def __len__(self):
        return sum(self.items.values())
