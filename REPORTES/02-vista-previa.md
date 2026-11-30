# Reporte 02 — Vista previa en desarrollo y regla permanente de reportes

- **Fecha:** 2026-11-29
- **Espacio de trabajo del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Estado del servidor de desarrollo:** Activo (`npm run dev`, Next.js `15.5.29`, listo en `2.7s`)

---

## 1. Dirección local exacta para abrir en el navegador

- **En este equipo (navegador local):** `http://localhost:3000`
- **Desde móvil o tablet en la misma red Wi-Fi:** `http://192.168.1.38:3000`

> El servidor se ha iniciado en segundo plano fuera del entorno aislado para que sea accesible directamente desde tu navegador y dispositivos en red local.

---

## 2. Espacio de trabajo activo

- Se ha fijado `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes` como carpeta activa del proyecto en `AGENTS.md` y en `FICHA_TECNICA.md`, y todos los comandos se ejecutan sobre esta ruta.
- **Nota sobre la interfaz de Antigravity:** el selector visual de *Active Workspace* en la ventana del IDE no puede cambiarse automáticamente mediante herramientas del agente; si en la barra superior de Antigravity aún aparece sin workspace seleccionado, abre directamente la carpeta `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes` desde el selector de workspace.

---

## 3. Actualización permanente de `AGENTS.md`

Se ha añadido la **Regla 7** en `AGENTS.md`:

- Guardar siempre un reporte completo en Markdown dentro de `C:\Users\angela\Desktop\Reportes` (empezando por `02-vista-previa.md`), además de actualizar `REPORTES/` dentro del proyecto y `FICHA_TECNICA.md`.
- Responder en el chat únicamente con una frase breve confirmando que la tarea y el reporte en `C:\Users\angela\Desktop\Reportes` están listos.

---

## 4. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |

---

## 5. Archivos actualizados en esta tanda

- `AGENTS.md`
- `FICHA_TECNICA.md`
- `REPORTES/02-vista-previa.md`
- `C:\Users\angela\Desktop\Reportes\02-vista-previa.md`
