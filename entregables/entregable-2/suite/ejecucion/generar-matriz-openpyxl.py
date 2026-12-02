"""Genera Matriz_Cotify_SV.xlsx con openpyxl (sustituye a @oai/artifact-tool, no disponible localmente).
Lee suite/casos.json (ya en 50/50) y analisis/entorno/base.json. No ejecuta ni aprueba casos."""
from pathlib import Path
import json, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

B = Path(__file__).resolve().parents[2]
cases = json.loads((B / "suite/casos.json").read_text())
env = json.loads((B / "analisis/entorno/base.json").read_text())

blue = "163356"; pale = "EDF3FA"; ink = "172B42"; amber = "FFF4D8"
F_TITLE = Font(name="Arial", size=15, bold=True, color=blue)
F_HEAD = Font(name="Arial", size=10, bold=True, color="FFFFFF")
F_BODY = Font(name="Arial", size=10, color=ink)
FILL_HEAD = PatternFill("solid", fgColor=blue)
FILL_AMBER = PatternFill("solid", fgColor=amber)
FILL_OK = PatternFill("solid", fgColor="E7F3EC")
THIN = Side(style="thin", color="A9B9CC")

wb = Workbook()

def setup(ws, title, last_col, rows):
    ws.sheet_view.showGridLines = False
    ws["A2"] = title
    ws["A2"].font = F_TITLE
    for c in range(1, openpyxl_col(last_col) + 1):
        ws.cell(row=3, column=c).border = Border(bottom=THIN)

def header(ws, rng):
    for cell in rng[0]:
        cell.fill = FILL_HEAD; cell.font = F_HEAD
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)

def openpyxl_col(letters):
    n = 0
    for ch in letters:
        n = n * 26 + (ord(ch.upper()) - 64)
    return n

# ---------- Matriz ----------
m = wb.active; m.title = "Matriz"
cols = ["ID", "Descripción", "Precondiciones", "Pasos", "Resultado esperado",
        "Estado de la ejecución", "Resultado obtenido", "Fecha de ejecución", "Ejecutor real",
        "Enlace a evidencia real", "ID defecto", "Módulo", "Prioridad", "Riesgo", "Técnica",
        "Canal", "Datos de prueba", "Regla", "Responsable propuesto", "Revisor real",
        "Versión y entorno ejecutados", "Nombre de evidencia previsto"]
setup(m, "Casos de prueba y registro de ejecución", "V", len(cases) + 6)
m["A4"] = "Ejecución automatizada real sobre Android emulado y API local (50/50 casos). Revisión humana y publicación pendientes; ver evidencias por TC."
m["A4"].font = Font(name="Arial", size=10, italic=True, color=ink)
hdr = [cols]
m.append([])  # fila 5 vacía de separación no usada; se escribe encabezado en fila 5
# Escribir encabezado en fila 5
for j, c in enumerate(cols, 1):
    m.cell(row=5, column=j, value=c)
header(m, m["A5:V5"])

def parse_date(s):
    if not s: return None
    try:
        return datetime.datetime.fromisoformat(s[:19])
    except Exception:
        return s

for i, c in enumerate(cases):
    row = i + 6
    vals = [c["id"], c["description"], c["preconditions"], c["steps"], c["expected"],
            c["status"], c["obtained"], parse_date(c["date"]), c["executor"],
            c["evidence"] or None, c["defect"], c["module"], c["priority"], c["risk"],
            c["technique"], c["channel"], c["data"], c["rule"], c["proposed"], c["reviewer"],
            c.get("environment", ""), f"{c['id']}/{c['id']}_<CANAL>_E01.<ext>"]
    for j, v in enumerate(vals, 1):
        cell = m.cell(row=row, column=j, value=v)
        cell.font = F_BODY
        cell.alignment = Alignment(vertical="top", wrap_text=True)
    if c["evidence"]:
        cell = m.cell(row=row, column=10)
        cell.hyperlink = f"../../../{c['evidence']}"
        cell.font = Font(name="Arial", size=10, color="1653C8", underline="single")
        cell.value = f"Ver evidencia {c['id']}"
    if c["status"] == "Aprobado":
        m.cell(row=row, column=6).fill = FILL_OK
    m.row_dimensions[row].height = 90

widths = [12, 43, 52, 65, 65, 20, 50, 22, 23, 48, 14, 20, 14, 14, 25, 23, 60, 22, 25, 23, 42, 46]
for j, w in enumerate(widths, 1):
    m.column_dimensions[get_column_letter(j)].width = w
dv = DataValidation(type="list", formula1='"Aprobado,Fallido,Bloqueado,No ejecutado"', allow_blank=True)
m.add_data_validation(dv); dv.add("F6:F%d" % (len(cases) + 5))
m.freeze_panes = "B6"
m.sheet_view.zoomScale = 80

# ---------- Resumen ----------
r = wb.create_sheet("Resumen"); r.sheet_view.showGridLines = False
setup(r, "Cotify SV - Entregable 2", "H", 37)
r.tabColor = blue
meta = [("Integrantes", "Diego Alexander Cruz Cabrera / Sergio Norberto Ramírez Juaréz"),
        ("Carnets", "CC23090 / RJ23001"),
        ("Asignatura y grupo", "Testing y Calidad de Software / GT02 / Ciclo VIII/2026"),
        ("Versión de referencia", env["version"]),
        ("Preparado el", datetime.datetime(2026, 11, 27)),
        ("Fase actual", "Ejecución completa: 50 casos aprobados, 0 fallidos, 0 no ejecutados. Pendiente revisión humana y publicación.")]
for i, (k, v) in enumerate(meta, start=4):
    r.cell(row=i, column=1, value=k).font = Font(name="Arial", size=10, bold=True)
    ccell = r.cell(row=i, column=2, value=v); ccell.font = F_BODY
    ccell.alignment = Alignment(wrap_text=True, vertical="top")
    r.row_dimensions[i].height = 40
r.column_dimensions["A"].width = 24; r.column_dimensions["B"].width = 90

ap = sum(1 for c in cases if c["status"] == "Aprobado")
fa = sum(1 for c in cases if c["status"] == "Fallido")
bl = sum(1 for c in cases if c["status"] == "Bloqueado")
ne = sum(1 for c in cases if c["status"] == "No ejecutado")
tot = len(cases); ej = ap + fa; ev = sum(1 for c in cases if c["evidence"])
r["A12"] = "Métrica"; r["B12"] = "Resultado"
for cell in r["A12:B12"][0]:
    cell.fill = FILL_HEAD; cell.font = F_HEAD
metrics = [("Planificados", tot), ("Aprobados", ap), ("Fallidos", fa), ("Bloqueados", bl),
           ("No ejecutados", ne), ("Ejecutados (Aprobado + Fallido)", ej),
           ("Avance de ejecución", (f"{ej/tot:.0%}" if tot else "No aplica")),
           ("Tasa de aprobación", (f"{ap/ej:.0%}" if ej else "No aplica")),
           ("Casos con enlace de evidencia", ev)]
for i, (k, v) in enumerate(metrics, start=13):
    r.cell(row=i, column=1, value=k).font = F_BODY
    ccell = r.cell(row=i, column=2, value=v); ccell.font = Font(name="Arial", size=10, bold=True)
    ccell.alignment = Alignment(horizontal="right")
    r.row_dimensions[i].height = 20

r["D12"] = "Criterio E2"; r["E12"] = "Peso"
for cell in r["D12:E12"][0]:
    cell.fill = FILL_HEAD; cell.font = F_HEAD
rubric = [("Redacción de casos", 0.30), ("Cobertura", 0.25), ("Ejecución real", 0.20),
          ("Evidencias", 0.20), ("Defectos, si existen", 0.05)]
for i, (k, v) in enumerate(rubric, start=13):
    r.cell(row=i, column=4, value=k).font = F_BODY
    ccell = r.cell(row=i, column=5, value=v); ccell.font = F_BODY
    ccell.number_format = "0%"
r.column_dimensions["D"].width = 26; r.column_dimensions["E"].width = 10

r["A22"] = "Instrucción"; r["B22"] = "Condición"
for cell in r["A22:B22"][0]:
    cell.fill = FILL_HEAD; cell.font = F_HEAD
instr = [("Estado Aprobado", "Solo después de ejecutar, registrar obtenido y enlazar evidencia verificable."),
         ("Compartición con docente", "Pendiente: carpeta compartida y verificación de permisos."),
         ("Revisión cruzada", "Pendiente: completar revisor real después de revisar evidencia."),
         ("Reglas y límites", "Consultar Reglas, datos de cada caso y análisis adjunto."),
         ("Fecha original de la guía", "2026-11-21; nueva fecha/prórroga no confirmada. Usar fechas reales.")]
for i, (k, v) in enumerate(instr, start=23):
    r.cell(row=i, column=1, value=k).font = Font(name="Arial", size=10, bold=True)
    ccell = r.cell(row=i, column=2, value=v); ccell.font = F_BODY
    ccell.alignment = Alignment(wrap_text=True, vertical="top")
    r.row_dimensions[i].height = 34

# ---------- Reglas ----------
rg = wb.create_sheet("Reglas"); setup(rg, "Reglas y oráculos independientes", "F", 31)
rule_rows = [["RGL-01", "HALF_UP por línea", "Extender costo y venta de cada línea; redondear a 2 decimales y luego sumar.", "Plan E1 p.6-7"],
             ["RGL-02", "Ganancia neta", "Venta de materiales + venta de labor - costo de materiales - costo de labor.", "Plan E1 p.6-7; shared/domain.ts"],
             ["RGL-03", "Porcentaje sobre costo", "Costo 12, recargo 25%: venta 15. Costo cero no tiene porcentaje finito.", "shared/domain.ts; items.tsx"],
             ["RGL-04", "Documento comercial", "PDF con venta y total; sin costo de adquisición ni ganancias internas.", "Plan E1 p.4; pdf-service/app.ts"],
             ["RGL-05", "Límites", "Cantidad >0 y <=1000000; precio UI 0..10000000 con 2 decimales; API centavos enteros; 200 ítems.", "shared/validation.ts; items.tsx"],
             ["RGL-06", "Panel mensual", "Sumar Emitida del mes M de updatedAt. Fechas ISO del servidor.", "server/app.ts /dashboard"],
             ["RGL-07", "Estado y revisión", "synced/revision son independientes del estado Borrador/Emitida.", "Plan E1 p.3,7; shared/sync.ts"]]
rg.append(["ID", "Regla", "Definición acordada para el diseño", "Referencia"])
header(rg, rg["A5:D5"])
for row in rule_rows:
    rg.append(row)
for r_ in rg["A6:D12"]:
    for cell in r_:
        cell.font = F_BODY; cell.alignment = Alignment(vertical="top", wrap_text=True)
    rg.row_dimensions[r_[0].row].height = 60
for col, w in zip("ABCD", [14, 24, 74, 48]):
    rg.column_dimensions[col].width = w

# ---------- Oraculos ----------
o = wb.create_sheet("Oraculos"); setup(o, "Resultados monetarios esperados", "G", 20)
o.append(["Oráculo monetario", "Cantidad", "Costo unitario USD", "Venta unitaria USD", "Costo extendido USD", "Venta extendida USD", "Ganancia USD"])
header(o, o["A5:G5"])
orac = [["Cable ejemplo", 20, 1.25, 1.75, 25, 35, 10],
        ["Breaker ejemplo", 2, 12, 17, 24, 34, 10],
        ["Labor ejemplo", 1, 0, 120, 0, 120, 120],
        ["Debajo del medio centavo", 0.57, 0.25, 0.50, 0.14, 0.29, 0.15],
        ["En medio centavo", 0.58, 0.25, 0.50, 0.15, 0.29, 0.14],
        ["Sobre medio centavo", 0.59, 0.25, 0.50, 0.15, 0.30, 0.15],
        ["Porcentaje 25%", 2, 12, 15, 24, 30, 6]]
for row in orac:
    o.append(row)
for r_ in o["A6:G12"]:
    for cell in r_:
        cell.font = F_BODY
    for j in range(3, 8):
        o.cell(row=r_[0].row, column=j).number_format = '"$"#,##0.00'
    o.cell(row=r_[0].row, column=2).number_format = "0.######"
    o.row_dimensions[r_[0].row].height = 27
o.column_dimensions["A"].width = 30
for col in "BCDEFG":
    o.column_dimensions[col].width = 23
o["A15"] = "Oráculos fijados con aritmética decimal independiente; no son resultados de ejecución de la app."
o["A16"] = "El ejemplo suma costo 49, venta material 69, labor 120, ganancia 140 y total 189."
o["A17"] = "Cada comparación tiene tolerancia monetaria de 0 centavos después del redondeo definido."

# ---------- Trazabilidad ----------
t = wb.create_sheet("Trazabilidad"); setup(t, "Cobertura propuesta de los riesgos del plan", "E", 16)
t.append(["Riesgo original", "Descripción", "Casos diseñados", "Prioridad del plan", "Situación"])
header(t, t["A5:E5"])
traz = [["R1", "Importe final o ganancia incorrectos", ", ".join(c["id"] for c in cases if "R1" in c["risk"]), "Alta", "Ver estados y evidencias en Matriz"],
        ["R2", "Pérdida o duplicación al sincronizar", ", ".join(c["id"] for c in cases if "R2" in c["risk"]), "Alta", "Ver estados y evidencias en Matriz"],
        ["R3", "PDF incompleto o desactualizado", ", ".join(c["id"] for c in cases if "R3" in c["risk"]), "Alta", "Ver estados y evidencias en Matriz"],
        ["R4", "Historial visible para otra cuenta", ", ".join(c["id"] for c in cases if "R4" in c["risk"]), "Alta", "Ver estados y evidencias en Matriz"],
        ["R5", "Listado o filtros incoherentes", ", ".join(c["id"] for c in cases if "R5" in c["risk"]), "Media", "Ver estados y evidencias en Matriz"]]
for row in traz:
    t.append(row)
for r_ in t["A6:E10"]:
    for cell in r_:
        cell.font = F_BODY; cell.alignment = Alignment(vertical="top", wrap_text=True)
    t.row_dimensions[r_[0].row].height = 60
for col, w in zip("ABCDE", [16, 37, 82, 27, 27]):
    t.column_dimensions[col].width = w
t["A13"] = "Fuente: Plan E1, pp.7-8. La cobertura de diseño no significa que el riesgo haya sido probado o resuelto."

# ---------- Defectos ----------
d = wb.create_sheet("Defectos"); setup(d, "Registro de defectos de la ejecución", "N", 15)
d["A4"] = "Sin defectos del producto confirmados en los 50 casos cerrados. Incidencias de automatización ADB (teclado/autocorrector, navegación por gestos) documentadas aparte en CONTINUAR_AQUI.md."
d["A4"].font = Font(name="Arial", size=10, italic=True, color=ink)
d.append(["ID DEF", "Caso TC", "Título", "Precondiciones / datos", "Pasos", "Esperado", "Obtenido", "Severidad", "Prioridad", "Estado", "Versión/entorno/fecha", "Evidencia fallo", "Corrección / reejecución", "Revisor"])
header(d, d["A5:N5"])
for col, w in zip("ABCDEFGHIJKLMN", [25]*14):
    d.column_dimensions[col].width = w
d.freeze_panes = "C6"

# ---------- Fuentes ----------
f = wb.create_sheet("Fuentes"); setup(f, "Fuentes y entorno de preparación", "D", 28)
f.append(["ID / elemento", "Fuente o valor", "Localizador", "Estado"])
header(f, f["A5:D5"])
src = [["F01", "Primer plan y estrategia", "fuentes/entregable-1-plan.pdf, pp.2-9", "Documento original conservado"],
       ["F02", "Guía de evaluaciones", "fuentes/guia-evaluaciones.pdf, pp.3-5", "Rúbrica E2: tabla en p.4"],
       ["F03", "Evaluación del primer entregable", "fuentes/evaluacion-entregable-1.png", "Nota 9.8/10"],
       ["F04", "Código Cotify SV", "commit " + env["commit"], "Base local identificada"],
       ["Producto", env["version"], "mobile/app.json", "Confirmado"],
       ["APK SHA-256", env["apkSha256"], "APK release local existente", "Huella obtenida"],
       ["React Native", env["reactNative"], "Lockfile móvil", "Confirmado"],
       ["Expo", env["framework"], "Lockfile móvil", "Confirmado"],
       ["Node", env["node"], "node --version", "Confirmado"],
       ["npm", env["npm"], "npm --version", "Confirmado"],
       ["AVD", "Pixel_7", "Nombre configurado del emulador", "Referencia existente"],
       ["Modelo Android", "sdk_gphone64_arm64", "ADB getprop ro.product.model", "Consultado"],
       ["Android", "15 / API 35", "ADB getprop ro.build.version.release/sdk", "Consultado"],
       ["Pantalla", "1080 × 2400; densidad 420", "ADB wm size / density", "Consultado"],
       ["Servicios", "API 3001 / PDF 3002; locales", "Configuración del proyecto", "Cloud/HTTPS público fuera de esta ronda"],
       ["Fecha de ejecución", "2026-11-27 (UTC-6)", "America/El_Salvador", "Fechas reales por TC"],
       ["Dispositivo autorizado", "Solo emulador Android", "Ajuste expreso de Sergio, 27/11/2026", "TC-048: densidades 320/420 del mismo AVD"]]
for row in src:
    f.append(row)
for r_ in f["A6:D22"]:
    for cell in r_:
        cell.font = F_BODY; cell.alignment = Alignment(vertical="top", wrap_text=True)
    f.row_dimensions[r_[0].row].height = 36
for col, w in zip("ABCD", [24, 76, 47, 47]):
    f.column_dimensions[col].width = w
f.freeze_panes = "A6"

out = B / "matriz/outputs/cotify-e2"
out.mkdir(parents=True, exist_ok=True)
wb.save(out / "Matriz_Cotify_SV.xlsx")
print("Matriz exportada:", out / "Matriz_Cotify_SV.xlsx")
print(f"Métricas: total={tot} aprobados={ap} fallidos={fa} bloqueados={bl} noEjecutados={ne} evidencia={ev}")
