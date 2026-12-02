# Ajuste de alcance antes de ejecutar

El 27/11/2026 Sergio autorizó ejecutar todo con el emulador Android. TC-048 se modifica antes de su ejecución: sustituye el teléfono físico por dos configuraciones de densidad del mismo AVD. No se presenta como cobertura de otro dispositivo, Android ni teléfono real.

Los casos de API siguen siendo pruebas complementarias del mismo backend local utilizado por Android. No se usa navegador. La base QA está aislada en data/entregable2-qa.sqlite; los datos de la cuenta personal no forman parte de la suite.

Ejecución real: Codex con automatización ADB/UIAutomator y cliente HTTP. Diego y Sergio permanecen como autores y responsables propuestos, sin atribuirles ejecuciones ni revisiones que no hayan realizado. Revisión humana y compartición con docente pendientes al cerrar la ejecución automatizada.
