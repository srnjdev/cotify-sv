"""Genera el índice portable y audita evidencias. No ejecuta ni aprueba casos."""
from pathlib import Path
import json,html,hashlib,collections
B=Path(__file__).resolve().parents[2]
cases=json.loads((B/'suite/casos.json').read_text())
css='body{font:16px/1.5 system-ui;max-width:1100px;margin:40px auto;padding:0 24px;color:#18304f;background:#f6f8fc}a{color:#1653c8}table{border-collapse:collapse;width:100%;background:white}td,th{text-align:left;padding:12px;border-bottom:1px solid #d9e2ef}th{background:#173456;color:white}pre{white-space:pre-wrap}img{max-width:360px;width:100%;vertical-align:top;margin:8px;border:1px solid #d9e2ef}article{background:white;padding:24px;margin:20px 0;border-radius:12px}.meta{color:#52637a}'
def doc(title,body):return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html.escape(title)+'</title><style>'+css+'</style><body>'+body+'</body></html>'
counts=collections.Counter(c['status'] for c in cases);rows=[];missing=[]
for c in cases:
 folder=B/'evidencias'/c['id'];folder.mkdir(parents=True,exist_ok=True)
 files=sorted(p for p in folder.iterdir() if p.is_file() and p.name!='index.html')
 real=[p for p in files if p.suffix in ['.png','.mp4','.pdf'] or (p.suffix=='.json' and p.name!='resultado.json')]
 if c['status']!='No ejecutado' and not real:missing.append(c['id'])
 body=f'<a href="../../index.html">Volver al índice</a><h1>{c["id"]} - {html.escape(c["description"])}</h1><p><b>{c["status"]}</b></p>'
 for key,label in [('date','Fecha real (UTC-6)'),('executor','Ejecutor'),('environment','Entorno'),('data','Datos'),('preconditions','Precondiciones'),('steps','Pasos'),('expected','Esperado'),('obtained','Obtenido'),('defect','Defecto'),('reviewer','Revisión técnica'),('reviewNote','Nota de revisión')]:
  body+=f'<h3>{label}</h3><pre>{html.escape(c.get(key,""))}</pre>'
 body+='<h2>Archivos de evidencia</h2><ul>'+''.join(f'<li><a href="{p.name}">{p.name}</a></li>' for p in files)+'</ul>'
 body+=''.join(f'<a href="{p.name}"><img loading="lazy" src="{p.name}" alt="{html.escape(p.stem)}"></a>' for p in files if p.suffix=='.png')
 (folder/'index.html').write_text(doc(c['id'],body))
 rows.append(f'<tr><td><a href="evidencias/{c["id"]}/index.html">{c["id"]}</a></td><td>{html.escape(c["description"])}</td><td>{c["status"]}</td><td>{c["risk"]}</td></tr>')
body='<h1>Cotify SV - Entregable 2</h1><p>Testing y Calidad de Software · GT02 · Ciclo VIII/2026</p><p>Diego Alexander Cruz Cabrera (CC23090)<br>Sergio Norberto Ramírez Juaréz (RJ23001)</p><p>Entorno: Android 15/API35 emulado; APK1.0.0; servicios locales y base QA aislada. Ejecución asistida por Codex/ADB/HTTP. Sin cobertura en teléfonos físicos ni navegador.</p>'
body+='<article><h2>Resultados registrados</h2><p>'+html.escape(', '.join(f'{k}: {v}' for k,v in counts.items()))+'</p><p>Revisión técnica:Codex,28/11/2026. DEF-001 Baja/P3 abierto en importes extremos. Sergio realizará la subida a Drive y comprobará permisos. Fechas de ejecución conservadas.</p></article>'
body+='<p><a href="matriz/outputs/cotify-e2/Matriz_Cotify_SV.xlsx">Abrir matriz Excel</a> · <a href="analisis/output/pdf/Informe_Ejecucion_Entregable_2.pdf">Informe de ejecución</a> · <a href="analisis/output/pdf/Analisis_Entregable_2.pdf">Análisis previo</a></p>'
body+='<table><thead><tr><th>ID</th><th>Caso</th><th>Estado</th><th>Riesgo</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table>'
body+='<p><a href="ENTREGA_DRIVE.md">Instrucciones de Drive y borrador de correo</a> · <a href="evidencias/DEF-001/index.html">Defecto visual DEF-001</a></p>'
(B/'index.html').write_text(doc('Cotify SV - Entregable 2',body))
audit={'counts':dict(counts),'casesWithoutActualEvidence':missing,'technicalReview':'Codex,2026-11-28','humanReview':'No atribuida a los integrantes','teacherSharing':'A cargo de Sergio, pendiente de subida y verificación','openDefects':{'Baja':1,'Crítica':0,'Alta':0},'scope':'Android emulado + backend local; sin navegador ni teléfono físico'}
(B/'analisis/auditoria-cierre.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
assert not missing,missing
print(json.dumps(audit,ensure_ascii=False))
