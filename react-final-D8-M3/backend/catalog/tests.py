from django.test import TestCase
from django.urls import reverse

from catalog.models import Tool

from .testing import day, make_tool


class CatalogTests(TestCase):
    def setUp(self):
        self.hammer = make_tool()
        self.drill = make_tool(name="Дрель-шуруповёрт Bosch", slug="drill", price="300",
                               power=Tool.PowerSource.BATTERY)

    def test_search_ignores_case_for_cyrillic(self):
        response = self.client.get(reverse("catalog:tool_list"), {"q": "ПЕРФОРАТОР"})
        self.assertContains(response, "Перфоратор Makita")
        self.assertNotContains(response, "Дрель-шуруповёрт")

    def test_filter_by_power_source(self):
        response = self.client.get(reverse("catalog:tool_list"), {"power": "battery"})
        self.assertEqual([tool.slug for tool in response.context["page"]], ["drill"])

    def test_sort_by_price(self):
        response = self.client.get(reverse("catalog:tool_list"), {"sort": "cheap"})
        self.assertEqual([tool.slug for tool in response.context["page"]], ["drill", "hammer"])

    def test_past_dates_in_filter_give_message_not_error(self):
        response = self.client.get(reverse("catalog:tool_list"), {"start": day(-5), "end": day(-3)})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Дата начала аренды уже прошла")


class ToolPageTests(TestCase):
    def test_busy_periods_and_price_check_on_tool_page(self):
        from orders.models import Booking, Order
        from .testing import make_user

        tool = make_tool(units=2, price="400", deposit="2000")
        order = Order.objects.create(user=make_user(), full_name="Мария", phone="1")
        Booking.objects.create(order=order, unit=tool.units.first(), start_date=day(2), end_date=day(4),
                               price_per_day=400, deposit=2000)
        response = self.client.get(tool.get_absolute_url(), {"start": day(3), "end": day(5)})
        self.assertContains(response, f"{day(2):%d.%m} — {day(4):%d.%m}")
        self.assertEqual(response.context["check"]["free"], 1)
        self.assertEqual(response.context["check"]["cost"], 400 * 3 + 2000)


class SeedDemoTests(TestCase):
    def test_seed_demo_is_idempotent(self):
        from io import StringIO

        from django.core.management import call_command

        from orders.models import Order

        call_command("seed_demo", stdout=StringIO())
        call_command("seed_demo", stdout=StringIO())
        self.assertEqual(Tool.objects.count(), 23)
        self.assertEqual(Order.objects.count(), 3)
