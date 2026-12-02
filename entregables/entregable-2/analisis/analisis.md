# Preparación del Entregable 2 de Cotify SV

**Testing y Calidad de Software · GT02 · Ciclo VIII/2026**  
**Diego Alexander Cruz Cabrera (CC23090)** y **Sergio Norberto Ramírez Juaréz (RJ23001)**  
Fecha de preparación: 27 de noviembre de 2026. Estado: diseño de la matriz; ejecución formal pendiente.

## 1. Qué se recibió y qué se conserva

El primer entregable es un plan de nueve páginas, fechado el 14 de noviembre de 2026. Define el problema, MVP, cinco flujos, técnicas, herramientas, dos cuentas QA, cinco riesgos, criterios de salida, defectos y métricas. Su estructura sirve como base y no necesita reemplazarse. El original se conserva sin editar en `fuentes/entregable-1-plan.pdf`.

La evaluación de ese documento fue 9.8/10: descripción 2/2, alcance 2/2, estrategia 2.9/3, riesgos 1.5/1.5 y claridad 1.4/1.5. La docente pidió concretar redondeo, resultados esperados en los límites y entorno/versión. No indicó que faltaran módulos completos del plan. No debe interpretarse la diferencia de 0.2 como una fórmula que garantice la nota siguiente.

## 2. Cambios concretos frente a la retroalimentación

| Observación | Situación del plan anterior | Ajuste para el segundo entregable | Comprobación verificable |
| --- | --- | --- | --- |
| Redondeo | La fórmula y el redondeo se confirmarían antes de ejecutar | Regla escrita de dos decimales, HALF_UP por línea de costo y venta; sumar líneas ya redondeadas | Casos por debajo, en y por encima del medio centavo; distinguir suma por línea de redondeo al final |
| Valores límite | Menciona cero, negativos y decimales, pero no precisa cada resultado | Entradas exactas y respuesta esperada por caso y canal UI/API | Cantidad 0 rechazada, 0.58 aceptada, 1 000 000 aceptada y 1 000 000.000001 rechazada, precios y longitudes con fronteras explícitas |
| Entorno/versión | Framework, almacenamiento y compilación estaban por confirmar | Producto 1.0.0, commit completo y huella SHA-256 del APK, Android 15/API 35, modelo y resolución reales, servicios locales | Identificación repetida en la ejecución y evidencia del APK probado |
| Claridad y orden | Algunas reglas y fechas quedaban para después; portada dice Ciclo VII | Trazabilidad requisito → riesgo → caso → ejecución → evidencia → defecto; usar Ciclo VIII/2026 según la guía | IDs únicos, textos repetibles, índice de evidencias y coherencia entre portada y guía |

El código actual permite fijar las reglas, pero no debe ser el único oráculo: calcular los resultados esperados independientemente con operaciones decimales y compararlos con app, API y PDF. Si una regla acordada no coincide con la implementación, registrar un defecto; no cambiar el esperado para hacer aprobar la prueba.

## 3. Qué pide exactamente el Entregable 2

La guía acepta Excel, Google Sheets o una herramienta de gestión. Exige seis columnas: ID, descripción, precondiciones, pasos numerados y repetibles, resultado esperado y estado de ejecución. Recomienda agregar obtenido, fecha, responsable, evidencia e ID de defecto. Se incluirán todas esas columnas, además de prioridad, riesgo, requisito, técnica, datos, canal y revisión cruzada.

El segundo entregable se evalúa con una rúbrica distinta de la primera:

| Criterio | Peso | Qué preparar para cubrirlo |
| --- | --- | --- |
| Redacción de casos | 30% | Un objetivo verificable por caso, datos exactos, precondiciones alcanzables y pasos que otra persona pueda repetir |
| Cobertura del alcance y riesgos | 25% | Mantener los flujos del primer plan y mapear cada riesgo R1–R5 a sus casos |
| Ejecución real y estado | 20% | Registrar lo observado, versión, dispositivo, fecha real y ejecutor; no trasladar resultados de pruebas anteriores sin reejecución o correspondencia demostrada |
| Evidencias organizadas y vinculadas | 20% | Archivo por ejecución con TC, entorno y tentativa; enlace real en la matriz y comprobación del permiso de la docente |
| Defectos claros, si existen | 5% | Registro DEF con pasos, esperado/obtenido, severidad, prioridad y evidencia; conservar el fallo y la reejecución |

Ejecución y evidencias suman 40%: una matriz bien escrita, pero sin pruebas realizadas, no es una entrega final completa. No hay un mínimo oficial de casos en los documentos recibidos; el número se propone por cobertura, no como requisito inventado.

## 4. Reglas de cálculo y resultados de referencia

- Moneda USD. Precio unitario con máximo dos decimales en UI; la API recibe centavos enteros.
- Cantidad positiva; costo y venta no negativos. Se permiten cantidades fraccionarias. Una venta inferior al costo produce pérdida y no se confunde con un precio negativo.
- Extender cada línea de costo y venta por separado y redondear al centavo con HALF_UP: 0.1425 → 0.14; 0.145 → 0.15; 0.1475 → 0.15.
- Dos líneas de costo 0.25 × 0.58 producen 0.15 + 0.15 = 0.30. Redondear solo su suma sin redondear las líneas daría 0.29 y no cumple esta regla.
- Ganancia neta = venta de insumos + venta de mano de obra − costo de insumos − costo de mano de obra.
- Porcentaje configurable = ganancia sobre costo. $12 con 25% da venta $15. No significa margen del 25% sobre venta.
- Si el costo es cero, la ganancia monetaria sigue siendo válida; el porcentaje sobre costo no se divide entre cero.
- Caso del primer plan: costo $49, venta de insumos $69, mano de obra $120, ganancia $140 y total $189, cuando la mano de obra no tiene costo aparte. Si el costo de esa mano de obra es $40, la ganancia pasa a $100 y el total sigue en $189.

La matriz distingue límites de UI y de API. No debe pedirse al formulario que envíe un campo de 201 caracteres si su `maxLength` lo impide; se comprueba la restricción visual y se prueba el rechazo mediante API como parte separada del caso.

## 5. Entorno ahora confirmado

Producto Cotify SV 1.0.0. Fuente congelada: commit `1364cfcffd84a0507a2e777fbe34f18750d24e7e`. Expo 58.1.0, React Native 0.88.1, Node v24.21.0 y npm 11.19.0. API Express y microservicio PDF locales, SQLite en servidor, AsyncStorage para caché y SecureStore para sesión Android.

AVD conocido como Pixel_7; Android informa el modelo `sdk_gphone64_arm64`, Android 15, API 35, resolución 1080 × 2400 y densidad 420. Registrar ambos nombres evita confundir el nombre del AVD con el modelo real. Huella del APK y metadatos de preparación en `analisis/entorno/base.json`.

La evaluación actual del equipo acepta ejecución local. Esto es un cambio respecto de la infraestructura cloud/HTTPS planteada originalmente y debe declararse como ajuste de entorno, no como cloud verificado. El navegador y las pruebas de API complementan Android: no demuestran por sí solos el modo offline real del teléfono ni su descarga/visor nativo. La disponibilidad de un teléfono físico todavía debe confirmarse; no atribuir compatibilidad física solo por usar el emulador.

## 6. Estrategia y trazabilidad

Conservar los riesgos del primer plan: R1 importes, R2 pérdida/duplicación al sincronizar, R3 PDF inconsistente, R4 acceso entre cuentas y R5 listado/filtros. Los casos monetarios y de sincronización se priorizan por su impacto, no por la facilidad de obtener capturas.

El primer plan propuso ejecución manual. Se propone una actualización explícita a modalidad mixta: casos principales con evidencia Android, comprobaciones API/integración y pruebas automatizadas como apoyo para límites y regresión. Debe registrarse el método real por caso. Automatización o asistencia no debe presentarse como ejecución manual de Diego o Sergio. Ambos siguen siendo integrantes/autores; la revisión humana de resultados se documenta cuando ocurra.

Distribución heredada como propuesta: Diego coordina acceso, listado y PDF; Sergio coordina cálculo y sincronización. Revisión cruzada del compañero. La matriz separa responsable propuesto de ejecutor y revisor reales, que permanecen vacíos antes de ejecutar.

## 7. Evidencias y defectos

Usar, por ejemplo, `TC-016/TC-016_ANDROID_E01.png` y `TC-016/TC-016_API_E01.json`. Para el caso monetario, capturar insumos, resumen y PDF; para offline, antes del corte, persistencia tras reapertura y confirmación remota del mismo ID. Una captura final no prueba que no hubo red ni que un reintento fue idempotente.

Guardar `DEF-001/` si se encuentra un fallo y conservar la primera evidencia. Registrar una tentativa E02 con la corrección y el commit correspondiente, sin reemplazar la E01. Un defecto puede cerrarse solo después de observar la corrección; no crear defectos ficticios para llenar el 5% de la rúbrica.

Los archivos históricos de `output/qa/` son antecedentes. No se renombrarán como TC aprobados sin verificar fecha, datos, versión, pasos y correspondencia con el caso nuevo. Los estados iniciales de esta matriz son **No ejecutado**, con resultados y enlaces reales vacíos.

## 8. Condiciones para entregar

1. Reejecutar los casos, completar sus resultados y enlazar evidencia real.
2. Documentar bloqueos o exclusiones justificadas, en especial dispositivo físico y servicios externos.
3. Revisar todos los casos de prioridad alta, resolver defectos críticos/altos y conservar trazabilidad de la reejecución.
4. Calcular las métricas con los estados reales. Avance = (aprobados + fallidos) / planificados. Aprobación = aprobados / (aprobados + fallidos). Denominador cero: No aplica. Bloqueados y no ejecutados se muestran por separado.
5. Subir matriz y carpeta de evidencias a un destino que permita consultar a la docente, verificar el enlace sin sesión propietaria y registrar el resultado. Un directorio local o un enlace sin permisos no satisface ese requisito.
6. Incluir ambos nombres y carnets en el envío. Mantener las fechas reales.

La guía indica 21 de noviembre como fecha original del segundo entregable. Esta preparación es del 27 de noviembre; la fecha vigente o prórroga no está confirmada en los archivos recibidos. No se antedatan ejecuciones ni se da por aprobada una prórroga.

## 9. Fuentes consultadas

- F01: `fuentes/entregable-1-plan.pdf`, especialmente pp. 2–9: alcance, riesgos, técnicas, datos y métricas.
- F02: `fuentes/guia-evaluaciones.pdf`, pp. 3–5: columnas, evidencias, rúbrica y formato de Entregable 2. La tabla inicial de p. 3 corresponde a Entregable 1; no trasladar esos pesos al segundo.
- F03: `fuentes/evaluacion-entregable-1.png`: 9.8/10 y comentarios de la docente.
- F04: código y documentación del commit 1364cfc, esquemas `shared/validation.ts`, cálculo `shared/domain.ts` y configuración de ejecución. Sirven para identificar el sistema y verificar límites técnicos, no como sustituto del oráculo independiente ni de la ejecución.
