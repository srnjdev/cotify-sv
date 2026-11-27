# API REST y servicio PDF

Base local: `http://localhost:3001`. Desde el emulador Android: `http://10.0.2.2:3001`. Cuerpos JSON con `Content-Type: application/json`; límite de payload de 1 MB. Los importes se transmiten en **centavos enteros**.

Excepto `/health`, `/auth/register` y `/auth/login`, enviar:

```http
Authorization: Bearer <token>
```

## Endpoints

| Método | Ruta              | Entrada / resultado                                                           |
| ------ | ----------------- | ----------------------------------------------------------------------------- |
| GET    | `/health`         | `{ "status": "ok", "service": "cotify-api" }`                                 |
| POST   | `/auth/register`  | `{name,email,password}` → 201 `{user,token}`                                  |
| POST   | `/auth/login`     | `{email,password}` → 200 `{user,token}`                                       |
| GET    | `/auth/me`        | `{id,name,email}` del usuario autenticado                                     |
| POST   | `/auth/password`  | `{currentPassword,password}` → `{ok:true}`; revoca tokens anteriores          |
| POST   | `/auth/logout`    | Cuerpo `{}` → `{ok:true}`; revoca tokens de la cuenta                         |
| GET    | `/quotes`         | `{quotes: Quote[]}` del propietario                                           |
| POST   | `/sync`           | `{changes: Quote[]}` → `{accepted,conflicts,quotes}`                          |
| GET    | `/dashboard`      | `{cost,profit,final,growth}` para emitidas del mes; `growth` puede ser `null` |
| GET    | `/quotes/:id/pdf` | Documento `application/pdf`, adjunto con el código de la cotización           |

Los endpoints bajo `/auth` tienen un límite de 60 solicitudes por ventana de 15 minutos. Las contraseñas admiten de 8 a 128 caracteres; el correo se normaliza a minúsculas.

## Modelo de cotización

Ejemplo de entrada para una nueva cotización:

```json
{
  "changes": [
    {
      "id": "identificador-local-unico",
      "code": "",
      "client": "Cliente de ejemplo",
      "title": "Mantenimiento",
      "phone": "",
      "description": "Revisión del equipo",
      "status": "Borrador",
      "items": [
        {
          "id": "item-unico",
          "name": "Material",
          "kind": "material",
          "quantity": 2,
          "unit": "ud",
          "costCents": 1200,
          "saleCents": 1500
        }
      ],
      "updatedAt": "2026-11-27T18:00:00.000Z",
      "revision": 0
    }
  ]
}
```

El servidor asigna `code`, fecha y revisión. `synced` es un indicador del cliente y de las respuestas; no sustituye la revisión para aceptar cambios. Estados de negocio permitidos: `Borrador`, `Emitida` y `Pendiente`. Tipos de ítem: `material` y `labor`. Una emitida requiere al menos un ítem.

| Validación                                 | Límite                                                      |
| ------------------------------------------ | ----------------------------------------------------------- |
| Cambios por `/sync`                        | 100                                                         |
| Ítems por cotización                       | 200                                                         |
| Cliente, trabajo, nombre/unidad/ID de ítem | Texto obligatorio, hasta 200 caracteres                     |
| Teléfono                                   | Hasta 40 caracteres                                         |
| Descripción                                | Hasta 2000 caracteres                                       |
| Código                                     | Hasta 60 caracteres                                         |
| Cantidad                                   | Finita, mayor a cero y hasta 1 000 000                      |
| Costo/venta unitarios                      | Enteros no negativos, hasta 1 000 000 000 centavos          |
| Extensión por línea                        | Costo o venta por cantidad hasta 1 000 000 000 000 centavos |
| Revisión                                   | Entero no negativo                                          |
| Fecha                                      | Fecha/hora ISO válida                                       |

La validación recorta espacios externos en los textos obligatorios. Para actualizar, conservar el ID y utilizar la última revisión recibida. Los conflictos se retornan en el cuerpo de una respuesta 200; el cliente debe inspeccionar `conflicts`, no asumir que todos los cambios se aceptaron.

## PDF

La API comprueba que el documento pertenezca a la cuenta y esté emitido. Después invoca el microservicio y entrega los bytes del PDF. El documento contiene importes de venta; los datos de costo y ganancia no se imprimen.

Servicio interno: `http://127.0.0.1:3002`.

| Método | Ruta      | Función                                                                           |
| ------ | --------- | --------------------------------------------------------------------------------- |
| GET    | `/health` | Estado `cotify-pdf`                                                               |
| POST   | `/render` | `{quote,technician}` → PDF; requiere `Authorization: Bearer <PDF_SERVICE_SECRET>` |

El secreto del microservicio se comparte exclusivamente con la API; no se configura en el cliente. La API limita a 15 segundos la espera de este servicio; el cliente maneja sus propios timeouts de solicitudes y descarga.

## Errores relevantes

| Estado | Caso                                                          |
| ------ | ------------------------------------------------------------- |
| 400    | Datos inválidos, JSON inválido o contraseña actual incorrecta |
| 401    | Acceso incorrecto, token ausente, expirado o revocado         |
| 404    | Cotización inexistente o ajena al usuario al solicitar PDF    |
| 409    | Correo ya registrado o cotización no emitida al solicitar PDF |
| 429    | Límite de solicitudes de autenticación                        |
| 503    | Servicio PDF no disponible                                    |
| 500    | Error no previsto                                             |

Los errores de la API usan `{error: string}` y, en validación, pueden incluir `details`. Las pantallas deben conservar los cambios locales ante un error de conexión. No registrar tokens ni secretos al reportar fallos.
