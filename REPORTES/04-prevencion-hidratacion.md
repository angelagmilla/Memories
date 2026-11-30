# Reporte 04 — Revisión y prevención de avisos/errores de hidratación

- **Fecha:** 2026-11-30
- **Carpeta del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`
- **Vista previa activa:** `http://localhost:3000` (red local: `http://192.168.1.38:3000`, recompilado en vivo con `GET / 200`)

---

## 1. Radiografía previa y correcciones aplicadas

- **`src/app/layout.tsx`:** añadido `suppressHydrationWarning` en `<html>` y `<body>` para evitar falsos avisos por atributos inyectados por extensiones del navegador antes de hidratar React.
- **`src/lib/dateUtils.ts`:** reemplazado `Intl.DateTimeFormat` y fecha local por cálculo UTC puro (`Date.UTC`) con tablas explícitas en español (`WEEKDAYS_ES`, `MONTHS_LONG_ES`, `MONTHS_SHORT_ES`) para garantizar salida idéntica entre Node.js (SSR) y cualquier navegador o WebView.
- **Comprobación de componentes:** verificado que `localStorage` solo se lee en `useEffect`, `Date.now()`/`Math.random()` solo se usan en manejadores de eventos y el árbol HTML no presenta anidaciones inválidas.

---

## 2. Cómo probar sin interferencias de extensiones

1. Abrir una ventana privada/incógnito (`Ctrl + Shift + N` en Chrome/Edge/Opera o `Ctrl + Shift + P` en Firefox).
2. Entrar en `http://localhost:3000`, abrir la consola (`F12`) y recargar con `Ctrl + Shift + R`.
3. Verificar que no existen errores ni avisos de hidratación en consola.

---

## 3. Verificación obligatoria

| Comando | Estado | Errores |
| --- | --- | --- |
| `npx tsc --noEmit` | Aprobado (código `0`) | **0** |
| `npx eslint src/ --quiet` | Aprobado (código `0`) | **0** |
| Recarga en vivo `npm run dev` | Aprobado (`GET / 200`) | **0** |
