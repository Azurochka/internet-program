from rest_framework.permissions import BasePermission

STAFF_GROUP = "Менеджеры"


def is_rental_staff(user):
    """Сотрудник проката: группа «Менеджеры» или администратор."""
    return user.is_authenticated and (
        user.is_superuser or user.groups.filter(name=STAFF_GROUP).exists()
    )


class IsRentalStaff(BasePermission):
    """Рабочее место сотрудника. Клиенту — 403."""

    message = "Раздел доступен только сотрудникам проката."

    def has_permission(self, request, view):
        return is_rental_staff(request.user)
