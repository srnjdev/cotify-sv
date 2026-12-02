# Entregable 2 - Cotify SV

**Testing y Calidad de Software · GT02 · Ciclo VIII/2026**

Diego Alexander Cruz Cabrera(CC23090) y Sergio Norberto Ramírez Juaréz(RJ23001).

**Estado local:50 casos ejecutados y aprobados según sus criterios funcionales. Revisión técnica de evidencia completada por Codex el28/11/2026. DEF-001 visual de severidad Baja/P3 permanece abierto y declarado.**

## Consultar la entrega

1. Abrir index.html para navegar por los50 casos y sus evidencias.
2. Abrir matriz/outputs/cotify-e2/Matriz_Cotify_SV.xlsx para consultar la matriz, reglas, resultados, trazabilidad y defecto. Las métricas son fórmulas que leen los estados.
3. Consultar analisis/output/pdf/Informe_Ejecucion_Entregable_2.pdf:resumen de ejecución y revisión, metodología, hallazgo y correspondencia con la rúbrica.
4. Ver ENTREGA_DRIVE.md para subir la carpeta a Drive y completar el correo.

Los enlaces del Excel y del índice son relativos. Extraer el paquete completo y mantener la estructura. En Drive, las capturas y PDF se consultan directamente; para el índice HTML o los enlaces locales del Excel, descargar la carpeta completa.

## Resultados y fechas

50 planificados;50 aprobados;0 fallidos, bloqueados o sin ejecutar. Avance100%. Existe1 defecto visual Baja/P3 en importes extremos, asociado a TC-025/030/049; los cálculos y límites numéricos de esos casos sí cumplen el esperado. No hay defectos críticos/altos registrados. Aprobar criterios funcionales no implica ausencia de defectos.

E01 conserva las ejecuciones del27/11/2026. E02 del splash se capturó el28/11/2026. Revisión técnica:28/11/2026. No se atribuyen ejecuciones manuales ni revisión humana a los integrantes; la asistencia queda declarada.

## Alcance

APK1.0.0, Android15/API35 emulado, servicios locales y base QA separada de la cuenta personal. TC-048 compara densidades320/420 del mismo AVD. No se afirma cobertura en teléfono físico, iOS compilado, otro Android ni cloud.

## Estructura

- fuentes/:primer plan, guía y evaluación originales sin modificación.
- analisis/:análisis previo histórico, entorno, informe actual y validación de cierre. El análisis de preparación conserva sus referencias a una ejecución futura; el informe actual es la fuente del estado final.
- matriz/:libro Excel de50 casos.
- suite/casos.json y suite/defectos.json:registros estructurados.
- evidencias/TC-xxx/:capturas, trazas HTTP, documentos y resultados por caso.
- evidencias/DEF-001/:detalle del hallazgo visual.

El ZIP público excluye credenciales, tokens, bases de datos, backups y scripts locales de ejecución. Sergio realizará la subida a Drive y la comprobación de acceso docente; esos pasos externos no se afirman realizados.
