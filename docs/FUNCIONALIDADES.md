# Funcionalidades y uso

## Estado de la versión

Versión 1.0.0, entrega local de Android. La web utiliza los mismos componentes React Native y facilita la revisión. Todos los usuarios nuevos y cotizaciones nuevas comienzan vacíos. La semilla de demostración está desactivada por defecto.

## Pantallas

| Pantalla          | Uso                                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Acceso y registro | Crear cuenta o iniciar sesión; campos sin credenciales precargadas                                                |
| Inicio            | Precio final, costo de insumos y ganancia de cotizaciones emitidas del mes; trabajo reciente y acción de creación |
| Cotizaciones      | Historial propio, búsqueda por cliente/trabajo, filtros de todas/borradores/emitidas                              |
| Datos del trabajo | Cliente y trabajo obligatorios; teléfono y descripción opcionales                                                 |
| Ítems             | Insumos y mano de obra; agregar, editar y eliminar líneas                                                         |
| Resumen           | Costos y ventas de insumos, venta de mano de obra, ganancia neta y precio final                                   |
| PDF listo         | Vista previa basada en los datos emitidos; descarga y compartición                                                |
| Perfil            | Datos de la sesión, estado de sincronización, contraseña, documentos y cierre de sesión                           |
| Sin conexión      | Explicación del modo offline y cambios pendientes                                                                 |
| Documentos        | PDF guardados en el dispositivo; en web se informa la ubicación de descargas del navegador                        |

El menú inferior incluye **Inicio, Cotizaciones, Nueva y Perfil**, con íconos Feather, etiquetas y selección activa azul. Se respetan las áreas seguras del sistema. El splash permanece mientras cargan las fuentes y se restaura la sesión.

## Crear una cotización

1. Entrar con una cuenta o registrarse con nombre, correo y contraseña de al menos ocho caracteres.
2. Seleccionar **Nueva** o la acción de crear desde Inicio.
3. Escribir cliente y nombre del trabajo; continuar a ítems.
4. Agregar insumos y/o mano de obra con nombre, unidad, cantidad, costo unitario y precio de venta unitario.
5. Opcionalmente, indicar **Ganancia sobre costo (%)** y pulsar **Aplicar porcentaje**. El precio de venta sigue siendo editable.
6. Revisar el resumen y pulsar **Generar cotización PDF**.
7. Descargar el documento o abrir el selector para compartirlo. La app no envía mensajes automáticamente a un cliente.

Al editar los datos válidos o ítems se actualiza el borrador local; la app guarda antes de transmitir. Los campos incompletos del formulario se conservan en la caché como borrador en curso. La opción **Nueva** inicia otra cotización; los trabajos válidos anteriores se recuperan desde el listado.

## Importes

- Moneda: dólares estadounidenses, mostrados con dos decimales.
- Los precios se almacenan en centavos enteros; las cantidades admiten fracciones.
- Cada línea se calcula con aritmética decimal y se redondea al centavo; después se suman sus líneas.
- Ganancia de un ítem: importe de venta menos importe de costo.
- Porcentaje mostrado/aplicado: ganancia **sobre el costo**, no margen sobre el precio de venta.
- Si no existe costo, la ganancia monetaria se muestra sin dividir por cero.

```text
Costo de insumos = suma de costos de los materiales
Venta de insumos = suma de ventas de los materiales
Mano de obra = suma de ventas de los servicios
Ganancia neta = venta de insumos + mano de obra − costo de insumos − costo de mano de obra
Precio final = venta de insumos + mano de obra
```

Ejemplo: costo unitario $12.00 con 25% sobre costo produce venta unitaria $15.00. Para dos unidades: costo $24.00, venta $30.00, ganancia $6.00. Un costo de $0.25 por 0.58 unidades se redondea a $0.15.

No se han implementado IVA, descuentos, inventario, facturación fiscal, cobros ni contabilidad. El dashboard muestra importes de cotizaciones emitidas; no certifica pagos recibidos.

## Offline y estados

El estado de negocio (`Borrador`, `Emitida` o `Pendiente`) es diferente al indicador de sincronización (`synced`) y a la revisión (`revision`). Una cotización puede estar emitida localmente y pendiente de envío al servidor. El listado identifica cambios pendientes y el perfil muestra cuántos faltan por sincronizar.

Con una sesión ya iniciada se puede continuar trabajando sin conexión. Se conserva el formulario al recargar/reabrir, y se sincroniza al recuperar conectividad, al iniciar, al regresar al primer plano y cada 15 segundos con la app activa. Se envían hasta 100 cambios por ciclo. Si hay un conflicto entre dispositivos, se conserva el servidor y una copia local como nuevo borrador; se informa al usuario.

El registro, el primer acceso y la generación de un PDF nuevo requieren conexión con la API local. Los PDF descargados antes se pueden compartir desde el dispositivo sin regenerarlos. No hay sincronización mientras la app está totalmente cerrada.

## PDF y privacidad

El documento comercial presenta cliente, trabajo, líneas de venta y total; no expone los costos internos ni la ganancia del técnico. El código comercial se asigna al sincronizar con el servidor. Los PDF se guardan en una carpeta privada por usuario en Android. La web usa la descarga del navegador y no enumera ese directorio.

## Seguridad y límites

La API identifica al usuario mediante JWT y consulta las cotizaciones usando su propietario. Las contraseñas se almacenan como hashes bcrypt. En Android el token usa SecureStore y los datos de trabajo usan AsyncStorage en el almacenamiento de la app. En web el token se guarda en `sessionStorage` y la caché en el almacenamiento del navegador. Separación por cuenta no equivale a cifrado adicional de toda la caché.

Cambiar la contraseña o cerrar sesión revoca los tokens de esa cuenta en el servidor. La comunicación HTTP está habilitada para esta entrega local. La base de datos actual conserva la cuenta personal y las cuentas de prueba de sesiones anteriores; una instalación limpia no recibe esos registros por defecto.

Los límites de entrada y payload se detallan en [API](API.md). Las cotizaciones se pueden eliminar desde **Revisar cotización** (se descarta el borrador local si nunca se sincronizó, o se marca como eliminada y se propaga al servidor). No hay recuperación por correo, roles administrativos ni despliegue cloud en esta versión.
