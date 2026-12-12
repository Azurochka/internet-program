"""Рабочее место сотрудника: инструменты и экземпляры. Только для IsRentalStaff."""
from django.db.models import Count, Q
from rest_framework import generics
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from accounts.permissions import IsRentalStaff

from .models import Tool, ToolUnit
from .serializers import StaffToolSerializer, StaffUnitSerializer


def staff_tools():
    return Tool.objects.select_related("category", "brand").annotate(
        working_count=Count("units", filter=Q(units__condition=ToolUnit.Condition.GOOD)),
        units_count=Count("units"),
    )


class StaffToolListView(generics.ListCreateAPIView):
    """Все инструменты, включая скрытые; ?search= по названию. POST — новый инструмент."""

    serializer_class = StaffToolSerializer
    permission_classes = [IsRentalStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        tools = staff_tools()
        if search := self.request.query_params.get("search", "").strip():
            tools = tools.filter(search_index__contains=search.lower())
        return tools


class StaffToolDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = StaffToolSerializer
    permission_classes = [IsRentalStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    http_method_names = ["get", "patch"]

    def get_queryset(self):
        return staff_tools()


class StaffUnitListView(generics.ListCreateAPIView):
    """Экземпляры инструмента. Новый исправный экземпляр при нуле в наличии
    создаёт уведомления (модуль М3, ToolUnit.save)."""

    serializer_class = StaffUnitSerializer
    permission_classes = [IsRentalStaff]
    pagination_class = None

    def get_tool(self):
        return generics.get_object_or_404(Tool, pk=self.kwargs["tool_id"])

    def get_queryset(self):
        return ToolUnit.objects.filter(tool=self.get_tool())

    def perform_create(self, serializer):
        serializer.save(tool=self.get_tool())


class StaffUnitDetailView(generics.RetrieveUpdateAPIView):
    """Изменить состояние экземпляра: в ремонт, из ремонта, списать."""

    serializer_class = StaffUnitSerializer
    permission_classes = [IsRentalStaff]
    queryset = ToolUnit.objects.all()
    http_method_names = ["get", "patch"]
