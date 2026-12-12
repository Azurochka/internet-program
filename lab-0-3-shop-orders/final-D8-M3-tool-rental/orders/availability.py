"""Правило домена Д8: экземпляр свободен, если у него нет действующей брони,
пересекающейся с выбранным периодом. Все проверки — запросами к базе."""
import datetime

from catalog.models import ToolUnit

from .models import Booking, Order


def overlapping_bookings(start, end):
    """Брони, которые пересекаются с периодом [start, end] (границы включительно).

    Периоды пересекаются, если один начинается не позже конца другого и заканчивается
    не раньше его начала. Брони отменённых и возвращённых заказов экземпляр не занимают.
    """
    return Booking.objects.filter(start_date__lte=end, end_date__gte=start).exclude(
        order__status__in=Order.RELEASED
    )


def busy_periods(tool, days=30):
    """Занятые даты экземпляров инструмента на ближайшие дни — для карточки инструмента."""
    today = datetime.date.today()
    return (
        overlapping_bookings(today, today + datetime.timedelta(days=days))
        .filter(unit__tool=tool)
        .select_related("unit")
        .order_by("start_date", "unit__inventory_number")
    )


def free_units(tool, start, end):
    """Исправные экземпляры инструмента, свободные на весь период."""
    busy = overlapping_bookings(start, end).values("unit_id")
    return tool.working_units().exclude(pk__in=busy)


def free_count(tool, start, end):
    return free_units(tool, start, end).count()


def tools_free_on(tools, start, end):
    """Оставляет инструменты, у которых есть хотя бы один свободный экземпляр на период."""
    busy = overlapping_bookings(start, end).values("unit_id")
    free = ToolUnit.objects.filter(condition=ToolUnit.Condition.GOOD).exclude(pk__in=busy)
    return tools.filter(pk__in=free.values("tool_id"))


def rental_days(start, end):
    """Сутки считаются включительно: с 10 по 12 число — 3 суток."""
    return (end - start).days + 1


def rental_cost(tool, start, end, quantity=1):
    """Цена за сутки × число суток + залог — за каждый экземпляр."""
    return (tool.price_per_day * rental_days(start, end) + tool.deposit) * quantity
