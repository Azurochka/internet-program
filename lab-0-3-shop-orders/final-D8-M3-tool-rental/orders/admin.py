from django.contrib import admin

from .models import Booking, Order
from .services import change_status


class BookingInline(admin.TabularInline):
    model = Booking
    extra = 0
    fields = ("unit", "start_date", "end_date", "price_per_day", "deposit", "cost")
    readonly_fields = fields
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False

    @admin.display(description="Стоимость, ₽")
    def cost(self, booking):
        return booking.cost


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("__str__", "user", "full_name", "phone", "status", "created_at", "total")
    list_filter = ("status", "created_at")
    search_fields = ("full_name", "phone", "user__username", "bookings__unit__inventory_number")
    readonly_fields = ("user", "status", "created_at", "updated_at")
    inlines = [BookingInline]
    actions = ["confirm", "issue", "accept_return", "cancel"]

    def get_queryset(self, request):
        return super().get_queryset(request).select_related("user").prefetch_related("bookings")

    @admin.display(description="Сумма с залогом, ₽")
    def total(self, order):
        return order.total_price

    def _move(self, request, queryset, status):
        moved = sum(change_status(order, status) for order in queryset)
        skipped = queryset.count() - moved
        message = f"Статус «{Order.Status(status).label}» получили заказов: {moved}."
        if skipped:
            message += f" Пропущено (такой переход недопустим): {skipped}."
        self.message_user(request, message)

    @admin.action(description="Подтвердить")
    def confirm(self, request, queryset):
        self._move(request, queryset, Order.Status.CONFIRMED)

    @admin.action(description="Выдать инструмент")
    def issue(self, request, queryset):
        self._move(request, queryset, Order.Status.ISSUED)

    @admin.action(description="Принять возврат")
    def accept_return(self, request, queryset):
        self._move(request, queryset, Order.Status.RETURNED)

    @admin.action(description="Отменить")
    def cancel(self, request, queryset):
        self._move(request, queryset, Order.Status.CANCELLED)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    """Календарь броней: кто и когда занял экземпляр."""

    list_display = ("unit", "order", "start_date", "end_date", "order_status")
    list_filter = ("order__status", "unit__tool__category")
    search_fields = ("unit__inventory_number", "unit__tool__name")
    date_hierarchy = "start_date"
    list_select_related = ("unit__tool", "order")

    @admin.display(description="Статус заказа")
    def order_status(self, booking):
        return booking.order.get_status_display()

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
