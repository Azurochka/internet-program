from django.urls import path

from . import api_views

urlpatterns = [
    path("favorites/", api_views.FavoriteListView.as_view(), name="api-favorites"),
    path("favorites/<int:tool_id>/", api_views.FavoriteView.as_view(), name="api-favorite"),
    path("notifications/", api_views.NotificationListView.as_view(), name="api-notifications"),
    path("notifications/unread-count/", api_views.UnreadCountView.as_view(), name="api-unread-count"),
    path("notifications/<int:pk>/read/", api_views.NotificationReadView.as_view(), name="api-notification-read"),
    path("notifications/read-all/", api_views.NotificationReadAllView.as_view(), name="api-notifications-read-all"),
]
