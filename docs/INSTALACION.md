# Instalación y arranque local

Los comandos se ejecutan desde la raíz del repositorio, salvo donde se indique `cd mobile`. Hay dos instalaciones npm independientes: raíz y `mobile/`. Conservar ambos archivos `package-lock.json` y utilizar `npm ci` para reproducir las versiones.

## Requisitos

| Componente                | Requisito / referencia verificada                                                    |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Node.js                   | 24 o superior; referencia 24.21.0. Se utiliza `node:sqlite`                          |
| npm                       | Referencia 11.19.0                                                                   |
| Java                      | JDK 21; referencia JetBrains Runtime 21.0.11                                         |
| Android SDK               | SDK instalado y `ANDROID_HOME` configurado                                           |
| Herramientas Android      | Platform Tools/ADB, emulador, plataforma y Build Tools que solicite Gradle           |
| Compilación de referencia | Compile SDK 37, target SDK 36, Build Tools 37.0.0, Gradle 9.4.1                      |
| Dispositivo de referencia | Emulador `Pixel_7`, Android API 35, ARM64                                            |
| Revisión web              | Chrome instalado; imprescindible para los scripts Playwright existentes              |
| Internet                  | Necesario para descargar dependencias y herramientas en la instalación/build inicial |

No se necesita Docker ni instalar un servidor de base de datos. La API crea SQLite automáticamente. Para iOS se necesita macOS con Xcode; esa compilación no se ha realizado.

## Instalación inicial

```sh
npm ci
npm --prefix mobile ci
```

No usar `npm update` para reproducir este punto de guardado. [Versiones](VERSIONES.md) registra lo resuelto en los lockfiles.

## Terminal 1: API y servicio PDF

```sh
npm run dev
```

Dejar la terminal abierta. El arranque crea `.env` únicamente si falta y genera secretos aleatorios. Si ya existe `.env`, conserva sus valores. Si se copió manualmente `.env.example`, completar sus dos secretos antes de arrancar; el script no rellena valores vacíos de un archivo existente.

| Servicio      | Dirección en la computadora |
| ------------- | --------------------------- |
| API REST      | `http://localhost:3001`     |
| Generador PDF | `http://localhost:3002`     |

Verificación de disponibilidad, sin modificar datos:

```sh
curl http://localhost:3001/health
curl http://localhost:3002/health
```

Ambos deben responder JSON con `status: "ok"`. El PDF escucha por defecto en `127.0.0.1`; la app lo utiliza a través de la API.

## Terminal 2: Android con cliente de desarrollo

En macOS, si el SDK está en su ruta habitual:

```sh
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
"$ANDROID_HOME/emulator/emulator" -list-avds
```

Abrir el emulador desde Android Studio o, en otra terminal:

```sh
"$ANDROID_HOME/emulator/emulator" -avd Pixel_7
```

Después:

```sh
npm run android
```

Expo genera el proyecto Android si no existe, compila, instala y abre la app. La primera compilación puede descargar SDK, NDK y Gradle. Esta modalidad necesita Metro activo. Si la app de desarrollo ya está instalada, puede iniciarse Metro con `npm run mobile` y abrirse Cotify SV.

No editar `mobile/android/` ni `mobile/ios/` manualmente: son proyectos generados. Cambiar `mobile/app.json` o los config plugins y ejecutar prebuild.

## Build Android local sin Metro

Sirve para comprobar el splash nativo y utilizar el JavaScript incorporado en el APK. No es una publicación en la tienda y utiliza la firma local de prueba.

```sh
cd mobile
export ANDROID_HOME="$HOME/Library/Android/sdk"
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
npx expo prebuild --platform android
npx expo run:android --device Pixel_7 --variant release --no-bundler
```

APK generado: `mobile/android/app/build/outputs/apk/release/app-release.apk`, relativo a la raíz. En esta modalidad solo los servicios de la terminal 1 deben permanecer activos. Tras cambiar código, assets, variables públicas o configuración, recompilar para actualizar el APK instalado.

## Vista web

```sh
npm run web
```

Abrir `http://localhost:8081`. Si Metro ya usa ese puerto para Android, reutilizarlo; no aceptar otro puerto sin actualizar también `CORS_ORIGIN`. La vista web no sustituye la validación del splash, almacenamiento privado ni selector de archivos de Android.

## Teléfono físico

1. Conectar teléfono y computadora a la misma red local.
2. Crear `mobile/.env.local` a partir de `mobile/.env.example` y definir `EXPO_PUBLIC_API_URL=http://IP_LAN_DEL_EQUIPO:3001`.
3. Permitir la conexión entrante a la API en la computadora si el firewall la bloquea.
4. Reiniciar Metro; si se usa el APK con JavaScript incorporado, recompilar.

`localhost` en el teléfono identifica al teléfono. `10.0.2.2` es el alias utilizado por el emulador Android para llegar a esta computadora; no sirve como dirección para un teléfono físico.

## Problemas frecuentes

| Síntoma                        | Acción                                                                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `SDK location not found`       | Configurar `ANDROID_HOME` con la ubicación real del SDK                                                                                  |
| No aparece el emulador         | Revisar AVDs en Android Studio y ejecutar `adb devices`                                                                                  |
| `EADDRINUSE`                   | Cerrar la instancia anterior del servicio; no iniciar procesos duplicados                                                                |
| No conecta la app              | Revisar `/health`, dirección de API y que el equipo/dispositivo compartan la red correspondiente                                         |
| PDF devuelve 503               | Revisar terminal del microservicio, `PDF_SERVICE_URL` y secreto compartido                                                               |
| Web bloqueada por CORS         | Alinear origen y puerto con `CORS_ORIGIN` en `.env`; reiniciar API                                                                       |
| No aparecen cambios en release | Recompilar e instalar; esa build no usa Hot Reload de Metro                                                                              |
| La app muestra acceso vacío    | Es el comportamiento esperado: ingresar credenciales o registrar una cuenta                                                              |
| Olvido de contraseña           | No hay recuperación por correo implementada. Cambiar desde una sesión activa o gestionar el acceso local con el responsable del proyecto |
