# Reporte 12 — Imprescindibles y direcciones (Viaje clásico)

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`)

---

## 1. Resumen de cambios

- **Modelo de datos y ejemplos (`src/types/travel.ts`, `src/data/sampleTrip.ts`):**
  - Nuevos tipos `EssentialCategory` (`cafe`, `restaurante`, `mirador`, `tienda`, `rincon`), `TravelEssential`, `NewEssentialInput` y catálogo `ESSENTIAL_CATEGORIES`.
  - Campos opcionales y retrocompatibles `Trip.essentials` y `PrintableAlbumConfig.includeEssentials`, más 4 imprescindibles precargados en *Escapada a Lisboa y Sintra*.
- **Interfaz táctil scrapbook (`src/components/EssentialsView.tsx`, `src/components/AddEssentialModal.tsx`):**
  - Libreta local de imprescindibles y direcciones con búsqueda instantánea, filtros por categoría y *«Para repetir»*, copia rápida de dirección, alternancia en un toque de favorito, edición/eliminación y enlace directo al día o recuerdo del diario.
  - Modal / bottom-sheet para añadir y editar direcciones con vínculo opcional a recuerdo o día del viaje.
- **Exclusivo de «Viaje clásico» y Álbum PDF (`src/components/TravelDiaryApp.tsx`, `src/components/PrintableAlbumView.tsx`):**
  - Pestaña táctil **«Direcciones»** y acceso lateral visibles solo cuando `trip.kind === "clasico"`, manteniendo intactos **Baby trip** y **Retos personales**.
  - Opción **«Incluir imprescindibles y direcciones»** en el módulo imprimible / PDF de viajes clásicos, adaptada a los 3 estilos (*Scrapbook vintage*, *Editorial* y *Minimalista*).

---

## 2. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado (`GET / 200`) | **0** |
