from rest_framework import filters, permissions, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.routers import DefaultRouter

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class ProductPagination(PageNumberPagination):
    page_size = 8
    # корзине React нужен весь каталог разом: ?page_size=100
    page_size_query_param = "page_size"
    max_page_size = 100


class LowercaseSearchFilter(filters.SearchFilter):
    """SQLite сравнивает кириллицу без учёта регистра только в нижнем регистре.

    Поэтому ищем по search_index — это name и description в нижнем регистре
    (поле заполняется в Product.save, как в лабораторной №0.2), а запрос тоже
    приводим к нижнему регистру.
    """

    def get_search_terms(self, request):
        return [term.lower() for term in super().get_search_terms(request)]


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related("category")
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = ProductPagination
    filter_backends = [LowercaseSearchFilter, filters.OrderingFilter]
    search_fields = ["search_index"]
    ordering_fields = ["price", "name"]

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get("category")
        if category:
            queryset = queryset.filter(category__slug=category)
        if self.request.query_params.get("in_stock") == "1":
            queryset = queryset.filter(stock__gt=0)
        return queryset


router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("products", ProductViewSet)

urlpatterns = router.urls
