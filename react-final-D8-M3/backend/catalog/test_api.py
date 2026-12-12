from django.contrib.auth.models import Group
from rest_framework.test import APITestCase

from accounts.permissions import STAFF_GROUP
from catalog.models import Tool, ToolUnit
from catalog.testing import day, make_tool, make_user
from favorites.models import Favorite, Notification


def staff_user(username="sotrudnik"):
    user = make_user(username)
    user.groups.add(Group.objects.get_or_create(name=STAFF_GROUP)[0])
    return user


class CatalogApiTests(APITestCase):
    def setUp(self):
        self.hammer = make_tool(units=1, price="500")
        self.drill = make_tool(name="Дрель аккумуляторная", slug="drill", price="300",
                               power=Tool.PowerSource.BATTERY)

    def test_search_is_case_insensitive_for_cyrillic(self):
        response = self.client.get("/api/catalog/tools/", {"search": "пЕрФоРаТоР"})
        self.assertEqual([tool["slug"] for tool in response.data["results"]], ["hammer"])

    def test_filter_by_power_and_ordering(self):
        response = self.client.get("/api/catalog/tools/", {"ordering": "cheap"})
        self.assertEqual([tool["slug"] for tool in response.data["results"]], ["drill", "hammer"])
        response = self.client.get("/api/catalog/tools/", {"power": "battery"})
        self.assertEqual(response.data["count"], 1)

    def test_wrong_period_is_400_with_message(self):
        response = self.client.get("/api/catalog/tools/", {"start": day(4), "end": day(2)})
        self.assertEqual(response.status_code, 400)
        self.assertIn("раньше даты начала", str(response.data))

    def test_availability_counts_free_units_and_cost(self):
        response = self.client.get(f"/api/catalog/tools/{self.hammer.pk}/availability/",
                                   {"start": day(1), "end": day(3)})
        self.assertEqual(response.data["free"], 1)
        self.assertEqual(response.data["cost"], 500 * 3 + 3000)


class StaffToolApiTests(APITestCase):
    def setUp(self):
        self.tool = make_tool(units=1, condition=ToolUnit.Condition.REPAIR)
        self.fan = make_user("fan")
        Favorite.objects.create(user=self.fan, tool=self.tool)

    def test_client_gets_403_and_anonymous_401(self):
        self.assertEqual(self.client.get("/api/staff/tools/").status_code, 401)
        self.client.force_authenticate(make_user())
        response = self.client.get("/api/staff/tools/")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.data["detail"], "Раздел доступен только сотрудникам проката.")

    def test_restock_from_zero_creates_notification(self):
        """Модуль М3: экземпляр вернули из ремонта — у кого инструмент в избранном, тому уведомление."""
        self.client.force_authenticate(staff_user())
        unit = self.tool.units.get()
        response = self.client.patch(f"/api/staff/units/{unit.pk}/", {"condition": "good"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(Notification.objects.filter(user=self.fan, tool=self.tool).count(), 1)
        # второй экземпляр, когда инструмент уже в наличии, уведомлений не добавляет
        self.client.post(f"/api/staff/tools/{self.tool.pk}/units/", {"inventory_number": "ИН-2"}, format="json")
        self.assertEqual(Notification.objects.count(), 1)

    def test_staff_creates_tool_with_validation(self):
        self.client.force_authenticate(staff_user())
        response = self.client.post("/api/staff/tools/", {"name": "Пила", "slug": "пила", "price_per_day": "0"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("slug", response.data)
        self.assertIn("price_per_day", response.data)
