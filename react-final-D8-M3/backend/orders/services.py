import datetime

from django.db import transaction

from catalog.models import ToolUnit

from .availability import overlapping_bookings
from .models import Booking, Order


class BookingError(Exception):
    """Бронь создать нельзя: даты прошли или свободных экземпляров не хватает."""


@transaction.atomic
def place_order(user, contact, cart_lines):
    """Создаёт заказ и брони на экземпляры. Всё в одной транзакции.

    contact — ФИО, телефон и комментарий; cart_lines — строки корзины (инструмент, даты, количество).

    Экземпляры каждого инструмента блокируются (select_for_update), затем запросом
    к базе отбрасываются те, у кого есть пересекающаяся бронь. Если свободных не хватает
    хотя бы для одной строки — исключение, и не сохраняется ни заказ, ни брони.
    Брони предыдущих строк этого же заказа уже в базе, поэтому две строки корзины
    на одни и те же даты не получат один экземпляр.
    """
    order = Order.objects.create(user=user, **contact)

    today = datetime.date.today()
    for line in cart_lines:
        if line.start < today:
            raise BookingError(f"«{line.tool.name}»: дата начала {line.start:%d.%m.%Y} уже прошла.")
        units = (
            ToolUnit.objects.select_for_update()
            .filter(tool=line.tool, condition=ToolUnit.Condition.GOOD)
            .exclude(pk__in=overlapping_bookings(line.start, line.end).values("unit_id"))
            .order_by("inventory_number")
        )
        free = list(units[: line.quantity])
        if len(free) < line.quantity:
            raise BookingError(
                f"«{line.tool.name}» с {line.start:%d.%m} по {line.end:%d.%m}: свободно "
                f"{len(free)} шт., а нужно {line.quantity}. Кто-то успел забронировать раньше."
            )
        for unit in free:
            Booking.objects.create(
                order=order,
                unit=unit,
                start_date=line.start,
                end_date=line.end,
                price_per_day=line.tool.price_per_day,
                deposit=line.tool.deposit,
            )
    return order


def change_status(order, status):
    """Меняет статус только по разрешённому переходу. Возвращает True, если изменён."""
    if not order.can_move_to(status):
        return False
    order.status = status
    order.save(update_fields=["status", "updated_at"])
    return True


def cancel_order(order):
    """Отмена освобождает экземпляры: брони отменённых заказов не участвуют в проверке дат."""
    return change_status(order, Order.Status.CANCELLED)
