from rest_framework.test import APITestCase

from catalog.testing import make_tool, make_user
from favorites.models import Favorite, Notification


class FavoritesApiTests(APITestCase):
    def setUp(self):
        self.tool = make_tool()
        self.user = make_user()
        self.client.force_authenticate(self.user)

    def test_put_twice_keeps_one_favorite_and_delete_removes(self):
        url = f"/api/favorites/{self.tool.pk}/"
        self.assertEqual(self.client.put(url).status_code, 201)
        self.assertEqual(self.client.put(url).status_code, 200)
        self.assertEqual(Favorite.objects.count(), 1)
        self.assertTrue(self.client.get("/api/catalog/tools/").data["results"][0]["is_favorite"])
        self.client.delete(url)
        self.assertFalse(Favorite.objects.exists())

    def test_unread_count_and_read_all_only_for_own(self):
        other = make_user("other")
        Notification.objects.create(user=self.user, text="1")
        Notification.objects.create(user=self.user, text="2")
        foreign = Notification.objects.create(user=other, text="чужое")
        self.assertEqual(self.client.get("/api/notifications/unread-count/").data["unread"], 2)
        self.assertEqual(self.client.post(f"/api/notifications/{foreign.pk}/read/").status_code, 404)
        self.client.post("/api/notifications/read-all/")
        self.assertEqual(self.client.get("/api/notifications/unread-count/").data["unread"], 0)
        foreign.refresh_from_db()
        self.assertFalse(foreign.is_read)
