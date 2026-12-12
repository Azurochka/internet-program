from django.urls import path

from . import api_views, staff_api

urlpatterns = [
    path("tools/", api_views.ToolListView.as_view(), name="api-tools"),
    path("tools/<int:pk>/", api_views.ToolDetailView.as_view(), name="api-tool"),
    path("tools/<int:pk>/availability/", api_views.AvailabilityView.as_view(), name="api-availability"),
    path("categories/", api_views.CategoryListView.as_view(), name="api-categories"),
    path("brands/", api_views.BrandListView.as_view(), name="api-brands"),
]

staff_urlpatterns = [
    path("tools/", staff_api.StaffToolListView.as_view(), name="api-staff-tools"),
    path("tools/<int:pk>/", staff_api.StaffToolDetailView.as_view(), name="api-staff-tool"),
    path("tools/<int:tool_id>/units/", staff_api.StaffUnitListView.as_view(), name="api-staff-units"),
    path("units/<int:pk>/", staff_api.StaffUnitDetailView.as_view(), name="api-staff-unit"),
]
