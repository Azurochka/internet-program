from rest_framework.test import APITestCase

from catalog.test_api import staff_user
from catalog.testing import make_user


class AuthApiTests(APITestCase):
    def test_signup_validates_password_and_returns_no_password(self):
        weak = {"username": "anna", "email": "anna@example.com", "password": "12345678"}
        self.assertEqual(self.client.post("/api/auth/signup/", weak, format="json").status_code, 400)
        good = {**weak, "password": "Sirenevyi-26"}
        response = self.client.post("/api/auth/signup/", good, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)

    def test_token_and_role(self):
        make_user("klient")
        tokens = self.client.post("/api/auth/token/", {"username": "klient", "password": "Test-Pass-26"},
                                  format="json").data
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        self.assertEqual(self.client.get("/api/auth/me/").data["role"], "client")
        self.client.force_authenticate(staff_user())
        self.assertEqual(self.client.get("/api/auth/me/").data["role"], "staff")
