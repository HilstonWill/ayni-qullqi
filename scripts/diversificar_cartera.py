# Ayni Qullqi 2.0 — amplía la cartera ficticia v1 (36 clientes) a más sectores y añade
# atributos opcionales (registros, formalización, seguro…). Semilla fija: resultado reproducible.
# Uso: python scripts/diversificar_cartera.py <portfolio_v1.json> <salida.json>
import json
import random
import sys
from collections import Counter

random.seed(2026)
origen, destino = sys.argv[1], sys.argv[2]
cartera = json.load(open(origen, encoding="utf-8"))

RENOMBRAR = {
    "C005": ("Restaurante Modelo Andahuaylillas 05", "gastronomia"),
    "C015": ("Restaurante Demo Combapata 15", "gastronomia"),
    "C025": ("Restaurante Ejemplo Alto Pichigua 25", "gastronomia"),
    "C035": ("Restaurante Modelo Ccarhuayo 35", "gastronomia"),
    "C010": ("Hospedaje Prueba Tinta 10", "turismo"),
    "C020": ("Hospedaje Ficticio Llusco 20", "turismo"),
    "C030": ("Hospedaje Muestra Písac 30", "turismo"),
    "C014": ("Artesanías Ficticia Chamaca 14", "artesania"),
    "C024": ("Artesanías Muestra Langui 24", "artesania"),
    "C012": ("Bodega Muestra San Jerónimo 12", "comercio"),
    "C032": ("Bodega Ficticia Chamaca 32", "comercio"),
    "C022": ("Ganadería Prueba Ccatca 22", "ganaderia"),
    "C036": ("Ganadería Muestra Ccorca 36", "ganaderia"),
    "C029": ("Transporte Modelo Cusipata 29", "transporte"),
}
FORMALIZACION = ["informal", "en_proceso", "formal"]
RIESGOS = ["el_nino", "sequia", "helada", "inundacion", "caida_ventas", "robo"]

salida = []
for c in cartera:
    if c["id"] in RENOMBRAR:
        c["nombre"], c["sector"] = RENOMBRAR[c["id"]]
    c["formalizacion"] = random.choice(FORMALIZACION)
    c["registraVentas"] = random.random() < 0.55
    c["registraGastos"] = random.random() < 0.45
    c["separaFinanzas"] = random.random() < 0.4
    c["tieneSeguro"] = random.random() < 0.25
    c["tienePlanContinuidad"] = random.random() < 0.2
    c["riesgoPrincipal"] = random.choices(RIESGOS, [6, 3, 2, 1, 1, 1])[0]
    c["esDemo"] = True
    salida.append(c)

with open(destino, "w", encoding="utf-8") as f:
    json.dump(salida, f, ensure_ascii=False, indent=1)
print(Counter(c["sector"] for c in salida))
