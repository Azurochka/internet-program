from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter

from .serializers import OrderSerializer
from .services import cancel_order


class OrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = OrderSerializer

    def get_queryset(self):
        return self.request.user.orders.prefetch_related("items__product")

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if not order.can_be_cancelled:
            return Response(
                {"detail": "Отменить можно только новый заказ."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        cancel_order(order)
        return Response(self.get_serializer(order).data)


router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")

urlpatterns = router.urls
