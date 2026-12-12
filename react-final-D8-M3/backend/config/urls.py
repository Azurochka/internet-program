from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from catalog.api_urls import staff_urlpatterns as staff_tools
from orders.api_urls import staff_urlpatterns as staff_orders

admin.site.site_header = "Сиреневый ключ — управление"
admin.site.site_title = "Сиреневый ключ"

urlpatterns = [
    path("api/auth/", include("accounts.api_urls")),
    path("api/catalog/", include("catalog.api_urls")),
    path("api/orders/", include("orders.api_urls")),
    path("api/staff/", include(staff_orders)),
    path("api/staff/", include(staff_tools)),
    path("api/", include("favorites.api_urls")),
    path("admin/", admin.site.urls),
    path("accounts/", include("accounts.urls")),
    path("cart/", include("cart.urls")),
    path("orders/", include("orders.urls")),
    path("favorites/", include("favorites.urls")),
    path("", include("catalog.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
