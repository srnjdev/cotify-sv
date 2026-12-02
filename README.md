# Cotify SV

**Versión 1.1.0 · 1 de diciembre de 2026**

Aplicación móvil para técnicos de soporte y mantenimiento: presupuesta trabajos con cálculo exacto de costos y márgenes, trabaja sin conexión y genera cotizaciones PDF comerciales. Implementada con **React Native 0.88.1, Expo SDK 58 y TypeScript**. Android es la plataforma compilada; la vista web facilita la revisión en el equipo.

**Backend en AWS** (Elastic Beanstalk + Docker): API REST + microservicio PDF + SQLite. La app usa HTTP por ahora; el HTTPS público queda pendiente de un dominio.

---

## Cómo levantar el proyecto

### 1. Requisitos

- **Node.js 24+** y **npm**.
- Para Android: **Android SDK** y un emulador o dispositivo.
- (Opcional) **Docker**, solo para contenedorizar el backend.

### 2. Instalar dependencias

```sh
npm ci
npm --prefix mobile ci
```

### 3. Levantar el backend local (API 3001 + PDF 3002)

```sh
npm run dev
```

Si no existe `.env`, lo crea con secretos aleatorios (`JWT_SECRET`, `PDF_SERVICE_SECRET`).

### 4. Levantar la app

```sh
# Android (emulador o dispositivo)
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
npm run android

# O la vista web (http://localhost:8081)
npm run web
```

### 5. Apuntar la app al backend

- **Local (por defecto):** Android usa `http://10.0.2.2:3001`; web usa `http://localhost:3001`.
- **AWS:** crea `mobile/.env.production` con:
  ```sh
  EXPO_PUBLIC_API_URL=http://cotify-env.eba-cbxpzzgd.us-east-2.elasticbeanstalk.com
  ```
  y recompila el APK (`npm run android` con la variable definida).

### 6. Despliegue en AWS

Guía completa por secciones en [`deploy/DESPLIEGUE-AWS.md`](deploy/DESPLIEGUE-AWS.md). Resumen:

```sh
# Construir y subir la imagen (x86_64 para las instancias de EB)
docker buildx build --platform linux/amd64 --provenance=false --push \
  -t 151298016838.dkr.ecr.us-east-2.amazonaws.com/cotify-sv:latest .

# Desplegar en Elastic Beanstalk
cd deploy/eb && eb deploy
```

---

## Funcionalidades principales

- Registro, acceso, sesión persistida, cambio de contraseña y cierre de sesión (con **ojito** para ver/ocultar la contraseña).
- Historial separado por usuario, búsqueda y filtros por estado.
- Cotización con cliente, descripción, insumos y mano de obra: **CRUD completo** (crear, leer, editar y eliminar).
- Cantidades fraccionarias, costo y venta unitarios, ganancia individual y porcentaje editable sobre costo.
- Dashboard y resumen calculados con datos reales.
- Guardado automático, continuidad offline y sincronización por revisiones con conservación de conflictos.
- PDF comercial, descarga en el dispositivo y selector nativo para compartir.
- Estados vacíos, ícono, splash y menú inferior; el teclado no tapa los campos en Android.

## Documentación

| Documento | Contenido |
| --- | --- |
| [Instalación y arranque](docs/INSTALACION.md) | Requisitos, emulador, teléfono físico, builds |
| [Funcionalidades](docs/FUNCIONALIDADES.md) | Pantallas, recorridos, cálculos, límites |
| [Arquitectura](docs/ARQUITECTURA.md) | Código, datos, autenticación, caché y sync |
| [API](docs/API.md) | Endpoints, modelos y errores |
| [Despliegue AWS](deploy/DESPLIEGUE-AWS.md) | Guía por secciones (ECR, EB, EFS, HTTPS) |
| [Guion de presentación](docs/GUION-PRESENTACION.md) | Demo de 3–5 min por criterio |
| [Historial de cambios](CHANGELOG.md) | Estado y mejoras |

## Pruebas

```sh
npm test                         # suite de dominio + API (27 pruebas)
npm run typecheck                # tipos del servidor y shared
npm --prefix mobile run typecheck
npm --prefix mobile run lint
```

El **Entregable 2** (testing) registra **50/50 casos aprobados** con evidencia en [`entregables/entregable-2/`](entregables/entregable-2/).

## Seguridad y secretos

- Los secretos van en `.env` (no versionado). La `.env.example` muestra las claves necesarias.
- La secret key de AWS **no está** en el repositorio.
- Cifrado de contraseñas con bcrypt y autenticación por JWT.

## Notas de alcance

Cloud funcionando (AWS). **HTTPS público**, recuperación por correo e iOS compilado quedan pendientes. La sincronización requiere la app activa o al volver a primer plano.
