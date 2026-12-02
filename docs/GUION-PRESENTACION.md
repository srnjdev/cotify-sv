# Guion de presentación — Cotify SV (DAM235, 3–5 min)

**Integrantes:** Diego Alexander Cruz Cabrera (CC23090) y Sergio Norberto Ramírez Juaréz (RJ23001)
**Nota:** cámara activada, todos presentes. Repartirse el guion entre los dos (Diego: entorno/UI/registro; Sergio: CRUD/sync).

---

## 0:00 – 0:30 · Apertura (objetivo)
> "Cotify SV es una app móvil para técnicos de mantenimiento que automatiza el presupuesto: costos de insumos, márgenes de ganancia y generación de cotizaciones PDF, con trabajo sin conexión y sincronización en la nube."

- Muestra la app abriéndose en el **emulador** (y menciona que también corre en el **teléfono físico**).
- Backend desplegado en **AWS Elastic Beanstalk** (API + microservicio PDF + SQLite).

## 0:30 – 1:00 · Criterio 1 — Equipo y entorno (5%)
| Dato | Valor |
|---|---|
| Equipo | MacBook Pro (Apple M4 Pro), 24 GB RAM, 460 GB, macOS 27 |
| IDE | VS Code + TypeScript |
| Stack | React Native / Expo, Node 24, API Express |

- Muestra el **IDE abierto** con la estructura (`mobile/src`, `server`, `pdf-service`, `shared`).

## 1:00 – 1:20 · Criterio 3 — Colaboración (10%)
> "Usamos Git para el trabajo colaborativo."

- En terminal: `git log --oneline` (muestra el historial de commits) y `git branch`.
- (Si aplica) menciona branches por feature.

## 1:20 – 2:00 · Criterio 4 — UI's (15%)
- Recorre las **4 pestañas**: Inicio (dashboard), Cotizaciones (lista + búsqueda + filtros), Nueva (creación en 3 pasos) y Perfil.
- Muestra el **formulario en 3 pasos**: Datos → Ítems (insumos + mano de obra) → Resumen.
- Destaca: el **teclado ya no tapa los campos** y la contraseña tiene **ojito** para ver/ocultar.

## 2:00 – 2:30 · Criterio 5 — Registro y login guardado (15%)
- Regístrate (o inicia sesión) con una cuenta.
- **Cierra la app por completo y reábrica** → sigue logueado (sesión persistida con SecureStore + JWT).
- Muestra el cambio de contraseña en Perfil.

## 2:30 – 3:15 · Criterio 6 — CRUD completo (25%)
> "Las entidades principales son **cotización** e **ítem**."

- **Crear**: nueva cotización con cliente, insumos y mano de obra.
- **Leer**: aparece en el listado con búsqueda/filtros.
- **Actualizar**: edita un ítem (costo/venta) o los datos; se recalcula el total.
- **Eliminar**: elimina la cotización (confirmación) → desaparece del listado y del servidor.

## 3:15 – 4:15 · Criterio 7 — Sync local ↔ nube (15%) ⭐
> "La parte clave: trabajo sin internet y sincronización automática."

1. **Modo avión** en el emulador/teléfono.
2. Crea una cotización **offline** → la app la guarda localmente (estado "Pendiente").
3. **Sale del modo avión** → espera un par de segundos → estado "Sincronizado".
4. **Demuestra la nube**: en otra ventana, SSH a AWS y muestra la BD:
   ```bash
   ssh -i cotify-key.pem ec2-user@<IP> "sudo docker exec $(docker ps -q | head -1) node --input-type=module -e \"import {DatabaseSync} from 'node:sqlite'; console.log(new DatabaseSync('/app/data/cotify.sqlite').prepare('SELECT title,revision,deleted FROM quotes').all())\""
   ```
   → se ve la cotización recién creada en el SQLite de la nube.

## 4:15 – 4:45 · Cierre
- Resumen: cálculo exacto, PDF comercial, aislamiento por usuario, CRUD completo, offline + sync en nube.
- "El código fuente está en el ZIP subido a Campus y el repositorio en Git."

---

## Checklist previo
- [ ] APK instalado en el **teléfono físico** (criterio 2).
- [ ] ZIP del código subido a Campus.
- [ ] Cámara encendida, ambos presentes.
- [ ] Servicios AWS **levantados** (verificar `http://cotify-env.eba-cbxpzzgd.us-east-2.elasticbeanstalk.com/health`).
- [ ] Ensayar el tiempo (¡no pasar de 5 min!).
