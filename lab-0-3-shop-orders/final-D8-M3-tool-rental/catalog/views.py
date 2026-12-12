import datetime

from django.core.paginator import Paginator
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, render

from orders.availability import busy_periods, free_count, rental_cost, rental_days, tools_free_on

from .forms import SORT_OPTIONS, AddToCartForm, CatalogFilterForm
from .models import Category, Tool, ToolUnit

TOOLS_PER_PAGE = 8


def favorite_ids(user):
    if not user.is_authenticated:
        return set()
    return set(user.favorites.values_list("tool_id", flat=True))


def tool_list(request, category_slug=None):
    category = None
    tools = Tool.objects.filter(is_active=True).select_related("category", "brand").annotate(
        working_count=Count("units", filter=Q(units__condition=ToolUnit.Condition.GOOD))
    )
    if category_slug:
        category = get_object_or_404(Category, slug=category_slug)
        tools = tools.filter(category=category)

    query = request.GET.get("q", "").strip()
    if query:
        tools = tools.filter(search_index__contains=query.lower())

    filter_form = CatalogFilterForm(request.GET or None)
    period = filter_form.period()
    if filter_form.is_bound and filter_form.is_valid():
        if filter_form.cleaned_data["power"]:
            tools = tools.filter(power_source=filter_form.cleaned_data["power"])
    if period:
        tools = tools_free_on(tools, *period)

    sort = request.GET.get("sort", "name")
    if sort not in SORT_OPTIONS:
        sort = "name"
    tools = tools.order_by(SORT_OPTIONS[sort][0])

    page = Paginator(tools, TOOLS_PER_PAGE).get_page(request.GET.get("page"))
    context = {
        "category": category,
        "page": page,
        "query": query,
        "sort": sort,
        "sort_options": SORT_OPTIONS,
        "filter_form": filter_form,
        "period": period,
        "favorite_ids": favorite_ids(request.user),
    }
    return render(request, "catalog/tool_list.html", context)


def tool_detail(request, slug):
    tool = get_object_or_404(
        Tool.objects.select_related("category", "brand"), slug=slug, is_active=True
    )
    # даты из фильтра каталога переносятся в форму брони; иначе — завтра и ещё двое суток
    tomorrow = datetime.date.today() + datetime.timedelta(days=1)
    initial = {"start": tomorrow, "end": tomorrow + datetime.timedelta(days=2), "quantity": 1}
    form = AddToCartForm(initial=initial)
    check = None
    if request.GET.get("start") and request.GET.get("end"):
        form = AddToCartForm({**request.GET.dict(), "quantity": request.GET.get("quantity", 1)})
        if form.is_valid():
            start, end = form.cleaned_data["start"], form.cleaned_data["end"]
            check = {
                "free": free_count(tool, start, end),
                "days": rental_days(start, end),
                "cost": rental_cost(tool, start, end),
            }
    context = {
        "tool": tool,
        "working": tool.working_units().count(),
        "form": form,
        "check": check,
        "busy": busy_periods(tool),
        "favorite_ids": favorite_ids(request.user),
    }
    return render(request, "catalog/tool_detail.html", context)
