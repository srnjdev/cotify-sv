# Historial de cambios

## 1.1.0 — 2026-12-01 — Eliminación de cotizaciones, despliegue AWS y ajustes de UX

- Nuevo botón **Eliminar cotización** en Revisar cotización, con confirmación.
- Borrado por *tombstone* compatible con la sincronización por revisiones: se propaga al servidor y entre dispositivos, es idempotente y no resucita la cotización.
- El listado, dashboard, offline, perfil y PDF excluyen las cotizaciones eliminadas; el PDF de una eliminada devuelve 404.
- Pruebas nuevas de tombstone en `mergeSync` y del flujo de borrado en la API.
- Despliegue en **AWS Elastic Beanstalk** (`Dockerfile`, `deploy/`): API + microservicio PDF + SQLite en la nube; la app apunta a AWS vía `EXPO_PUBLIC_API_URL`.
- UX: en Android el teclado ya no tapa los campos (`KeyboardAvoidingView` con `behavior="height"`).
- UX: ojito para mostrar/ocultar la contraseña en acceso, registro y cambio de contraseña.

## 1.0.0 — 2026-11-27 — Punto de guardado local

### Aplicación

- App React Native/Expo con TypeScript y rutas Expo Router.
- Acceso, registro, sesión persistida, perfil, cambio de contraseña y cierre de sesión.
- Dashboard con importes reales, listado con búsqueda y filtros y cotizaciones en tres pasos.
- Insumos y mano de obra con edición/eliminación, costo/venta, ganancia individual y porcentaje sobre costo editable.
- Formularios vacíos, cuenta personal local independiente y semilla demo desactivada.
- Estados vacíos, ícono adaptativo/monocromático, favicon, splash y menú inferior con cuatro íconos y selección accesible.

### Servicios y datos

- API Express, autenticación JWT, contraseñas con bcrypt y consultas por propietario.
- Persistencia SQLite local, caché por cuenta, guardado automático y sincronización por revisiones.
- Servicio PDF separado, fuentes embebidas, descarga y selector nativo de compartir.
- Cálculos decimales de líneas monetarias para evitar errores de redondeo binario.
- Conservación de ediciones durante sincronización y copias de conflictos.
- Nueva cotización independiente de borradores previos; cambios válidos e ítems guardados al editar.

### Guardado y mantenimiento

- Documentación de instalación, versiones, funcionalidades, arquitectura, API y operación.
- Guía de testing preparada para una próxima sesión, separada de las verificaciones históricas.
- Comando de respaldo local de base consistente, configuración y APK existente.
- Consolidación del código completo en un repositorio Git raíz; datos, secretos y artefactos fuera del historial.

### Alcance

Entrega local Android y vista web de apoyo. Cloud/HTTPS público, recuperación por correo e iOS compilado no forman parte del estado actual. La build release local utiliza firma de prueba y la API HTTP local; no es una publicación de tienda.
