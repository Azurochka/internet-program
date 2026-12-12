import datetime

from django import forms

from .models import Tool

MAX_RENTAL_DAYS = 30

# значение ?sort= : (поле для order_by, подпись)
SORT_OPTIONS = {
    "name": ("name", "По названию"),
    "cheap": ("price_per_day", "Сначала дешёвые"),
    "expensive": ("-price_per_day", "Сначала дорогие"),
    "new": ("-created_at", "Сначала новые"),
}


class RentalPeriodForm(forms.Form):
    """Период аренды: с какого и по какое число включительно."""

    start = forms.DateField(label="С", widget=forms.DateInput(attrs={"type": "date"}))
    end = forms.DateField(label="По", widget=forms.DateInput(attrs={"type": "date"}))

    def clean(self):
        data = super().clean()
        start, end = data.get("start"), data.get("end")
        if start and end:
            if start < datetime.date.today():
                raise forms.ValidationError("Дата начала аренды уже прошла.")
            if end < start:
                raise forms.ValidationError("Дата окончания раньше даты начала.")
            if (end - start).days + 1 > MAX_RENTAL_DAYS:
                raise forms.ValidationError(f"Аренда — не больше {MAX_RENTAL_DAYS} суток.")
        return data


class CatalogFilterForm(RentalPeriodForm):
    """Фильтр каталога: тип питания и «свободен на даты». Все поля необязательные."""

    power = forms.ChoiceField(
        label="Питание",
        required=False,
        choices=[("", "Любое питание"), *Tool.PowerSource.choices],
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["start"].required = False
        self.fields["end"].required = False
        self.fields["power"].widget.attrs["class"] = "form-select form-select-sm"
        for name in ("start", "end"):
            self.fields[name].widget.attrs["class"] = "form-control form-control-sm"

    def clean(self):
        data = super().clean()
        if bool(data.get("start")) != bool(data.get("end")):
            raise forms.ValidationError("Чтобы найти свободный инструмент, укажите обе даты.")
        return data

    def period(self):
        """(начало, конец) или None, если даты не заданы или заданы с ошибкой."""
        if self.is_valid() and self.cleaned_data.get("start"):
            return self.cleaned_data["start"], self.cleaned_data["end"]
        return None


class AddToCartForm(RentalPeriodForm):
    quantity = forms.IntegerField(label="Сколько штук", min_value=1, max_value=20, initial=1)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        for field in self.fields.values():
            field.widget.attrs["class"] = "form-control"
