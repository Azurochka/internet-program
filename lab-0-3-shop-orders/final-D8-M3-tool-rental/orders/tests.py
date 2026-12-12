from decimal import Decimal
from io import StringIO

from django.contrib.auth.models import Group
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from cart.cart import CART_SESSION_KEY, make_key
from catalog.models import Tool
from catalog.testing import day, make_tool, make_user
from orders.availability import free_count, tools_free_on
from orders.models import Booking, Order

ORDER_DATA = {"full_name": "Мария Соколова", "phone": "+7 900 123-45-67"}


class RentalRuleTests(TestCase):
    """Бизнес-правило Д8: пересечение броней и стоимость."""

    def setUp(self):
        self.tool = make_tool(units=1, price="500", deposit="3000")
        self.user = make_user()
        self.client.force_login(self.user)

    def put_in_cart(self, start, end, quantity=1):
        session = self.client.session
        session[CART_SESSION_KEY] = {make_key(self.tool.pk, start, end): quantity}
        session.save()

    def book(self, start, end, quantity=1):
        self.put_in_cart(start, end, quantity)
        return self.client.post(reverse("orders:checkout"), ORDER_DATA, follow=True)

    def test_cost_is_days_times_price_plus_deposit(self):
        self.book(day(1), day(3))
        booking = Booking.objects.get()
        self.assertEqual(booking.days, 3)
        self.assertEqual(booking.cost, Decimal("500") * 3 + Decimal("3000"))

    def test_price_is_copied_into_booking(self):
        self.book(day(1), day(2))
        self.tool.price_per_day = Decimal("999")
        self.tool.save()
        self.assertEqual(Booking.objects.get().price_per_day, Decimal("500"))

    def test_overlapping_booking_is_rejected_and_nothing_saved(self):
        self.book(day(1), day(5))
        other = make_user("drugoi")
        self.client.force_login(other)
        response = self.book(day(4), day(8))
        self.assertContains(response, "свободно 0 шт.")
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(Booking.objects.count(), 1)

    def test_adjacent_periods_do_not_overlap(self):
        self.book(day(1), day(3))
        response = self.book(day(4), day(6))
        self.assertContains(response, "оформлена")
        self.assertEqual(Booking.objects.count(), 2)

    def test_cancelled_order_releases_unit(self):
        self.book(day(1), day(3))
        order = Order.objects.get()
        self.client.post(reverse("orders:cancel", args=[order.pk]))
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.CANCELLED)
        self.assertEqual(free_count(self.tool, day(1), day(3)), 1)

    def test_catalog_filter_hides_tool_booked_on_dates(self):
        self.book(day(2), day(4))
        tools = Tool.objects.all()
        self.assertFalse(tools_free_on(tools, day(3), day(3)).exists())
        self.assertTrue(tools_free_on(tools, day(5), day(6)).exists())

    def test_cart_does_not_take_more_than_free_units(self):
        session = self.client.session
        session.pop(CART_SESSION_KEY, None)
        session.save()
        self.client.post(reverse("cart:add", args=[self.tool.pk]),
                         {"start": day(1), "end": day(2), "quantity": 3})
        self.assertEqual(list(self.client.session[CART_SESSION_KEY].values()), [1])


class OrderAccessTests(TestCase):
    def setUp(self):
        self.tool = make_tool(units=2)
        self.owner = make_user()
        self.order = Order.objects.create(user=self.owner, full_name="Мария", phone="1")

    def test_checkout_requires_login(self):
        response = self.client.get(reverse("orders:checkout"))
        self.assertRedirects(response, f"{reverse('login')}?next={reverse('orders:checkout')}")

    def test_foreign_order_is_404(self):
        self.client.force_login(make_user("chuzhoi"))
        response = self.client.get(reverse("orders:detail", args=[self.order.pk]))
        self.assertEqual(response.status_code, 404)

    def test_confirmed_order_cannot_be_cancelled_by_client(self):
        self.order.status = Order.Status.CONFIRMED
        self.order.save()
        self.client.force_login(self.owner)
        self.client.post(reverse("orders:cancel", args=[self.order.pk]))
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.CONFIRMED)


class ManagerTests(TestCase):
    def setUp(self):
        call_command("seed_demo", stdout=StringIO())
        self.manager = make_user("manager2")
        self.manager.is_staff = True
        self.manager.save()
        self.manager.groups.add(Group.objects.get(name="Менеджеры"))
        self.client.force_login(self.manager)
        self.order = Order.objects.create(user=make_user("client2"), full_name="Мария", phone="1")

    def test_manager_sees_orders_but_not_users(self):
        self.assertEqual(self.client.get("/admin/orders/order/").status_code, 200)
        self.assertEqual(self.client.get("/admin/accounts/user/").status_code, 403)

    def test_status_changes_only_by_allowed_transition(self):
        changelist = "/admin/orders/order/"
        self.client.post(changelist, {"action": "issue", "_selected_action": [self.order.pk]})
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.NEW)
        self.client.post(changelist, {"action": "confirm", "_selected_action": [self.order.pk]})
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, Order.Status.CONFIRMED)
