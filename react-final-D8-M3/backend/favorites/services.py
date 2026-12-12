from .models import Favorite, Notification


def toggle_favorite(user, tool):
    """Добавляет инструмент в избранное или убирает оттуда. Возвращает True, если теперь в избранном."""
    favorite, created = Favorite.objects.get_or_create(user=user, tool=tool)
    if not created:
        favorite.delete()
    return created


def notify_back_in_stock(tool):
    """Уведомления всем, у кого инструмент в избранном. Возвращает число уведомлений."""
    user_ids = Favorite.objects.filter(tool=tool).values_list("user_id", flat=True)
    notifications = [
        Notification(
            user_id=user_id,
            text=f"«{tool.name}» снова в наличии — можно бронировать.",
            link=tool.get_absolute_url(),
            tool=tool,
        )
        for user_id in user_ids
    ]
    Notification.objects.bulk_create(notifications)
    return len(notifications)
