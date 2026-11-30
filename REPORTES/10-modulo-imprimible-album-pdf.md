# Reporte 10 — Módulo «Imprimible / Álbum personalizable» (Impresión y PDF)

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`)

---

## 1. Resumen de cambios

- **Configuración imprimible (`src/types/travel.ts`):** añadidos `AlbumPrintStyle` (`"scrapbook" | "editorial" | "minimalista"`), `AlbumContentMode` (`"todo" | "fotos_notas"`) y `PrintableAlbumConfig` en `Trip.printConfig` (persistido localmente con retrocompatibilidad).
- **Vista previa y personalización (`src/components/PrintableAlbumView.tsx`):**
  - Edición de título, subtítulo/dedicatoria y selección de foto de portada entre las fotos del cuaderno (o portada sin foto).
  - Modos **«Todo el cuaderno»** y **«Solo fotos y notas (Regalo)»** con ocultamiento automático de códigos de reserva, localizadores, pases de Wallet y recordatorios, además de controles finos para lugares y horas.
  - 3 estilos visuales: **Scrapbook vintage**, **Editorial / Clásico** y **Minimalista limpio**.
- **Impresión / PDF limpio (`src/app/globals.css`, `src/components/TravelDiaryApp.tsx`):** nueva pestaña táctil **«Álbum PDF»**, botón **«Imprimir / PDF»** (`window.print()`) y reglas `@media print` (`.no-print`, `.print-page-break`, `.print-avoid-break`, `print-color-adjust: exact`).

---

## 2. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado (`GET / 200`) | **0** |
