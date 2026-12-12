from rest_framework import serializers

from .models import Brand, Category, Tool, ToolUnit


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ["id", "name", "country"]


class ToolCardSerializer(serializers.ModelSerializer):
    """Карточка в каталоге. working_count и is_favorite приходят аннотацией из запроса."""

    category = serializers.CharField(source="category.name")
    brand = serializers.CharField(source="brand.name")
    power_label = serializers.CharField(source="get_power_source_display")
    working_count = serializers.IntegerField()
    is_favorite = serializers.BooleanField()

    class Meta:
        model = Tool
        fields = [
            "id", "name", "slug", "category", "brand", "power_source", "power_label",
            "price_per_day", "deposit", "image", "working_count", "is_favorite",
        ]


class ToolDetailSerializer(ToolCardSerializer):
    category = CategorySerializer()
    brand = BrandSerializer()
    busy = serializers.SerializerMethodField()

    class Meta(ToolCardSerializer.Meta):
        fields = [*ToolCardSerializer.Meta.fields, "description", "busy"]

    def get_busy(self, tool):
        """Занятые периоды экземпляров на 30 дней вперёд (без данных о клиентах)."""
        return [
            {"unit": booking.unit.inventory_number, "start": booking.start_date, "end": booking.end_date}
            for booking in self.context["busy"]
        ]


class StaffToolSerializer(serializers.ModelSerializer):
    """Инструмент для сотрудника: создание и изменение, фото через multipart."""

    working_count = serializers.IntegerField(read_only=True)
    units_count = serializers.IntegerField(read_only=True)
    slug = serializers.SlugField(
        max_length=200,
        error_messages={"invalid": "Адрес: латинские буквы, цифры, дефис и подчёркивание."},
    )

    class Meta:
        model = Tool
        fields = [
            "id", "category", "brand", "name", "slug", "description", "power_source",
            "price_per_day", "deposit", "image", "is_active", "working_count", "units_count",
        ]


class StaffUnitSerializer(serializers.ModelSerializer):
    condition_label = serializers.CharField(source="get_condition_display", read_only=True)

    class Meta:
        model = ToolUnit
        fields = ["id", "tool", "inventory_number", "condition", "condition_label", "note"]
        read_only_fields = ["tool"]
