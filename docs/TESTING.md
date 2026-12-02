# Testing y evidencias de Cotify SV

## Alcance y estado

Criterio de aceptación actual: funcionamiento local de Android, API y servicio PDF en la computadora. El [Entregable 2](../entregables/entregable-2/README.md) contiene50 casos ejecutados y aprobados según sus criterios funcionales, revisión técnica del28/11/2026 y DEF-001 visual Baja/P3 abierto. La suite actual del repositorio tiene23 pruebas automatizadas aprobadas; tipos y lint correctos.

En las revisiones anteriores se ejecutaron nueve pruebas automatizadas de dominio/integración, TypeScript, lint, recorridos de interfaz/offline y la auditoría local. Después se añadió el menú con íconos, se verificaron sus cuatro pestañas y se recompiló Android. Esas observaciones son antecedentes, no sustituyen repetir la suite sobre el próximo commit bajo prueba.

## Preparación

1. Registrar commit (`git rev-parse HEAD`), versión, dispositivo y fecha.
2. Crear respaldo con `npm run backup:local`.
3. Instalar versiones bloqueadas y levantar servicios según [Instalación](INSTALACION.md).
4. Usar cuentas de prueba nuevas y separadas de `rj23001@ues.edu.sv`.
5. Mantener la API y Metro en sus puertos esperados para las pruebas web. Tener Chrome instalado.
6. Distinguir cliente de desarrollo y APK release: el segundo requiere recompilar los cambios y no depende de Metro.

No limpiar la base completa ni borrar datos del emulador como paso automático. Los scripts web crean registros en la base local y los conservan; usar un entorno/base separado cuando se necesite aislamiento completo.

## Comandos disponibles

| Comando, desde la raíz         | Comprobación                                                                              | Servicios necesarios                 |
| ------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------ |
| `npm test`                     | Dominio y API con servidores temporales y SQLite en memoria                               | No necesita los servicios habituales |
| `npm run typecheck`            | Tipos del servidor, módulos compartidos y móvil                                           | Ninguno                              |
| `npm --prefix mobile run lint` | Lint de la app                                                                            | Ninguno                              |
| `npm run check`                | Pruebas + tipos + lint                                                                    | No necesita la API habitual          |
| `npm run test:ui`              | Estados vacíos, búsqueda/filtros, creación manual y descarga PDF                          | API, PDF, Metro web en 8081 y Chrome |
| `npm run test:offline`         | Bloqueo de `/sync`, recarga, reconexión, PDF y contraseña                                 | API, PDF, Metro web y Chrome         |
| `npm run test:local`           | Redondeo fraccionario, porcentajes, autoguardado, borradores independientes y eliminación | API, PDF, Metro web y Chrome         |

Los recorridos Playwright usan `http://localhost:8081` y la API en 3001. Las capturas/errores y documentos se almacenan en `output/qa/`. El bloqueo de `/sync` es una simulación específica; agregar también una prueba manual de pérdida real de conectividad del dispositivo.

## Catálogo adicional de regresión

Esta tabla conserva un catálogo preliminar más amplio que la matriz TC-001 a TC-050. Es un backlog de regresión adicional, no el registro de ejecución del entregable2. Consultar la matriz formal para saber qué se ejecutó; no se marcan automáticamente como probados los casos OPS o escenarios adicionales de esta lista.

| ID       | Caso                                                         | Resultado esperado                                               |
| -------- | ------------------------------------------------------------ | ---------------------------------------------------------------- |
| AUTH-01  | Registrar un técnico nuevo                                   | Cuenta vacía y dashboard en cero                                 |
| AUTH-02  | Correo repetido, correo inválido y contraseña corta          | Errores comprensibles, sin crear otra cuenta                     |
| AUTH-03  | Contraseña incorrecta / token revocado                       | Acceso denegado sin exponer información ajena                    |
| AUTH-04  | Cambiar contraseña y volver a entrar                         | Contraseña anterior rechazada, nueva aceptada                    |
| DATA-01  | Crear dos cotizaciones sucesivas                             | IDs independientes y ambas recuperables                          |
| DATA-02  | Salir al listado antes de pulsar Revisar                     | Datos válidos e ítems editados conservados                       |
| DATA-03  | Editar/eliminar ítems y recargar                             | Resumen actualizado y cambios persistidos                        |
| DATA-04  | Entrar con otra cuenta en el mismo dispositivo               | No ver cotizaciones ni documentos de la primera                  |
| MONEY-01 | $12 × 2, ganancia sobre costo 25%                            | Venta $30 y ganancia $6                                          |
| MONEY-02 | $0.25 × 0.58                                                 | Costo extendido $0.15                                            |
| MONEY-03 | Costo cero, venta bajo costo, fracciones y límites inválidos | Sin división por cero; pérdida visible; validaciones correctas   |
| OFF-01   | Cortar red con sesión iniciada y crear trabajo               | Guardado local disponible, estado pendiente                      |
| OFF-02   | Cerrar/reabrir offline                                       | Borrador e historial local recuperados                           |
| OFF-03   | Restablecer red / regresar al primer plano                   | Sincronización eventual sin duplicar trabajos                    |
| OFF-04   | Dos dispositivos editando la misma revisión                  | Versión del servidor más copia local informada                   |
| OFF-05   | Más de 100 cambios pendientes                                | Envío por ciclos sin perder la cola                              |
| PDF-01   | Emitir y descargar PDF                                       | Cliente, líneas y total correctos; sin costos/ganancias internos |
| PDF-02   | PDF extenso con muchas líneas y nombres largos               | Paginación legible y total correcto                              |
| PDF-03   | Servicio PDF detenido                                        | Error recuperable, cotización conservada                         |
| PDF-04   | Documento descargado y luego sin red                         | Acceso al archivo/selector de compartir sin regenerarlo          |
| UI-01    | Cuatro pestañas, retorno y botón Nueva                       | Destino y selección correctos; etiquetas e íconos visibles       |
| UI-02    | Estados vacíos y búsqueda sin resultados                     | Acciones correctas sin precargar trabajos                        |
| UI-03    | Teclado, pantalla pequeña, textos largos y áreas seguras     | Controles accesibles mediante scroll, sin superposición          |
| UI-04    | Arranque en frío de release                                  | Splash de Cotify, fuentes e íconos disponibles                   |
| OPS-01   | Reiniciar API y entrar de nuevo                              | Usuarios y cotizaciones del servidor conservados                 |
| OPS-02   | Crear respaldo y recuperarlo en otra ruta de prueba          | Snapshot íntegro y configuración recuperable                     |

## Evidencia y reporte de fallos

Por caso registrar: ID, commit, dispositivo, precondiciones, pasos, datos de prueba, esperado, obtenido, resultado y evidencia. Para un fallo incluir captura/video y errores de terminal, sin tokens ni secretos. Clasificar por bloqueo del flujo, pérdida de datos, importes incorrectos o defecto visual. Tras corregir, repetir el caso fallido y los recorridos afectados.

No se promete ausencia absoluta de defectos a partir de pruebas parciales. El cierre formal está en el informe del entregable2 y conserva versión, fechas reales, resultados y limitaciones.
