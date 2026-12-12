from django.db.models import Count, Exists, OuterRef, Q, Value
from rest_framework import generics, permissions
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.views import APIView

from favorites.models import Favorite
from orders.availability import busy_periods, free_count, rental_cost, rental_days, tools_free_on

from .forms import SORT_OPTIONS, RentalPeriodForm
from .models import Brand, Category, Tool, ToolUnit
from .serializers import BrandSerializer, CategorySerializer, ToolCardSerializer, ToolDetailSerializer


def period_from(params):
    """Проверяет даты теми же правилами, что и сайт; ошибка — 400 в формате DRF."""
    form = RentalPeriodForm(params)
    if not form.is_valid():
        raise ValidationError({
            ("non_field_errors" if field == "__all__" else field): errors
            for field, errors in form.errors.items()
        })
    return form.cleaned_data["start"], form.cleaned_data["end"]


def catalog_queryset(user):
    favorite = Value(False)
    if user.is_authenticated:
        favorite = Exists(Favorite.objects.filter(user=user, tool=OuterRef("pk")))
    return (
        Tool.objects.filter(is_active=True)
        .select_related("category", "brand")
        .annotate(
            working_count=Count("units", filter=Q(units__condition=ToolUnit.Condition.GOOD)),
            is_favorite=favorite,
        )
    )


class CatalogPagination(PageNumberPagination):
    page_size = 8


class ToolListView(generics.ListAPIView):
    """Каталог: search, category (slug), power, start+end (свободен на даты), ordering, page."""

    serializer_class = ToolCardSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = CatalogPagination

    def get_queryset(self):
        params = self.request.query_params
        tools = catalog_queryset(self.request.user)
        if search := params.get("search", "").strip():
            tools = tools.filter(search_index__contains=search.lower())
        if category := params.get("category"):
            tools = tools.filter(category__slug=category)
        if power := params.get("power"):
            if power not in Tool.PowerSource.values:
                raise ValidationError({"power": ["Неизвестный тип питания."]})
            tools = tools.filter(power_source=power)
        if params.get("start") or params.get("end"):
            tools = tools_free_on(tools, *period_from(params))
        ordering = params.get("ordering", "name")
        if ordering not in SORT_OPTIONS:
            raise ValidationError({"ordering": [f"Допустимо: {', '.join(SORT_OPTIONS)}."]})
        return tools.order_by(SORT_OPTIONS[ordering][0], "pk")


class ToolDetailView(generics.RetrieveAPIView):
    serializer_class = ToolDetailSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return catalog_queryset(self.request.user)

    def get_serializer_context(self):
        context = super().get_serializer_context()
        if "pk" in self.kwargs:
            context["busy"] = busy_periods(self.kwargs["pk"])
        return context


class AvailabilityView(APIView):
    """Сколько экземпляров свободно на даты и сколько стоит аренда одного."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        tool = generics.get_object_or_404(Tool, pk=pk, is_active=True)
        start, end = period_from(request.query_params)
        return Response({
            "start": start,
            "end": end,
            "days": rental_days(start, end),
            "free": free_count(tool, start, end),
            "cost": rental_cost(tool, start, end),
        })


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class BrandListView(generics.ListAPIView):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
