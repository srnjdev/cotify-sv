"""Informe de ejecución; leer resultados reales, nunca inferir aprobaciones."""
from pathlib import Path
import json,collections
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
B=Path(__file__).resolve().parents[2];ROOT=B.parents[1]
cases=json.loads((B/'suite/casos.json').read_text());env=json.loads((B/'analisis/entorno/base.json').read_text());counts=collections.Counter(c['status'] for c in cases)
for name,file in [('Inter','Inter_400Regular.ttf'),('Inter-Bold','Inter_700Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,str(ROOT/'pdf-service/assets'/file)))
pdfmetrics.registerFontFamily('Inter',normal='Inter',bold='Inter-Bold')
styles={
 'title':ParagraphStyle('title',fontName='Inter-Bold',fontSize=21,leading=27,textColor=colors.HexColor('#163356'),spaceAfter=14),
 'head':ParagraphStyle('head',fontName='Inter-Bold',fontSize=12,leading=17,textColor=colors.HexColor('#163356'),spaceBefore=12,spaceAfter=7,keepWithNext=True),
 'body':ParagraphStyle('body',fontName='Inter',fontSize=9.5,leading=14,spaceAfter=8,textColor=colors.HexColor('#24354d')),
 'cell':ParagraphStyle('cell',fontName='Inter',fontSize=8.5,leading=12,textColor=colors.HexColor('#24354d')),
 'th':ParagraphStyle('th',fontName='Inter-Bold',fontSize=8.5,leading=12,textColor=colors.white),
}
story=[]
def p(t,style='body'):story.append(Paragraph(t,styles[style]))
def table(rows,widths):
 data=[[Paragraph(escape(str(c)),styles['th' if i==0 else 'cell']) for c in row] for i,row in enumerate(rows)]
 t=Table(data,colWidths=widths,repeatRows=1,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#163356')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.HexColor('#edf3fa'),colors.white])]))
 story.extend([t,Spacer(1,10)])
p('Cotify SV<br/>Informe de ejecución','title')
p('Entregable 2 - Matriz y suite de pruebas con evidencias<br/>Testing y Calidad de Software / GT02 / Ciclo VIII/2026')
p('<b>Diego Alexander Cruz Cabrera (CC23090)</b><br/><b>Sergio Norberto Ramírez Juaréz (RJ23001)</b>')
p('Ejecuciones:27/11/2026. Revisión técnica y cierre documental:28/11/2026. Complemento de splash E02:28/11/2026. Subida a Drive y envío a cargo de Sergio.')
executed=counts['Aprobado']+counts['Fallido'];rate=executed/len(cases)
table([['Planificados','Aprobados','Fallidos','Bloqueados','No ejecutados','Avance'],[len(cases),counts['Aprobado'],counts['Fallido'],counts['Bloqueado'],counts['No ejecutado'],f'{rate:.0%}']],[84,84,75,86,91,83])
p('Los 50 casos cumplen sus criterios funcionales y tienen evidencia enlazada. La revisión detectó DEF-001, visual de baja severidad/P3, abierto en importes extremos; se asocia a TC-025/030/049 sin alterar su resultado numérico.')
p('Entorno y alcance','head')
p('APK 1.0.0, fuente 1364cfcffd84a0507a2e777fbe34f18750d24e7e. Android 15/API 35, AVD Pixel_7, modelo sdk_gphone64_arm64, 1080x2400, densidad 420. API 3001 y PDF 3002 locales. Base QA separada de la personal. Sin navegador ni teléfonos físicos.')
p('SHA-256 del APK instalado y del archivo local, coincidentes:<br/><font name="Inter" size="7">'+env['apkSha256']+'</font>')
p('Método y atribución','head')
p('Ejecución real: Codex con ADB/UIAutomator y cliente HTTP. Cálculo de referencia con Python Decimal; PDF real extraído con pypdf y renderizado. Diego y Sergio constan como autores y responsables propuestos. Codex realizó la revisión técnica de registros, trazas y capturas el28/11. No se atribuye una revisión humana a los integrantes.')
p('Ajuste expreso: TC-048 pasa a dos densidades del mismo emulador. No demuestra compatibilidad con otro modelo ni con otro Android.')
story.append(PageBreak())
p('Resultados y revisión de evidencias','title')
table([['Área','Resultado comprobado'],['Acceso y datos','Registro vacío, acceso válido e inválido, cierre y protección de rutas; contraseña 7 rechazada y 8 aceptada; campos obligatorios y teléfono opcional.'],['Cálculos y PDF','Ejemplo E1: costo $49, venta $69, labor $120, ganancia $140 y total $189 en Android. PDF real con $35/$34/$120/$189, sin costo $49 ni ganancia $140; descarga indexada en Android.'],['API y seguridad','Otro propietario recibe 404 al pedir el PDF. 200 ítems aceptados y 201 rechazados sin guardado parcial. Reenvío idéntico conserva un ID y revisión 1.'],['Usabilidad','Estados vacíos específicos en Inicio, listado, ítems, labor, documentos y búsqueda.']],[105,398])
p('Casos aprobados','head');p(escape(', '.join(c['id'] for c in cases if c['status']=='Aprobado')))
p('Evidencia adicional de usabilidad','head')
p('TC-047:video original real de apertura en frío, versión recortada y fotograma del splash, añadidos como E02 el28/11. Se conservan las cuatro pestañas E01 del27/11. No se modifican las fechas de la ejecución original.')
p('Incidencias del controlador','head')
p('Se corrigieron navegación accidental por Atrás, pérdida de caracteres por entradas ADB rápidas y borrado de contraseñas. El controlador se ajustó durante la ejecución para introducir datos exactos. Estas incidencias del entorno se distinguen de DEF-001, que sí es un hallazgo del producto, confirmado en las capturas existentes.')
p('Envío externo','head')
p('Sergio indicó que subirá el paquete local a Drive. Antes de enviar el correo debe comprobar lectura de carpeta/archivos para la docente y pegar el enlace real. No se ha compartido ni enviado material. Las instrucciones y el borrador de correo están en ENTREGA_DRIVE.md.')
p('Archivos de continuación','head')
p('CONTINUAR_AQUI.md: estado final y conservación. index.html: navegación por caso. Matriz_Cotify_SV.xlsx: estados, métricas y enlaces portables. suite/casos.json: registro estructurado. evidencias/TC-xxx/: capturas, trazas y documentos reales.')
story.append(PageBreak())
p('Hallazgo y cobertura de la rúbrica','title')
p('DEF-001 - Importes extremos en tarjetas','head')
p('Severidad:Baja. Prioridad:P3. Estado:Abierto. Detectado al revisar las evidencias el28/11. Casos asociados:TC-025, TC-030 y TC-049. APK1.0.0, Android15/API35, densidad420.')
p('Reproducción:crear un ítem de cantidad1000000 con costo0.25/venta0.50, o precio unitario10000000 con cantidad1/1000. Observar los importes en las tarjetas de ítems y el resumen inferior. Los números se parten en varias líneas o se aproximan/solapan por el ancho disponible. El cálculo y la persistencia numérica coinciden con lo esperado.')
p('Esperado:importes legibles, completos y sin solaparse. Propuesta:ancho adaptable de importes y altura flexible de tarjetas. No se afirma que el defecto esté corregido ni reejecutado. Esas comprobaciones corresponden a una versión posterior; la línea base de esta entrega sigue identificada por su SHA-256.')
p('Criterio de cierre de la ronda','head')
p('50/50 criterios funcionales ejecutados;0 casos bloqueados o sin ejecutar;50 índices de evidencia;0 defectos críticos/altos registrados y1 hallazgo visual Baja/P3 abierto, declarado. La aprobación de casos no significa ausencia de defectos ni garantiza una calificación.')
table([['Criterio E2','Peso','Evidencia entregada'],['Redacción','30%','Matriz:ID, descripción, precondiciones, pasos numerados, esperado y estado; además obtenido, fecha, ejecutor, revisión y enlaces.'],['Cobertura','25%','Trazabilidad R1-R5 y reglas de cálculo; Android, offline/sync, PDF, acceso, listado y límites.'],['Ejecución real','20%','Registros con fechas reales, versión/entorno, capturas Android y trazas HTTP; E02 de splash separado.'],['Evidencias','20%','Carpetas por ID, índice HTML, vínculos relativos y manifiesto SHA-256. Sergio debe subir y verificar permisos en Drive.'],['Defectos, si existen','5%','DEF-001 con reproducción, esperado/obtenido, severidad, prioridad, estado y capturas asociadas.']],[105,45,353])
p('Fuentes y límites','head')
p('Guía de evaluaciones pp.3-5; plan original pp.2-9; retroalimentación docente conservada. Se explicitan HALF_UP por línea, valores exactos de límites y entorno. Un solo AVD, servicios locales y pruebas asistidas; no se afirma cobertura de teléfono físico, iOS compilado, producción cloud ni HTTPS público.')
def footer(c,d):
 c.setFillColor(colors.HexColor('#64748b'));c.setFont('Inter',8);c.drawString(46,814,'COTIFY SV / ENTREGABLE 2');c.drawString(46,27,'Ejecución y revisión técnica completas - subida a Drive a cargo de Sergio');c.drawRightString(550,27,str(d.page))
out=B/'analisis/output/pdf/Informe_Ejecucion_Entregable_2.pdf';out.parent.mkdir(parents=True,exist_ok=True)
SimpleDocTemplate(str(out),pagesize=(595.28,841.89),leftMargin=46,rightMargin=46,topMargin=50,bottomMargin=46,title='Cotify SV - Ejecución del Entregable 2',author='Diego Alexander Cruz Cabrera; Sergio Norberto Ramírez Juaréz').build(story,onFirstPage=footer,onLaterPages=footer)
print(out)
