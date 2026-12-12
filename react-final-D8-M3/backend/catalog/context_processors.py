from .models import Category


def categories(request):
    """Категории для меню на каждой странице."""
    return {"nav_categories": Category.objects.all()}
