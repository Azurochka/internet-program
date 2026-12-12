from django.urls import path

from . import views

app_name = "cart"

urlpatterns = [
    path("", views.cart_detail, name="detail"),
    path("add/<int:tool_id>/", views.cart_add, name="add"),
    path("remove/", views.cart_remove, name="remove"),
]
