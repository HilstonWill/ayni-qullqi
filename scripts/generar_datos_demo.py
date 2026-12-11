"""
Genera los datos de DEMOSTRACIÓN de Qullqi Masi.

Uso:
    python scripts/generar_datos_demo.py <ruta_peru_distrital_simple.geojson>

Fuente de límites: https://github.com/juaneladio/peru-geojson (peru_distrital_simple.geojson).
Todos los niveles de alerta y clientes son FICTICIOS (semilla fija para reproducibilidad).
"""
import json
import random
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DATA = RAIZ / "backend" / "src" / "data"
PUBLIC = RAIZ / "frontend" / "public" / "geo"

ACENTOS = {
    "La Convencion": "La Convención", "San Jeronimo": "San Jerónimo", "San Sebastian": "San Sebastián",
    "Santo Tomas": "Santo Tomás", "Tupac Amaru": "Túpac Amaru", "Pisac": "Písac", "Echarate": "Echarati",
    "Machupicchu": "Machu Picchu", "Lucre": "Lucre", "Yanatile": "Yanatile",
}


def limpiar(nombre: str) -> str:
    n = nombre.replace("�", "ñ").title().replace("Ñ", "ñ")
    # .title() deja "Quiñota" bien; corregimos acentos frecuentes
    return ACENTOS.get(n, n)


def redondear(o):
    if isinstance(o, list):
        if o and isinstance(o[0], (int, float)):
            return [round(o[0], 4), round(o[1], 4)]
        return [redondear(x) for x in o]
    return o


def main(origen: str) -> None:
    random.seed(2026)
    DATA.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)

    peru = json.load(open(origen, encoding="utf-8"))
    cusco = [f for f in peru["features"] if f["properties"]["NOMBDEP"] == "CUSCO"]

    feats, distritos = [], []
    for f in cusco:
        p = f["properties"]
        d = {"ubigeo": p["IDDIST"], "distrito": limpiar(p["NOMBDIST"]), "provincia": limpiar(p["NOMBPROV"])}
        distritos.append(d)
        feats.append({"type": "Feature", "properties": d,
                      "geometry": {"type": f["geometry"]["type"], "coordinates": redondear(f["geometry"]["coordinates"])}})
    feats.sort(key=lambda x: x["properties"]["ubigeo"])
    distritos.sort(key=lambda x: x["ubigeo"])
    json.dump({"type": "FeatureCollection", "features": feats},
              open(PUBLIC / "cusco-distritos.geojson", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

    # ---- alerts.json: provincias altas con mayoría de rojos (relato CENEPRED) ----
    altas = {"Canchis", "Espinar", "Chumbivilcas", "Canas", "Quispicanchi"}
    medias = {"Acomayo", "Paruro", "Anta", "Paucartambo", "Calca", "Urubamba", "Cusco"}
    alertas = []
    for d in distritos:
        r = random.random()
        if d["provincia"] in altas:
            nov = "ambar" if r < 0.55 else "verde"
            dic = "rojo" if r < 0.7 else "ambar"
            ene = "rojo" if r < 0.92 else "ambar"
        elif d["provincia"] in medias:
            nov = "ambar" if r < 0.2 else "verde"
            dic = "ambar" if r < 0.75 else "verde"
            ene = "rojo" if r < 0.45 else ("ambar" if r < 0.92 else "verde")
        else:  # La Convención: selva alta, menor exposición a sequía
            nov = "verde"
            dic = "ambar" if r < 0.3 else "verde"
            ene = "ambar" if r < 0.6 else "verde"
        alertas.append({**d, "nivel_nov": nov, "nivel_dic": dic, "nivel_ene": ene,
                        "fuente": "DEMO basada en escenario CENEPRED"})
    json.dump(alertas, open(DATA / "alerts.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # ---- portfolio.json: 36 clientes con nombres ficticios evidentes ----
    por_ubigeo = {d["ubigeo"]: d for d in distritos}
    elegibles = [d["ubigeo"] for d in distritos if d["provincia"] in altas] * 3 + \
                [d["ubigeo"] for d in distritos if d["provincia"] in medias]
    sectores = {
        "alpaca_fibra": ("Alpacas", (2500, 6000), (0.35, 0.5)),
        "agricola": ("Chacra", (2000, 5500), (0.4, 0.55)),
        "agroindustria": ("Quesería", (5000, 12000), (0.5, 0.62)),
        "textil": ("Tejidos", (3500, 9000), (0.42, 0.58)),
        "servicios": ("Restaurante", (4000, 10000), (0.38, 0.5)),
    }
    apodos = ["Ejemplo", "Ficticia", "Demo", "Prueba", "Modelo", "Muestra"]
    claves = list(sectores)
    cartera = []
    for k in range(36):
        sector = claves[k % len(claves)]
        etiqueta, (vmin, vmax), (cmin, cmax) = sectores[sector]
        ub = random.choice(elegibles)
        d = por_ubigeo[ub]
        ventas = round(random.uniform(vmin, vmax), -2)
        cv = round(random.uniform(cmin, cmax), 2)
        fijos = round(ventas * random.uniform(0.12, 0.3), -1)
        ultimo = random.choice(range(2000, 15001, 500))
        cuota = round(ultimo / random.choice([10, 12, 18, 24]) * 1.15, -1) if random.random() < 0.85 else 0
        cartera.append({
            "id": f"C{k + 1:03d}",
            "nombre": f"{etiqueta} {apodos[k % len(apodos)]} {d['distrito']} {k + 1:02d}",
            "ubigeo": ub, "distrito": d["distrito"], "provincia": d["provincia"], "sector": sector,
            "ventasMensuales": ventas, "costosVariablesPct": cv, "costosFijosMensuales": fijos,
            "cuotaActual": cuota, "cajaDisponible": round(ventas * random.uniform(0.3, 2.2), -2),
            "ultimoCreditoMonto": ultimo,
        })
    json.dump(cartera, open(DATA / "portfolio.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(feats)} distritos, {len(alertas)} alertas, {len(cartera)} clientes")


if __name__ == "__main__":
    main(sys.argv[1])
