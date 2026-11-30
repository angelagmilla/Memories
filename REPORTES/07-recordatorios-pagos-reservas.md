# Reporte 07 — Recordatorios personalizables de pagos previos y reservas

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`)

---

## 1. Resumen de cambios

- **Modelo de Recordatorios (`src/types/travel.ts`, `src/data/sampleTrip.ts`):** añadidos `ReminderType` (`"pago" | "reserva" | "pago_reserva"`), `ReminderStatus`, `ReminderTimingState`, `TravelReminder`, `NewReminderInput`, `Trip.reminders` y 3 recordatorios de ejemplo (vencido, próximo y completado).
- **Base de notificaciones locales (`src/lib/localNotifications.ts`):** evaluación temporal post-hidratación (`nowMs` solo en cliente), textos relativos, soporte opcional de `window.Notification` y generador de payloads compatibles con `@capacitor/local-notifications` sin dependencias ni costes extra.
- **Interfaz táctil (`src/components/RemindersView.tsx`, `src/components/AddReminderModal.tsx`):** apartado propio de Avisos con filtros (`Todos`, `Vencidos`, `Próximos`, `Pendientes`, `Hechos`), diferenciación visual clara por estado, creación/edición, cambio rápido pendiente/hecho y enlaces directos a la Wallet y al diario.
- **Avisos in-app e integración con Wallet (`src/components/TravelDiaryApp.tsx`, `src/components/WalletView.tsx`, `src/components/WalletPassViewerModal.tsx`):** banner visual in-app para avisos vencidos/próximos, creación de recordatorios directamente desde tarjetas y vista ampliada de la Wallet, y carga retrocompatible en `localStorage`.

---

## 2. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado | **0** |
