# Reporte 16 — Enlaces «Cómo llegar» en lugares de «Viaje clásico»

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`)

---

## 1. Resumen de cambios

- **Generación local sin APIs (`src/lib/mapLinks.ts`, `src/types/travel.ts`):**
  - Nuevas utilidades `buildDirectionsUrl` y `sanitizeCustomDirectionsUrl` que generan enlaces estándar de indicaciones a partir del lugar/dirección o validan un enlace personalizado opcional (`directionsUrl?`), sin llamadas externas ni costes.
- **Acción táctil en viaje clásico (`EntryCard.tsx`, `ClassicRouteMapView.tsx`, `EssentialsView.tsx`, `AddEntryModal.tsx`, `AddEssentialModal.tsx`, `TravelDiaryApp.tsx`):**
  - Botón/enlace táctil **«Cómo llegar»** visible en recuerdos del diario, paradas del mapa y fichas de *Imprescindibles y direcciones* exclusivamente cuando `trip.kind === "clasico"`, con alta y edición opcional de enlace personalizado.
- **Álbum PDF (`src/components/PrintableAlbumView.tsx`):**
  - Control exclusivo de viaje clásico **«Incluir enlaces "Cómo llegar"»** desactivado por defecto y oculto automáticamente en modo regalo, manteniendo intactos **Baby trip** y **Retos personales**.

---

## 2. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado (780 módulos) | **0** |
