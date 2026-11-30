# Reporte 17 — Gastos compartidos tipo «Tricount» y liquidación («Viaje clásico»)

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`)

---

## 1. Resumen de cambios

- **Modelo y cálculo determinista (`src/types/travel.ts`, `src/lib/expenseCalculator.ts`, `src/data/sampleTrip.ts`):**
  - Nuevos tipos opcionales y retrocompatibles `TripParticipant` y `SharedExpense`, cálculo exacto en céntimos por divisa, balance por participante y liquidación mínima sin llamadas externas, más datos iniciales en `SAMPLE_TRIP`.
- **Gestión táctil tipo Tricount (`AddExpenseModal.tsx`, `ExpensesView.tsx`, `TravelDiaryApp.tsx`):**
  - Pestaña exclusiva **«Gastos»** y tarjeta lateral en viajes clásicos para gestionar participantes, crear/editar/eliminar gastos (reparto a partes iguales o seleccionados), filtrar por categoría/pagador y copiar el resumen de liquidación.
- **Álbum PDF (`src/components/PrintableAlbumView.tsx`):**
  - Control exclusivo de viaje clásico **«Incluir resumen de cuentas»** desactivado por defecto y oculto automáticamente en modo regalo, manteniendo intactos **Baby trip** y **Retos personales**.

---

## 2. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado (798 módulos, `GET / 200`) | **0** |
