# Operación, guardado y respaldos

## Configuración

La raíz contiene `.env.example`; el móvil, `mobile/.env.example`. Los archivos reales de entorno se excluyen de Git.

| Variable              | Uso / valor local por defecto                                         |
| --------------------- | --------------------------------------------------------------------- |
| `PORT`                | API, 3001                                                             |
| `PDF_PORT`            | Microservicio, 3002                                                   |
| `PDF_HOST`            | Interfaz del microservicio, `127.0.0.1`                               |
| `PDF_SERVICE_URL`     | Dirección usada por la API: `http://127.0.0.1:3002`                   |
| `DATABASE_PATH`       | Archivo SQLite, `./data/cotify.sqlite`                                |
| `JWT_SECRET`          | Secreto de firma JWT; requerido                                       |
| `PDF_SERVICE_SECRET`  | Secreto entre API y PDF; requerido e igual en ambos procesos          |
| `CORS_ORIGIN`         | Orígenes web permitidos, separados por coma; sin espacios adicionales |
| `SEED_DEMO`           | `false`; solo el valor literal `true` activa la semilla al arrancar   |
| `EXPO_PUBLIC_API_URL` | Variable del móvil: API accesible por el dispositivo                  |

`npm run dev` crea secretos aleatorios si falta `.env`. Si se usa ese archivo generado, permite los orígenes `http://localhost:8081` y `http://127.0.0.1:8081`. Si se construye la configuración manualmente desde `.env.example`, revisar la lista de orígenes. Cambios del servidor requieren reiniciarlo. Cambios públicos del móvil requieren reiniciar Metro o recompilar el APK con JavaScript incorporado.

## Arrancar y detener

- API + PDF: `npm run dev`.
- Solo API: `npm run api`, con `.env` completo.
- Solo PDF: `npm run pdf`, con `.env` completo.
- Metro móvil: `npm run mobile`.
- Web: `npm run web`.
- Detener un proceso iniciado en terminal: `Ctrl+C` en esa terminal.

No hace falta detener los servicios ni borrar datos para cerrar el trabajo del día. Para retomar, comprobar qué procesos siguen activos antes de abrir nuevas instancias. Ver [Instalación](INSTALACION.md).

## Qué se conserva y dónde

| Elemento                             | Ubicación                                | Estrategia                                                                           |
| ------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| Código, assets y documentación       | Repositorio raíz                         | Commits Git locales                                                                  |
| Dependencias resueltas               | Dos lockfiles                            | Versionados; reinstalar con `npm ci`                                                 |
| Usuarios y cotizaciones del servidor | `data/cotify.sqlite` y WAL/SHM asociados | Snapshot SQLite consistente                                                          |
| Secretos y configuración             | `.env`, entornos móviles                 | Respaldo privado; nunca Git                                                          |
| Caché y sesión Android               | Sandbox del dispositivo                  | Se conserva con actualizaciones normales; no se exporta con el respaldo del servidor |
| PDF descargados en Android           | Directorio privado por usuario           | Siguen en el dispositivo; compartir/exportar si se necesita conservarlos fuera       |
| APK de prueba                        | Proyecto Android generado                | Se incluye en el respaldo si existe                                                  |
| Capturas y reportes                  | `output/qa/`                             | Evidencias locales, excluidas de Git                                                 |

No desinstalar la app, limpiar sus datos ni borrar el almacenamiento del navegador antes de sincronizar trabajo pendiente. Un respaldo del servidor **no incluye cambios que solo existan en la caché móvil**.

## Crear un respaldo local

```sh
npm run backup:local
```

Genera un directorio único `backups/local-<fecha-hora>/` con permisos privados. Incluye:

- `data/cotify.sqlite`: copia mediante la API de backup SQLite, consistente incluso si hay WAL.
- `config/`: archivos `.env` existentes de raíz y móvil.
- `artifacts/`: APK release local, si ya fue compilado.
- `manifest.json`: versión del proyecto, commit, fechas, archivos y huellas SHA-256.

Puede ejecutarse con los servicios activos. Si `DATABASE_PATH` apunta a otro archivo, lo toma de `.env` o del entorno. No cambia la base activa ni imprime sus secretos. Los respaldos contienen información privada y quedan ignorados por Git; conservarlos en un lugar privado al copiarlos fuera del equipo.

El comando no respalda `node_modules`, cachés de Gradle, proyectos nativos generados ni el almacenamiento del teléfono. Si un artefacto no existe, se omite y queda reflejado en el manifiesto. El código fuente se conserva con el commit indicado, no dentro de la copia de datos.

## Restauración manual

La restauración reemplaza datos activos: hacer primero un respaldo del estado que se va a sustituir.

1. Detener API y PDF y cerrar la app para impedir cambios durante la recuperación.
2. Elegir un respaldo, revisar su manifiesto y recuperar el commit de código correspondiente.
3. Copiar la base del respaldo a una **ruta nueva**, por ejemplo `data/cotify-restaurada.sqlite`, y apuntar `DATABASE_PATH` a ella. Esto evita mezclar un archivo restaurado con WAL/SHM anteriores.
4. Recuperar los archivos de entorno necesarios en sus rutas originales, sin publicarlos; mantener permisos privados.
5. Ejecutar `npm ci` en raíz y móvil si corresponde al cambio de código; arrancar `npm run dev`.
6. Consultar ambos `/health`, iniciar sesión y comprobar el historial antes de continuar.

Si el respaldo del servidor es anterior a la caché de un teléfono, conservar esa caché hasta decidir cómo recuperar sus cambios. No copiar únicamente `cotify.sqlite` en caliente ignorando su WAL; usar el comando de respaldo.

## Cuenta personal y credenciales

La cuenta `rj23001@ues.edu.sv` pertenece a la base de este equipo y quedó vacía al último control. Su contraseña inicial solo se entregó en el chat. Cambiarla desde Perfil requiere la contraseña actual y conexión con la API. No se documentan credenciales ni tokens en Git.

## Punto de guardado Git

El repositorio raíz conserva app, backend, PDF, módulos compartidos y documentos. Se mantuvo una copia local ignorada de los metadatos del repositorio móvil anterior en `.local-backups/` al consolidarlo. No se configuró ni se publicó un remoto como parte de este guardado.

```sh
git status --short
git log -1 --oneline
```

Los cambios posteriores se revisan y guardan en nuevos commits. No agregar `.env`, `data/`, `backups/`, `.local-backups/` ni artefactos generados al historial.
