import datetime

from rest_framework import serializers

from catalog.forms import MAX_RENTAL_DAYS
from catalog.models import Tool

from .models import Booking, Order


class BookingSerializer(serializers.ModelSerializer):
    tool_id = serializers.IntegerField(source="unit.tool_id")
    tool = serializers.CharField(source="unit.tool.name")
    unit = serializers.CharField(source="unit.inventory_number")
    days = serializers.IntegerField()
    cost = serializers.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        model = Booking
        fields = ["id", "tool_id", "tool", "unit", "start_date", "end_date",
                  "price_per_day", "deposit", "days", "cost"]


class OrderSerializer(serializers.ModelSerializer):
    status_label = serializers.CharField(source="get_status_display")
    bookings = BookingSerializer(many=True)
    total_price = serializers.DecimalField(max_digits=12, decimal_places=2)
    can_be_cancelled = serializers.BooleanField()

    class Meta:
        model = Order
        fields = ["id", "status", "status_label", "full_name", "phone", "comment",
                  "created_at", "bookings", "total_price", "can_be_cancelled"]


class OrderLineSerializer(serializers.Serializer):
    """Строка корзины от клиента: только то, что он выбирает. Цены считает сервер."""

    tool = serializers.PrimaryKeyRelatedField(queryset=Tool.objects.filter(is_active=True))
    start = serializers.DateField()
    end = serializers.DateField()
    quantity = serializers.IntegerField(min_value=1, max_value=20)

    def validate(self, attrs):
        start, end = attrs["start"], attrs["end"]
        if start < datetime.date.today():
            raise serializers.ValidationError("Дата начала аренды уже прошла.")
        if end < start:
            raise serializers.ValidationError("Дата окончания раньше даты начала.")
        if (end - start).days + 1 > MAX_RENTAL_DAYS:
            raise serializers.ValidationError(f"Аренда — не больше {MAX_RENTAL_DAYS} суток.")
        return attrs


class OrderCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.RegexField(r"^\+?[\d\s()-]{6,30}$", error_messages={
        "invalid": "Телефон: цифры, пробелы, скобки и дефисы, не меньше 6 символов.",
    })
    comment = serializers.CharField(required=False, allow_blank=True, default="")
    lines = OrderLineSerializer(many=True, allow_empty=False)


class StaffOrderSerializer(OrderSerializer):
    client = serializers.CharField(source="user.username")
    allowed_transitions = serializers.SerializerMethodField()

    class Meta(OrderSerializer.Meta):
        fields = [*OrderSerializer.Meta.fields, "client", "updated_at", "allowed_transitions"]

    def get_allowed_transitions(self, order):
        return [
            {"status": status, "label": Order.Status(status).label}
            for status in Order.TRANSITIONS[order.status]
        ]
