from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("", views.tool_list, name="tool_list"),
    path("category/<slug:category_slug>/", views.tool_list, name="tool_list_by_category"),
    path("tool/<slug:slug>/", views.tool_detail, name="tool_detail"),
]
