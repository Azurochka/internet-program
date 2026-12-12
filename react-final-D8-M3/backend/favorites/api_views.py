from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from catalog.api_views import catalog_queryset
from catalog.models import Tool
from catalog.serializers import ToolCardSerializer

from .models import Favorite
from .serializers import NotificationSerializer


class FavoriteListView(generics.ListAPIView):
    """Моё избранное — те же карточки, что в каталоге."""

    serializer_class = ToolCardSerializer
    pagination_class = None

    def get_queryset(self):
        return catalog_queryset(self.request.user).filter(
            favorites__user=self.request.user
        ).order_by("-favorites__created_at")


class FavoriteView(APIView):
    """PUT — добавить в избранное, DELETE — убрать. Оба повторяемые (идемпотентные)."""

    def put(self, request, tool_id):
        tool = generics.get_object_or_404(Tool, pk=tool_id, is_active=True)
        _, created = Favorite.objects.get_or_create(user=request.user, tool=tool)
        code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response({"tool": tool.pk, "is_favorite": True}, status=code)

    def delete(self, request, tool_id):
        Favorite.objects.filter(user=request.user, tool_id=tool_id).delete()
        return Response({"tool": tool_id, "is_favorite": False})


class NotificationListView(generics.ListAPIView):
    serializer_class = NotificationSerializer
    pagination_class = None

    def get_queryset(self):
        return self.request.user.notifications.all()[:50]


class UnreadCountView(APIView):
    """Только число — этот адрес клиент опрашивает каждые 30 секунд."""

    def get(self, request):
        return Response({"unread": request.user.notifications.filter(is_read=False).count()})


class NotificationReadView(APIView):
    def post(self, request, pk):
        notification = generics.get_object_or_404(request.user.notifications, pk=pk)
        notification.is_read = True
        notification.save(update_fields=["is_read"])
        return Response(NotificationSerializer(notification).data)


class NotificationReadAllView(APIView):
    def post(self, request):
        marked = request.user.notifications.filter(is_read=False).update(is_read=True)
        return Response({"marked": marked, "unread": 0})
