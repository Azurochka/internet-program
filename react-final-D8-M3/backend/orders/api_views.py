from django.db.models import Prefetch
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsRentalStaff
from cart.cart import CartLine

from .models import Booking, Order
from .serializers import OrderCreateSerializer, OrderSerializer, StaffOrderSerializer
from .services import BookingError, cancel_order, change_status, place_order


def orders_with_bookings():
    bookings = Booking.objects.select_related("unit__tool")
    return Order.objects.prefetch_related(Prefetch("bookings", queryset=bookings))


class OrderListCreateView(generics.ListAPIView):
    """Мои заказы; POST — оформить бронь по строкам корзины."""

    serializer_class = OrderSerializer

    def get_queryset(self):
        return orders_with_bookings().filter(user=self.request.user)

    def post(self, request):
        data = OrderCreateSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        contact = {key: data.validated_data[key] for key in ("full_name", "phone", "comment")}
        lines = [
            CartLine("", line["tool"], line["start"], line["end"], line["quantity"])
            for line in data.validated_data["lines"]
        ]
        try:
            order = place_order(request.user, contact, lines)
        except BookingError as error:
            raise ValidationError({"detail": str(error)})
        order = orders_with_bookings().get(pk=order.pk)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(generics.RetrieveAPIView):
    """Свой заказ. Чужой — 404, как будто его нет."""

    serializer_class = OrderSerializer

    def get_queryset(self):
        return orders_with_bookings().filter(user=self.request.user)


class OrderCancelView(APIView):
    def post(self, request, pk):
        order = generics.get_object_or_404(Order, pk=pk, user=request.user)
        if not order.can_be_cancelled or not cancel_order(order):
            raise ValidationError({"detail": f"Заказ в статусе «{order.get_status_display()}» отменить нельзя."})
        return Response(OrderSerializer(orders_with_bookings().get(pk=pk)).data)


class StaffOrderListView(generics.ListAPIView):
    """Все заказы для сотрудника, ?status= для отбора."""

    serializer_class = StaffOrderSerializer
    permission_classes = [IsRentalStaff]

    def get_queryset(self):
        orders = orders_with_bookings().select_related("user")
        if wanted := self.request.query_params.get("status"):
            if wanted not in Order.Status.values:
                raise ValidationError({"status": ["Неизвестный статус."]})
            orders = orders.filter(status=wanted)
        return orders


class StaffOrderDetailView(generics.RetrieveAPIView):
    serializer_class = StaffOrderSerializer
    permission_classes = [IsRentalStaff]
    queryset = orders_with_bookings().select_related("user")


class StaffOrderStatusView(APIView):
    """Смена статуса: только допустимый переход, иначе 400."""

    permission_classes = [IsRentalStaff]

    def post(self, request, pk):
        order = generics.get_object_or_404(Order, pk=pk)
        new_status = request.data.get("status")
        if new_status not in Order.Status.values:
            raise ValidationError({"status": ["Неизвестный статус."]})
        if not change_status(order, new_status):
            raise ValidationError({"status": [
                f"Из статуса «{order.get_status_display()}» нельзя перейти "
                f"в «{Order.Status(new_status).label}»."
            ]})
        order = orders_with_bookings().select_related("user").get(pk=pk)
        return Response(StaffOrderSerializer(order).data)
