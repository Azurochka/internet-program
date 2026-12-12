from django.contrib import admin
from django.db.models import Count, Q

from .models import Brand, Category, Tool, ToolUnit


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name", "country")
    search_fields = ("name",)


class ToolUnitInline(admin.TabularInline):
    model = ToolUnit
    extra = 1
    fields = ("inventory_number", "condition", "note")


@admin.register(Tool)
class ToolAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "brand", "price_per_day", "deposit", "working", "is_active")
    list_filter = ("category", "brand", "power_source", "is_active")
    search_fields = ("name", "description")
    list_editable = ("is_active",)
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ToolUnitInline]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            working_count=Count("units", filter=Q(units__condition=ToolUnit.Condition.GOOD))
        )

    @admin.display(description="Исправно, шт.", ordering="working_count")
    def working(self, tool):
        return tool.working_count


@admin.register(ToolUnit)
class ToolUnitAdmin(admin.ModelAdmin):
    list_display = ("inventory_number", "tool", "condition", "note")
    list_filter = ("condition", "tool__category")
    search_fields = ("inventory_number", "tool__name")
    list_select_related = ("tool",)
    actions = ["send_to_repair", "mark_good"]

    @admin.action(description="Отправить в ремонт")
    def send_to_repair(self, request, queryset):
        for unit in queryset.exclude(condition=ToolUnit.Condition.REPAIR):
            unit.condition = ToolUnit.Condition.REPAIR
            unit.save()
        self.message_user(request, "Экземпляры отправлены в ремонт.")

    @admin.action(description="Отметить исправными")
    def mark_good(self, request, queryset):
        for unit in queryset.exclude(condition=ToolUnit.Condition.GOOD):
            unit.condition = ToolUnit.Condition.GOOD
            unit.save()
        self.message_user(request, "Экземпляры отмечены исправными.")
