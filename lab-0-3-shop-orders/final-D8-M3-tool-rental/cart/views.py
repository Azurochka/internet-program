from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from catalog.forms import AddToCartForm
from catalog.models import Tool

from .cart import Cart


@require_POST
def cart_add(request, tool_id):
    tool = get_object_or_404(Tool, pk=tool_id, is_active=True)
    form = AddToCartForm(request.POST)
    if not form.is_valid():
        for error in form.non_field_errors() or ["Проверьте даты и количество."]:
            messages.error(request, error)
        return redirect(tool)

    data = form.cleaned_data
    in_cart = Cart(request).add(tool, data["start"], data["end"], data["quantity"])
    period = f"с {data['start']:%d.%m} по {data['end']:%d.%m}"
    if in_cart == 0:
        if tool.working_units().exists():
            messages.error(request, f"«{tool.name}» {period} уже забронирован, свободных экземпляров нет.")
        else:
            messages.error(request, f"«{tool.name}» сейчас нет в наличии. Добавьте его в избранное — сообщим, когда появится.")
        return redirect(tool)
    if in_cart < data["quantity"]:
        messages.warning(request, f"На даты {period} свободно только {in_cart} шт. — столько и в корзине.")
    else:
        messages.success(request, f"«{tool.name}» {period}: в корзине {in_cart} шт.")
    return redirect("cart:detail")


@require_POST
def cart_remove(request):
    Cart(request).remove(request.POST.get("key", ""))
    messages.info(request, "Строка удалена из корзины.")
    return redirect("cart:detail")


def cart_detail(request):
    lines = Cart(request).lines()
    context = {
        "lines": lines,
        "total": sum(line.cost for line in lines),
        "has_expired": any(line.is_expired for line in lines),
    }
    return render(request, "cart/detail.html", context)
