
import os
import sys
import django

# Add the project directory to the sys.path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
django.setup()

from api.models import Tarifa, GrupoElectrogeno

# ... existing tariffs population ...
initial_tariffs = [
    {"lugar": "Lima Metropolitana", "precio_base": 150.00},
    {"lugar": "Callao", "precio_base": 180.00},
    {"lugar": "Cono Norte", "precio_base": 200.00},
    {"lugar": "Cono Sur", "precio_base": 200.00},
    {"lugar": "Cono Este", "precio_base": 220.00},
    {"lugar": "Playas del Sur", "precio_base": 350.00},
]

for item in initial_tariffs:
    t, created = Tarifa.objects.get_or_create(lugar=item["lugar"], defaults={"precio_base": item["precio_base"]})
    if created:
        print(f"Created tariff: {t}")

# Initial Groups
initial_groups = [
    {"serie": "X937411", "cliente": "MINERA ANTAMINA", "modelo": "MP-500"},
    {"serie": "X937412", "cliente": "CEMENTOS LIMA", "modelo": "MP-250"},
    {"serie": "A100200", "cliente": "HOSPITAL REBAGLIATI", "modelo": "MP-1000"},
    {"serie": "B300400", "cliente": "MALL DEL SUR", "modelo": "MP-750"},
]

for item in initial_groups:
    g, created = GrupoElectrogeno.objects.get_or_create(
        serie=item["serie"], 
        defaults={"cliente": item["cliente"], "modelo": item["modelo"]}
    )
    if created:
        print(f"Created group: {g}")
    else:
        print(f"Group already exists: {g}")

print("Data population complete.")
