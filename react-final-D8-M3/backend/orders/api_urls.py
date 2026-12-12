from django.urls import path

from . import api_views

urlpatterns = [
    path("", api_views.OrderListCreateView.as_view(), name="api-orders"),
    path("<int:pk>/", api_views.OrderDetailView.as_view(), name="api-order"),
    path("<int:pk>/cancel/", api_views.OrderCancelView.as_view(), name="api-order-cancel"),
]

staff_urlpatterns = [
    path("orders/", api_views.StaffOrderListView.as_view(), name="api-staff-orders"),
    path("orders/<int:pk>/", api_views.StaffOrderDetailView.as_view(), name="api-staff-order"),
    path("orders/<int:pk>/status/", api_views.StaffOrderStatusView.as_view(), name="api-staff-order-status"),
]
