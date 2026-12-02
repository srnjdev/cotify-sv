# Estado final local del Entregable 2

Actualizado:28/11/2026. Sustituye el punto de continuación16/50.

- 50 casos ejecutados y aprobados según sus criterios funcionales. No se han antedatado nuevas evidencias: E01 del27/11, complemento de splash E02 del28/11.
- Revisión técnica de los registros, trazas y capturas: Codex,28/11. No se atribuye una revisión humana a Diego ni a Sergio.
- DEF-001 abierto, Baja/P3: lectura de importes extremos en tarjetas. No afecta el cálculo verificado; asociado a TC-025/030/049. No hay defectos críticos ni altos registrados.
- Pruebas del repositorio:23 aprobadas; tipos y lint correctos. Log fechado del cierre en evidencias/entorno/.
- Único dispositivo: emulador Android15/API35; TC-048 cubre densidades320/420 del mismo AVD. No cubre teléfono físico, otro Android ni cloud.

## Entrega

El paquete local está en ../paquetes/Entregable_2_Cotify_GT02_CC23090_RJ23001.zip. Extraerlo completo para abrir index.html y conservar los enlaces relativos del Excel. La carpeta local de trabajo no debe subirse directamente porque contiene sesion.local.json privado. El ZIP usa una lista permitida de archivos y lo excluye.

Sergio subirá la carpeta extraída a Drive y enviará el correo. Ver ENTREGA_DRIVE.md: añadir enlace real, habilitar lectura para la docente y probar acceso. Este paso externo no se da por realizado. No hay enlace ni correo docente confirmado.

## Conservación y reproducción

Fuente del producto: commit1364cfcffd84a0507a2e777fbe34f18750d24e7e; APK1.0.0 con huella en analisis/entorno/base.json. No se modificó el producto durante el cierre. La base QA sigue separada de la personal en data/entregable2-qa.sqlite.

Los scripts auxiliares permanecen en suite/ejecucion/ en el workspace, fuera del paquete académico. Para repetir pruebas, consultar su código y la documentación del proyecto, activar la API QA aislada y usar exclusivamente cuentas sintéticas. No ejecutar pruebas contra la cuenta personal. Para regenerar matriz, usar cerrar-matriz.mjs con el runtime artifact-tool de Codex, pasando la raíz absoluta del proyecto; para informe e índices, usar generar-informe.py y cerrar-entrega.py. Luego ejecutar validar-y-empaquetar.py. No usar el generador openpyxl antiguo: el builder artifact-tool mantiene las métricas como fórmulas y el formato validado.
