# Arquitectura local

## Componentes

```mermaid
flowchart LR
  M[App React Native / Expo] -->|JWT · API REST| A[API Express · puerto 3001]
  M <--> C[Caché local por usuario]
  A <--> D[(SQLite · data/cotify.sqlite)]
  A -->|Secreto interno| P[Servicio PDF · puerto 3002]
  P -->|Documento comercial| A
  A -->|PDF| M
  M --> F[Archivos privados / compartir]
```

La API y el generador de PDF son dos procesos distintos. El cliente solo necesita conocer la dirección de la API. El servicio PDF escucha en la interfaz local por defecto y recibe los datos desde la API, después de que esta valide propietario y estado de la cotización.

## Organización del repositorio

| Directorio / archivo                   | Responsabilidad                                                                  |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `mobile/src/app/`                      | Rutas de Expo Router; `_layout.tsx` prepara fuentes, splash, sesión y navegación |
| `mobile/src/components/ui.tsx`         | Colores, tipografía, campos, tarjetas, botones, contenedor y menú inferior       |
| `mobile/src/components/EmptyState.tsx` | Estados vacíos reutilizables                                                     |
| `mobile/src/state/store.tsx`           | Sesión, borrador, historial local, guardado y sincronización                     |
| `mobile/src/state/api.ts`              | URL por plataforma, llamadas HTTP, timeout y errores                             |
| `mobile/src/state/documents.ts`        | Descarga, almacenamiento y selector de compartir                                 |
| `shared/domain.ts`                     | Tipos, normalización y cálculos monetarios comunes                               |
| `shared/validation.ts`                 | Esquemas Zod de entrada del servidor                                             |
| `shared/sync.ts`                       | Fusión de cambios locales/remotos y copias de conflictos                         |
| `server/`                              | API, autenticación, consultas por propietario y SQLite                           |
| `pdf-service/`                         | Generación de PDF con PDFKit y fuentes Inter embebidas                           |
| `scripts/`                             | Arranque, assets, respaldos y recorridos automatizados                           |
| `tests/`                               | Pruebas de dominio e integración de API                                          |
| `docs/`                                | Guías de mantenimiento y testing                                                 |

Metro observa `shared/` mediante `mobile/metro.config.js`. No mover esos módulos sin actualizar la configuración. Raíz y móvil tienen `package.json` y lockfile propios; no se usa un workspace npm único.

## Persistencia del servidor

SQLite utiliza WAL y claves foráneas. El esquema se crea al arrancar:

| Tabla    | Campos principales                                                             |
| -------- | ------------------------------------------------------------------------------ |
| `users`  | `id`, `name`, `email` único, `password` como hash, `token_version`             |
| `quotes` | `owner`, `id`, `body` JSON, `revision`; clave primaria compuesta `(owner, id)` |

El propietario se obtiene del token validado, no del cuerpo enviado por el cliente. Las cotizaciones se escriben en transacciones durante `/sync`. No hay migraciones versionadas aún: al evolucionar un esquema persistido habrá que añadir una estrategia de migración antes de distribuirlo.

## Sesión y almacenamiento móvil

1. Registro/acceso retorna `user` y `token`.
2. Android conserva la sesión en SecureStore; web, en `sessionStorage`.
3. Cada usuario tiene una clave de caché independiente, con historial y borrador.
4. Al editar un formulario válido o un ítem, el estado se guarda localmente antes del envío. Las escrituras de caché se serializan para conservar su orden.
5. Cerrar sesión retira la sesión activa y limpia la vista, sin borrar el historial privado guardado de la cuenta.

JWT: duración de siete días, emisor `cotify-sv`, audiencia `cotify-mobile`. Se comprueba `token_version` contra el usuario; contraseña y cierre de sesión incrementan esa versión.

## Protocolo de sincronización

1. Seleccionar hasta 100 cotizaciones con `synced=false`.
2. Enviar `/sync` con la revisión base de cada una.
3. La API acepta una nueva con revisión cero o una actualización que coincida con su revisión actual.
4. Incrementar revisión en el servidor y devolver `accepted`, `conflicts` e historial del propietario.
5. Reintentar el mismo contenido tras perder una respuesta es idempotente.
6. Conservar ediciones realizadas mientras estaba activa la solicitud. Si solo se descargó información remota, no avanzar indebidamente la revisión base de una edición local.
7. Ante conflicto, conservar la versión remota y crear una copia local independiente como borrador; el formulario activo apunta a la copia cuando corresponde.

Las solicitudes de sincronización se serializan. Los disparadores son arranque, conectividad, regreso al primer plano e intervalo de 15 segundos. El código de negocio y las fórmulas se comparten entre resumen, API y PDF para mantener importes consistentes.

## Diseño y assets

Diseño base: [Figma Cotify SV](https://www.figma.com/design/yza4cbfxCFLs9l2TYKANbE/Cotify-SV?node-id=0-1). Referencia móvil 390 × 844; Inter, fondo `#F5F7FB`, azul `#2667E8`, texto `#10233F` y márgenes de 24 px. Las áreas seguras del sistema y el scroll adaptan la presentación a cada dispositivo.

`mobile/assets/` contiene PNG de ícono, adaptive/monochrome, favicon y splash, además de sus vectores fuente. `npm run assets:brand` los regenera desde el monograma C de Inter Bold. Los íconos de pestañas usan Feather y su fuente se precarga junto con Inter antes de ocultar el splash. La licencia de Inter se conserva en `pdf-service/assets/Inter-LICENSE.txt`.

## Límites de la arquitectura actual

Un único servidor SQLite local, sin infraestructura cloud, sin tareas móviles de sincronización con la app cerrada y sin certificado HTTPS público. Los proyectos nativos generados, los módulos instalados y los artefactos se regeneran; los archivos fuente, los assets, los lockfiles y la documentación son la base versionada.
