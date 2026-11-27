# Cotify SV

**Versión 1.0.0 · Entrega funcional local · 27 de noviembre de 2026**

Aplicación móvil para técnicos de soporte y mantenimiento: permite preparar cotizaciones, calcular costos y ganancias, trabajar sin conexión y generar documentos PDF comerciales. Implementada con **React Native 0.88.1, Expo SDK 58 y TypeScript**. Android es la plataforma compilada y revisada; la versión web facilita la revisión en el equipo.

El alcance aceptado actualmente es **funcionamiento local**, con la API y el servicio PDF ejecutándose en la computadora. No requiere cloud para esta etapa.

## Documentación

| Documento                                     | Contenido                                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [Instalación y arranque](docs/INSTALACION.md) | Requisitos, instalación limpia, emulador, teléfono físico, builds y solución de problemas |
| [Versiones](docs/VERSIONES.md)                | Versiones exactas de las dependencias y del entorno de referencia                         |
| [Funcionalidades](docs/FUNCIONALIDADES.md)    | Pantallas, recorridos, cálculos, estados y límites actuales                               |
| [Arquitectura](docs/ARQUITECTURA.md)          | Estructura del código, datos, autenticación, caché y sincronización                       |
| [API](docs/API.md)                            | Endpoints, modelos, ejemplos y errores                                                    |
| [Operación y respaldos](docs/OPERACION.md)    | Configuración, persistencia, guardado y recuperación del entorno                          |
| [Guía de testing](docs/TESTING.md)            | Comandos existentes, evidencias previas y casos para la próxima sesión                    |
| [Historial de cambios](CHANGELOG.md)          | Estado y mejoras incluidas en la versión local                                            |

## Arranque rápido

Desde la raíz del proyecto, con **Node.js 24+ y npm**:

```sh
npm ci
npm --prefix mobile ci
npm run dev
```

Este último comando mantiene la API en **3001** y el servicio PDF en **3002**. Si no existe `.env`, lo crea con secretos aleatorios. No crea cuentas ni trabajos de ejemplo por defecto.

En una segunda terminal, para Android en macOS:

```sh
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
npm run android
```

Para la vista web:

```sh
npm run web
```

Abrir [Cotify local](http://localhost:8081). Usar un solo servidor Metro en el puerto 8081. Si ya está activo para Android, puede abrirse la vista web desde ese servidor.

La **build Android local de tipo release** que quedó instalada lleva el JavaScript incorporado y no necesita Metro. Sí necesita los servicios locales para autenticación, sincronización y generación de PDF. Su reproducción está explicada en [Instalación](docs/INSTALACION.md#build-android-local-sin-metro).

## Funcionalidades principales

- Registro, acceso, sesión persistida, cambio de contraseña y cierre de sesión.
- Historial separado por usuario, búsqueda y filtros.
- Cotización con cliente, descripción, insumos y mano de obra.
- Cantidades fraccionarias, costo y venta unitarios, ganancia individual y porcentaje editable sobre costo.
- Dashboard y resumen calculados con datos reales.
- Guardado automático, continuidad offline y sincronización con revisiones y conservación de conflictos.
- PDF comercial, descarga en el dispositivo y selector nativo para compartir.
- Estados vacíos, ícono de aplicación, splash y menú inferior con íconos.

## Cuenta de trabajo

En la base local de este equipo se creó `rj23001@ues.edu.sv` sin cotizaciones. La contraseña inicial se entregó en el chat y no se guarda en la documentación ni en el código. Puede cambiarse desde **Perfil → Seguridad y contraseña**.

Una instalación con base de datos nueva no incluye esta cuenta automáticamente: se registra desde la app o se recupera mediante un respaldo local autorizado. Las pruebas de interfaz usan cuentas independientes.

## Guardar y retomar

```sh
npm run backup:local
```

Crea un respaldo privado en `backups/` con la base SQLite consistente, los archivos de entorno existentes y el APK local si está disponible. El código y la documentación se conservan mediante Git; los datos, secretos, dependencias y archivos generados quedan excluidos. Ver [Operación](docs/OPERACION.md).

Los comandos de pruebas están documentados en [Testing](docs/TESTING.md). La próxima ronda formal de testing queda pendiente; la preparación de esta documentación no la da por ejecutada.

## Referencia visual y límites

Diseño base: [Cotify SV en Figma](https://www.figma.com/design/yza4cbfxCFLs9l2TYKANbE/Cotify-SV?node-id=0-1). Se conservaron los colores, Inter y la distribución móvil, incorporando las mejoras funcionales solicitadas. Los datos financieros y los estados reflejan información real; no se reproducen los importes ficticios del mockup.

La primera autenticación y la generación de PDF necesitan conexión con los servicios locales. El trabajo guardado y los PDF descargados permanecen disponibles offline. La sincronización funciona con la app activa y al regresar a ella. Cloud, HTTPS público, recuperación por correo e iOS compilado quedan fuera de la entrega local actual.
