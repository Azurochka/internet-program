def unread_notifications(request):
    """Счётчик непрочитанных уведомлений для шапки."""
    if not request.user.is_authenticated:
        return {}
    return {"unread_count": request.user.notifications.filter(is_read=False).count()}
