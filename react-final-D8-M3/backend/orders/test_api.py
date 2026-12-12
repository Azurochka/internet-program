from rest_framework.test import APITestCase

from catalog.test_api import staff_user
from catalog.testing import day, make_tool, make_user
from orders.models import Booking, Order


class OrderApiTests(APITestCase):
    def setUp(self):
        self.tool = make_tool(units=1, price="500", deposit="3000")
        self.client_user = make_user()
        self.client.force_authenticate(self.client_user)

    def order(self, start, end, quantity=1, **extra):
        line = {"tool": self.tool.pk, "start": start, "end": end, "quantity": quantity, **extra}
        body = {"full_name": "Мария Соколова", "phone": "+7 913 555-20-26", "lines": [line]}
        return self.client.post("/api/orders/", body, format="json")

    def test_anonymous_cannot_order(self):
        self.client.force_authenticate(None)
        self.assertEqual(self.order(day(1), day(2)).status_code, 401)

    def test_price_from_client_is_ignored(self):
        response = self.order(day(1), day(3), price_per_day="1", cost="1")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["total_price"], 500 * 3 + 3000)
        self.assertEqual(Booking.objects.get().price_per_day, 500)

    def test_overlap_is_rejected_and_rolled_back(self):
        """Правило Д8: экземпляр уже занят на пересекающиеся даты — 400, ничего не сохранено."""
        self.order(day(1), day(5))
        self.client.force_authenticate(make_user("drugoi"))
        response = self.order(day(5), day(7))
        self.assertEqual(response.status_code, 400)
        self.assertIn("свободно 0 шт.", response.data["detail"])
        self.assertEqual(Order.objects.count(), 1)

    def test_second_line_failure_rolls_back_first(self):
        other = make_tool(name="Болгарка", slug="grinder", units=1)
        lines = [
            {"tool": other.pk, "start": day(1), "end": day(2), "quantity": 1},
            {"tool": self.tool.pk, "start": day(1), "end": day(2), "quantity": 2},
        ]
        body = {"full_name": "Мария", "phone": "+7 913 555-20-26", "lines": lines}
        response = self.client.post("/api/orders/", body, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(Order.objects.exists())
        self.assertFalse(Booking.objects.exists())

    def test_past_dates_rejected(self):
        response = self.order(day(-2), day(1))
        self.assertEqual(response.status_code, 400)
        self.assertIn("уже прошла", str(response.data))

    def test_foreign_order_is_404(self):
        order_id = self.order(day(1), day(2)).data["id"]
        self.client.force_authenticate(make_user("chuzhoi"))
        self.assertEqual(self.client.get(f"/api/orders/{order_id}/").status_code, 404)
        self.assertEqual(self.client.post(f"/api/orders/{order_id}/cancel/").status_code, 404)

    def test_cancel_frees_unit(self):
        order_id = self.order(day(1), day(2)).data["id"]
        response = self.client.post(f"/api/orders/{order_id}/cancel/")
        self.assertEqual(response.data["status"], "cancelled")
        self.assertEqual(self.order(day(1), day(2)).status_code, 201)


class StaffOrderApiTests(APITestCase):
    def setUp(self):
        self.order = Order.objects.create(user=make_user(), full_name="Мария", phone="1")
        self.client.force_authenticate(staff_user())

    def test_client_cannot_open_staff_orders(self):
        self.client.force_authenticate(make_user("klient2"))
        self.assertEqual(self.client.get("/api/staff/orders/").status_code, 403)

    def test_invalid_transition_is_400(self):
        url = f"/api/staff/orders/{self.order.pk}/status/"
        response = self.client.post(url, {"status": "returned"}, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("нельзя перейти", response.data["status"][0])
        response = self.client.post(url, {"status": "confirmed"}, format="json")
        self.assertEqual(response.data["status"], "confirmed")
        self.assertEqual([item["status"] for item in response.data["allowed_transitions"]],
                         ["issued", "cancelled"])

    def test_filter_by_status(self):
        Order.objects.create(user=self.order.user, full_name="Мария", phone="1", status="issued")
        response = self.client.get("/api/staff/orders/", {"status": "issued"})
        self.assertEqual([order["status"] for order in response.data], ["issued"])
