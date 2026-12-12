from django.db import IntegrityError
from django.test import TestCase
from django.urls import reverse

from catalog.models import ToolUnit
from catalog.testing import make_tool, make_user

from .models import Favorite, Notification


class FavoriteTests(TestCase):
    def setUp(self):
        self.tool = make_tool()
        self.user = make_user()
        self.client.force_login(self.user)

    def test_toggle_adds_and_removes(self):
        url = reverse("favorites:toggle", args=[self.tool.pk])
        self.client.post(url)
        self.assertTrue(Favorite.objects.filter(user=self.user, tool=self.tool).exists())
        self.client.post(url)
        self.assertFalse(Favorite.objects.exists())

    def test_pair_user_tool_is_unique(self):
        Favorite.objects.create(user=self.user, tool=self.tool)
        with self.assertRaises(IntegrityError):
            Favorite.objects.create(user=self.user, tool=self.tool)

    def test_toggle_requires_post(self):
        response = self.client.get(reverse("favorites:toggle", args=[self.tool.pk]))
        self.assertEqual(response.status_code, 405)


class BackInStockTests(TestCase):
    """Правило модуля М3: уведомление при переходе исправных экземпляров с 0 на положительное число."""

    def setUp(self):
        self.tool = make_tool(units=1, condition=ToolUnit.Condition.REPAIR)
        self.fan = make_user("fan")
        self.other = make_user("other")
        Favorite.objects.create(user=self.fan, tool=self.tool)

    def test_unit_back_from_repair_notifies_only_fans(self):
        unit = self.tool.units.get()
        unit.condition = ToolUnit.Condition.GOOD
        unit.save()
        self.assertEqual(Notification.objects.filter(user=self.fan).count(), 1)
        self.assertFalse(Notification.objects.filter(user=self.other).exists())

    def test_no_notification_when_tool_was_already_available(self):
        ToolUnit.objects.create(tool=self.tool, inventory_number="new-1")
        ToolUnit.objects.create(tool=self.tool, inventory_number="new-2")
        self.assertEqual(Notification.objects.count(), 1)

    def test_unread_counter_and_read_all(self):
        ToolUnit.objects.create(tool=self.tool, inventory_number="new-1")
        self.client.force_login(self.fan)
        response = self.client.get(reverse("catalog:tool_list"))
        self.assertEqual(response.context["unread_count"], 1)
        self.client.post(reverse("favorites:read_all"))
        self.assertFalse(Notification.objects.filter(is_read=False).exists())
