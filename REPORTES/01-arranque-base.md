# Reporte 01 — Arranque y base del proyecto

- **Fecha:** 2026-11-29
- **Carpeta del proyecto:** `diario-viajes` (`C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`)
- **Alcance:** Paso 1 — Creación de reglas (`AGENTS.md`), inicialización de la base web táctil y adaptable a móvil/tablet/web preparada para Capacitor, verificación obligatoria y documentación inicial (`REPORTES/01-arranque-base.md` y `FICHA_TECNICA.md`).

---

## 1. Hitos completados

1. **Gobernanza y reglas fijas (`AGENTS.md`):**
   - Creado `AGENTS.md` en la raíz con las 6 reglas obligatorias: radiografía previa en solo lectura, respeto a zonas protegidas, control de costes sin llamadas extra a servicios de pago, gestión segura de secretos con `.env.example` (y exclusión de `.env*` en `.gitignore`), verificación obligatoria (`npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores) y mantenimiento de `REPORTES/` y `FICHA_TECNICA.md`.
2. **Base de código único (Next.js + React + TypeScript + Tailwind CSS + preparación Capacitor):**
   - Configurado `next.config.ts` con `output: "export"`, `trailingSlash: true` e `images.unoptimized: true` para generar la carpeta estática `out/`.
   - Configurado `capacitor.config.ts` (`appId: "com.diarioviajes.app"`, `webDir: "out"`, `contentInset: "automatic"` en iOS y `androidScheme: "https"` en Android) junto a `@capacitor/core` y `@capacitor/cli`.
   - Añadidas utilidades CSS `safe-top` / `safe-bottom` y `viewportFit: "cover"` para dispositivos con notch y barra gestual.
3. **Interfaz táctil inicial con viaje de ejemplo y modal:**
   - **Viaje de ejemplo precargado:** *Escapada a Lisboa y Sintra* (3 días, 9 elementos repartidos entre las 6 categorías).
   - **Cronología agrupada por día:** ordenación automática por fecha y hora, salto rápido por días, filtros táctiles por categoría, borrado de entradas y persistencia local en `localStorage` (sin servicios externos de pago) con botón de restauración del ejemplo.
   - **Modal / hoja inferior adaptable (`AddEntryModal`):** selector táctil para las 6 categorías (`vuelo`, `alojamiento`, `restaurante`, `actividad`, `foto`, `nota`), campos contextuales de código de reserva y carga local de fotografía desde el dispositivo (`FileReader`), validación y cierre con `Escape` o fondo.
   - **Recursos locales sin coste:** ilustraciones SVG locales en `public/images/` para las entradas de foto de ejemplo, funcionando 100 % offline.

---

## 2. Entorno preparado

- Instalado **Node.js LTS v26.13.1** (con `npm 11.20.0`) mediante `winget` (`OpenJS.NodeJS.LTS`), ya que el equipo no disponía previamente de Node.js.
- Instaladas las dependencias del proyecto con `npm install` (249 paquetes).
- Nota para Windows PowerShell: si la política de ejecución bloquea los shims `.ps1`, pueden invocarse `npm.cmd` y `npx.cmd` directamente (o ejecutar los comandos desde una terminal tras reiniciar la sesión para cargar `C:\Program Files\nodejs` en el `PATH`).

---

## 3. Resultados de verificación obligatoria

| Comando | Estado | Errores | Notas |
| --- | --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** | Comprobado antes y después de `next build` (`strict: true`). |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** | Reglas de TypeScript, React Hooks y Next.js sobre `src/`. |
| `npm run build` (comprobación adicional de exportación estática) | Aprobado (código `0`) | **0** | Exportación estática generada en `out/` lista para `cap sync`. |

---

## 4. Próximos pasos sugeridos (fuera de esta tanda)

- Gestión de múltiples viajes (crear, editar y alternar entre viajes).
- Edición de entradas existentes y vista dedicada de galería/álbum fotográfico.
- Persistencia ampliada para imágenes grandes (IndexedDB / Filesystem de Capacitor) antes de generar las plataformas nativas `android/` e `ios/`.
