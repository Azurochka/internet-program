from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.http import url_has_allowed_host_and_scheme
from django.views.decorators.http import require_POST

from catalog.models import Tool, ToolUnit

from .services import toggle_favorite


def back(request, fallback):
    """Возврат на страницу, откуда нажали кнопку (только на свой сайт)."""
    url = request.POST.get("next", "")
    if url_has_allowed_host_and_scheme(url, allowed_hosts={request.get_host()}):
        return redirect(url)
    return redirect(fallback)


@login_required
@require_POST
def favorite_toggle(request, tool_id):
    tool = get_object_or_404(Tool, pk=tool_id, is_active=True)
    if toggle_favorite(request.user, tool):
        messages.success(request, f"«{tool.name}» в избранном.")
    else:
        messages.info(request, f"«{tool.name}» убран из избранного.")
    return back(request, tool)


@login_required
def favorite_list(request):
    tools = (
        Tool.objects.filter(favorites__user=request.user, is_active=True)
        .select_related("brand", "category")
        .annotate(working_count=Count("units", filter=Q(units__condition=ToolUnit.Condition.GOOD)))
        .order_by("-favorites__created_at")
    )
    favorite_ids = {tool.pk for tool in tools}
    return render(request, "favorites/favorite_list.html", {"tools": tools, "favorite_ids": favorite_ids})


@login_required
def notification_list(request):
    notifications = request.user.notifications.all()[:50]
    return render(request, "favorites/notification_list.html", {"notifications": notifications})


@login_required
@require_POST
def notification_read(request, pk):
    notification = get_object_or_404(request.user.notifications, pk=pk)
    notification.is_read = True
    notification.save(update_fields=["is_read"])
    if notification.link:
        return redirect(notification.link)
    return redirect("favorites:notifications")


@login_required
@require_POST
def notification_read_all(request):
    count = request.user.notifications.filter(is_read=False).update(is_read=True)
    messages.info(request, f"Отмечено прочитанными: {count}.")
    return redirect("favorites:notifications")
