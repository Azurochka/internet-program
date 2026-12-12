from decimal import Decimal

from rest_framework.test import APITestCase

from .models import Category, Product


class CatalogApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        monitors = Category.objects.create(name="Мониторы", slug="monitors")
        input_devices = Category.objects.create(name="Клавиатуры и мыши", slug="input")
        for number in range(1, 10):
            Product.objects.create(
                category=monitors,
                name=f"Монитор {number}",
                slug=f"monitor-{number}",
                price=Decimal(1000 * number),
                stock=number % 2,
            )
        Product.objects.create(
            category=input_devices,
            name="Мышь беспроводная",
            slug="mouse",
            description="Тихие кнопки",
            price=Decimal("990"),
            stock=3,
        )

    def test_products_are_paginated_by_8(self):
        response = self.client.get("/api/catalog/products/")
        self.assertEqual(response.data["count"], 10)
        self.assertEqual(len(response.data["results"]), 8)
        second = self.client.get("/api/catalog/products/?page=2")
        self.assertEqual(len(second.data["results"]), 2)

    def test_search_ignores_case_in_name_and_description(self):
        by_name = self.client.get("/api/catalog/products/?search=МЫШЬ")
        self.assertEqual([p["title"] for p in by_name.data["results"]], ["Мышь беспроводная"])
        by_description = self.client.get("/api/catalog/products/?search=тихие")
        self.assertEqual(by_description.data["count"], 1)

    def test_category_stock_and_ordering(self):
        response = self.client.get(
            "/api/catalog/products/?category=monitors&in_stock=1&ordering=-price"
        )
        prices = [p["price"] for p in response.data["results"]]
        self.assertEqual(response.data["count"], 5)
        self.assertEqual(prices, sorted(prices, reverse=True))
