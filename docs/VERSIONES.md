# Versiones del punto de guardado

Versión del producto: **1.0.0**. Fecha de referencia: **27 de noviembre de 2026**. Las siguientes versiones se obtuvieron de los lockfiles locales; son más precisas que los rangos de `package.json`. No se actualizaron dependencias para generar este documento.

## Entorno de referencia

| Herramienta         | Versión / estado                                              |
| ------------------- | ------------------------------------------------------------- |
| Node.js             | 24.21.0; requisito del proyecto >=24                          |
| npm                 | 11.19.0                                                       |
| Java                | JDK 21, JBR 21.0.11                                           |
| Gradle              | 9.4.1, mediante wrapper generado por Expo                     |
| Android             | Emulador Pixel_7, API 35 ARM64; compilación SDK 37, target 36 |
| Aplicación Android  | sv.cotify.app                                                 |
| Esquema de enlaces  | cotify                                                        |
| Plataforma validada | Android; web como apoyo                                       |
| iOS                 | Configurado, sin compilación local verificada                 |

## Servidor / raíz

Versión del paquete: 1.0.0.

| Dependencia directa   | Versión resuelta | Tipo       |
| --------------------- | ---------------- | ---------- |
| `bcryptjs`            | 3.0.3            | Ejecución  |
| `cors`                | 2.8.6            | Ejecución  |
| `dotenv`              | 17.4.2           | Ejecución  |
| `express`             | 5.3.0            | Ejecución  |
| `express-rate-limit`  | 8.7.5            | Ejecución  |
| `helmet`              | 8.3.0            | Ejecución  |
| `jsonwebtoken`        | 9.0.3            | Ejecución  |
| `pdfkit`              | 0.17.2           | Ejecución  |
| `zod`                 | 4.6.7            | Ejecución  |
| `@types/cors`         | 2.8.19           | Desarrollo |
| `@types/express`      | 5.0.6            | Desarrollo |
| `@types/jsonwebtoken` | 9.0.10           | Desarrollo |
| `@types/node`         | 24.19.4          | Desarrollo |
| `@types/pdfkit`       | 0.17.7           | Desarrollo |
| `playwright`          | 1.65.1           | Desarrollo |
| `prettier`            | 3.10.1           | Desarrollo |
| `sharp`               | 0.35.5           | Desarrollo |
| `tsx`                 | 4.23.15          | Desarrollo |
| `typescript`          | 6.0.3            | Desarrollo |

## Aplicación móvil

Versión del paquete: 1.0.0.

| Dependencia directa                         | Versión resuelta | Tipo       |
| ------------------------------------------- | ---------------- | ---------- |
| `@expo-google-fonts/inter`                  | 0.4.2            | Ejecución  |
| `@expo/vector-icons`                        | 15.1.1           | Ejecución  |
| `@react-native-async-storage/async-storage` | 2.2.0            | Ejecución  |
| `@react-native-community/netinfo`           | 12.0.1           | Ejecución  |
| `expo`                                      | 58.1.0           | Ejecución  |
| `expo-build-properties`                     | 58.0.12          | Ejecución  |
| `expo-constants`                            | 58.0.16          | Ejecución  |
| `expo-crypto`                               | 58.0.9           | Ejecución  |
| `expo-dev-client`                           | 58.0.22          | Ejecución  |
| `expo-file-system`                          | 58.0.15          | Ejecución  |
| `expo-font`                                 | 58.0.12          | Ejecución  |
| `expo-linking`                              | 58.0.17          | Ejecución  |
| `expo-router`                               | 58.0.33          | Ejecución  |
| `expo-secure-store`                         | 58.0.3           | Ejecución  |
| `expo-sharing`                              | 58.0.24          | Ejecución  |
| `expo-splash-screen`                        | 58.0.15          | Ejecución  |
| `expo-status-bar`                           | 58.0.5           | Ejecución  |
| `expo-system-ui`                            | 58.0.7           | Ejecución  |
| `react`                                     | 19.3.0           | Ejecución  |
| `react-dom`                                 | 19.3.0           | Ejecución  |
| `react-native`                              | 0.88.1           | Ejecución  |
| `react-native-safe-area-context`            | 5.11.1           | Ejecución  |
| `react-native-screens`                      | 4.30.1           | Ejecución  |
| `react-native-web`                          | 0.21.4           | Ejecución  |
| `@types/react`                              | 19.3.3           | Desarrollo |
| `eslint`                                    | 9.39.5           | Desarrollo |
| `eslint-config-expo`                        | 58.0.4           | Desarrollo |
| `typescript`                                | 6.0.3            | Desarrollo |

## Política para retomar

Ejecutar `npm ci` en raíz y móvil. Los lockfiles completos conservan las dependencias transitivas. El APK y los proyectos nativos son generados: recompilarlos cuando cambien código, assets, configuración o dependencias. Al preparar una nueva versión, alinear `package.json`, `mobile/package.json`, `mobile/app.json`, este documento y `CHANGELOG.md`.
