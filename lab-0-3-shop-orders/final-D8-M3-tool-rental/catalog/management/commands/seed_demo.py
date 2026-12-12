import datetime
from decimal import Decimal
from pathlib import Path

from django.contrib.auth.models import Group, Permission
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import User
from catalog.models import Brand, Category, Tool, ToolUnit
from cart.cart import CartLine
from favorites.models import Favorite
from orders.forms import OrderForm
from orders.models import Order
from orders.services import change_status, place_order

# демо-заказы клиента: (инструмент, начало через N дней, сколько суток, штук, статус)
DEMO_ORDERS = [
    [("hammer-makita-hr2470", 2, 3, 1)], Order.Status.NEW,
    [("concretemixer-zubr-bm160", 1, 7, 1), ("ladder-zubr-7", 1, 7, 1)], Order.Status.CONFIRMED,
    [("washer-bosch-aqt37", 0, 2, 1)], Order.Status.ISSUED,
]

PHOTOS = Path(__file__).resolve().parent / "seed_photos"

CATEGORIES = [
    ("Дрели и перфораторы", "drills"),
    ("Шлифовка и резка", "cutting"),
    ("Сад и уборка", "garden"),
    ("Измерительные приборы", "measuring"),
    ("Стройка", "construction"),
]

BRANDS = [
    ("Bosch", "Германия"),
    ("DeWalt", "США"),
    ("Huter", "Германия"),
    ("Makita", "Япония"),
    ("Ryobi", "Япония"),
    ("Stihl", "Германия"),
    ("Зубр", "Россия"),
    ("Интерскол", "Россия"),
]

G, R, X = ToolUnit.Condition.GOOD, ToolUnit.Condition.REPAIR, ToolUnit.Condition.RETIRED
P = Tool.PowerSource

# категория, производитель, название, slug, питание, цена за сутки, залог, состояния экземпляров, описание
TOOLS = [
    ("drills", "Makita", "Перфоратор Makita HR2470", "hammer-makita-hr2470", P.MAINS, "590", "5000",
     [G, G, G], "780 Вт, 2,4 Дж, патрон SDS-plus. Сверление бетона до 24 мм, режим долбления."),
    ("drills", "Bosch", "Дрель-шуруповёрт Bosch GSR 18V-50", "drill-bosch-gsr18", P.BATTERY, "390", "3000",
     [G, G, G, G], "Два аккумулятора 2 Ач и зарядное устройство в кейсе. Крутящий момент 50 Нм."),
    ("drills", "Интерскол", "Ударная дрель Интерскол ДУ-13/780", "drill-interskol-du13", P.MAINS, "290", "2000",
     [G, G], "Ударный режим для кирпича, быстрозажимной патрон 13 мм."),
    ("drills", "DeWalt", "Отбойный молоток DeWalt D25899K", "breaker-dewalt-d25899", P.MAINS, "1490", "15000",
     [G, R], "1500 Вт, 19,4 Дж, SDS-max. Демонтаж стяжки и перегородок."),
    ("drills", "Зубр", "Миксер строительный Зубр МР-1400", "mixer-zubr-mr1400", P.MAINS, "450", "4000",
     [R], "Две скорости, венчик 140 мм. Для клея, штукатурки и наливного пола."),
    ("cutting", "Makita", "Углошлифовальная машина Makita GA9020 230 мм", "grinder-makita-ga9020", P.MAINS, "490",
     "4000", [G, G], "2200 Вт, плавный пуск. Резка металла и камня, диск 230 мм."),
    ("cutting", "Bosch", "Углошлифовальная машина Bosch GWS 750 125 мм", "grinder-bosch-gws750", P.MAINS, "320",
     "2500", [G, G, G], "750 Вт, диск 125 мм, защитный кожух без инструмента."),
    ("cutting", "Bosch", "Эксцентриковая шлифмашина Bosch GEX 125-1 AE", "sander-bosch-gex125", P.MAINS, "350",
     "3000", [G, G], "Шлифовка дерева и шпаклёвки, пылесборник в комплекте."),
    ("cutting", "Зубр", "Плиткорез электрический Зубр ЭП-180", "tilecutter-zubr-ep180", P.MAINS, "690", "6000",
     [G], "Мокрый рез плитки и керамогранита до 30 мм, наклон стола до 45°."),
    ("cutting", "DeWalt", "Торцовочная пила DeWalt DWS780", "mitersaw-dewalt-dws780", P.MAINS, "1290", "20000",
     [G], "Диск 305 мм, протяжка, подсветка линии реза. Для доски и бруса."),
    ("cutting", "Makita", "Электролобзик Makita 4329", "jigsaw-makita-4329", P.MAINS, "290", "2500",
     [X], "450 Вт, маятниковый ход, рез дерева до 65 мм."),
    ("garden", "Stihl", "Бензопила Stihl MS 180", "chainsaw-stihl-ms180", P.PETROL, "990", "10000",
     [G, G], "Шина 35 см. Цепное масло и топливная смесь — в стоимости аренды."),
    ("garden", "Huter", "Триммер бензиновый Huter GGT-1500S", "trimmer-huter-ggt1500", P.PETROL, "690", "6000",
     [G, G], "Леска и нож, ремень-разгрузка. Для травы и молодой поросли."),
    ("garden", "Ryobi", "Газонокосилка аккумуляторная Ryobi RLM36", "mower-ryobi-rlm36", P.BATTERY, "890",
     "9000", [G], "Ширина скоса 40 см, травосборник 50 л, два аккумулятора."),
    ("garden", "Bosch", "Мойка высокого давления Bosch AQT 37-13", "washer-bosch-aqt37", P.MAINS, "590", "5000",
     [G, G], "130 бар, шланг 6 м, насадка для машины и брусчатки."),
    ("garden", "Huter", "Культиватор Huter GMC-7.0", "cultivator-huter-gmc7", P.PETROL, "1490", "15000",
     [R], "7 л. с., ширина обработки 85 см. Вспашка огорода до 30 см."),
    ("measuring", "Bosch", "Лазерный уровень Bosch GLL 3-80", "laser-bosch-gll380", P.BATTERY, "490", "8000",
     [G, G], "Три плоскости 360°, штатив в комплекте. Разметка стен и потолков."),
    ("measuring", "Bosch", "Лазерный дальномер Bosch GLM 50", "rangefinder-bosch-glm50", P.BATTERY, "250",
     "4000", [G, G, G], "Измерение до 50 м, площадь и объём помещения."),
    ("measuring", "Зубр", "Детектор проводки Зубр ДП-200", "detector-zubr-dp200", P.BATTERY, "150", "1500",
     [G, G], "Находит проводку под напряжением, металл и дерево в стене."),
    ("construction", "Зубр", "Бетономешалка Зубр БМ-160", "concretemixer-zubr-bm160", P.MAINS, "990", "10000",
     [G, G], "Барабан 160 л, замес до 110 л. Перевозится одним человеком."),
    ("construction", "Huter", "Виброплита Huter VP-80", "plate-huter-vp80", P.PETROL, "1990", "25000",
     [G], "Уплотнение песка и щебня под плитку и фундамент, вес 80 кг."),
    ("construction", "Зубр", "Леса строительные, секция 2 м", "scaffold-zubr-section", P.MANUAL, "190", "1500",
     [G, G, G, G, G, G], "Рамная секция высотой 2 м с настилом. Цена за одну секцию."),
    ("construction", "Зубр", "Стремянка алюминиевая 7 ступеней", "ladder-zubr-7", P.MANUAL, "120", "1000",
     [G, G, G, G], "Рабочая высота 3,5 м, нагрузка до 150 кг."),
]

MANAGER_PERMISSIONS = [
    "view_order", "change_order", "view_booking",
    "view_tool", "add_tool", "change_tool",
    "view_toolunit", "add_toolunit", "change_toolunit",
    "view_category", "view_brand",
]

DEMO_USERS = [
    # логин, пароль, имя, фамилия, менеджер?
    ("klient", "Prokat-Klient-26", "Мария", "Соколова", False),
    ("manager", "Prokat-Manager-26", "Олег", "Кравцов", True),
]


class Command(BaseCommand):
    help = "Заполняет базу демонстрационными данными. Повторный запуск дублей не создаёт."

    @transaction.atomic
    def handle(self, *args, **options):
        categories = {
            slug: Category.objects.get_or_create(slug=slug, defaults={"name": name})[0]
            for name, slug in CATEGORIES
        }
        brands = {
            name: Brand.objects.get_or_create(name=name, defaults={"country": country})[0]
            for name, country in BRANDS
        }

        created_tools = 0
        number = 0
        for cat, brand, name, slug, power, price, deposit, units, description in TOOLS:
            tool, is_new = Tool.objects.get_or_create(
                slug=slug,
                defaults={
                    "category": categories[cat],
                    "brand": brands[brand],
                    "name": name,
                    "power_source": power,
                    "price_per_day": Decimal(price),
                    "deposit": Decimal(deposit),
                    "description": description,
                },
            )
            created_tools += is_new
            photo = PHOTOS / f"{slug}.png"
            if not tool.image and photo.exists():
                with photo.open("rb") as file:
                    tool.image.save(photo.name, File(file), save=True)
            for condition in units:
                number += 1
                ToolUnit.objects.get_or_create(
                    inventory_number=f"ИН-{number:04d}",
                    defaults={"tool": tool, "condition": condition},
                )

        managers, _ = Group.objects.get_or_create(name="Менеджеры")
        managers.permissions.set(Permission.objects.filter(codename__in=MANAGER_PERMISSIONS))

        for username, password, first_name, last_name, is_manager in DEMO_USERS:
            user, is_new = User.objects.get_or_create(
                username=username,
                defaults={"first_name": first_name, "last_name": last_name, "is_staff": is_manager},
            )
            if is_new:
                user.set_password(password)
                user.save()
            if is_manager:
                user.groups.add(managers)

        # у демо-клиента в избранном есть инструмент, которого нет в наличии:
        # если менеджер вернёт миксер из ремонта, клиенту придёт уведомление
        klient = User.objects.get(username="klient")
        Favorite.objects.get_or_create(user=klient, tool=Tool.objects.get(slug="mixer-zubr-mr1400"))

        if not klient.orders.exists():
            self.create_demo_orders(klient)

        self.stdout.write(self.style.SUCCESS(
            f"Готово: инструментов {Tool.objects.count()} (новых {created_tools}), "
            f"заказов {Order.objects.count()}, "
            f"экземпляров {ToolUnit.objects.count()}, пользователи klient и manager."
        ))

    def create_demo_orders(self, klient):
        """Брони через тот же place_order, что и на сайте: правило пересечения соблюдается."""
        today = datetime.date.today()
        for lines, status in zip(DEMO_ORDERS[::2], DEMO_ORDERS[1::2]):
            cart_lines = []
            for slug, offset, days, quantity in lines:
                start = today + datetime.timedelta(days=offset)
                end = start + datetime.timedelta(days=days - 1)
                cart_lines.append(CartLine("", Tool.objects.get(slug=slug), start, end, quantity))
            form = OrderForm({"full_name": klient.get_full_name(), "phone": "+7 913 555-20-26"})
            form.is_valid()
            order = place_order(klient, form, cart_lines)
            path = {
                Order.Status.NEW: [],
                Order.Status.CONFIRMED: [Order.Status.CONFIRMED],
                Order.Status.ISSUED: [Order.Status.CONFIRMED, Order.Status.ISSUED],
            }[status]
            for step in path:
                change_status(order, step)
