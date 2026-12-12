from .cart import Cart


def cart(request):
    """Сколько экземпляров в корзине — для значка в шапке."""
    return {"cart_count": len(Cart(request))}
