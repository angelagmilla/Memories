# Reporte 22 — Gastos compartidos tipo «Tricount» y participantes sincronizados en «Quedadas o encuentros»

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`)  
**Versión:** `1.2.1` (Hito 22)

---

## 1. Objetivo del hito

Habilitar la función completa de **gastos compartidos tipo «Tricount» y liquidación sencilla** (ya operativa en `clasico`) dentro de los cuadernos de tipo **«Quedadas o encuentros» (`quedada`)**, reutilizando limpiamente la calculadora en céntimos y los componentes existentes, sincronizando el listado de amigos entre **Compras** y **Gastos** (alta, edición de nombre y borrado protegido), incorporando gastos de ejemplo con migración retrocompatible y manteniendo intactos todos los modos y funcionalidades anteriores.

---

## 2. Cambios realizados

### 2.1. Acceso en quedadas y reutilización de la lógica (`src/components/TravelDiaryApp.tsx`)
- Introducido el flag unificado `supportsSharedExpenses = isClassicTrip || isMeetupTrip` para habilitar la pestaña **Gastos** (con contador de gastos) y la vista `ExpensesView` en ambos modos sin duplicar código.
- Ajustada la barra de pestañas en `quedada` a la parrilla equilibrada de 7 secciones (`Encuentro`, `Gastos`, `Compras`, `Cancionero`, `Wallet`, `Avisos`, `Álbum PDF`) y añadido el acceso rápido **Gastos compartidos** en la columna lateral de escritorio junto a *Quién compra qué* y *Cancionero guitarra*.
- Mantenida la seguridad de navegación al cambiar de cuaderno o de tipo de cuaderno (`handleSelectTrip` / `handleSaveTripConfig`), conservando la vista `gastos` solo en `clasico` y `quedada`.
- Añadido `handleRenameParticipant` y el conjunto calculado `expenseLockedParticipantIds` para mantener sincronizados los participantes entre **Compras** y **Gastos**.

### 2.2. Sincronización y edición táctil de participantes (`ExpensesView.tsx` y `MeetupChecklistView.tsx`)
- **`ExpensesView.tsx`:**
  - Acepta `tripKind?` para adaptar encabezados y textos al modo `quedada` (*«Gastos compartidos de la quedada»*, *«Asistentes · Sincronizados con la pestaña Compras»*).
  - Acepta `onRenameParticipant` para renombrar cualquier participante en línea (con validación anti-duplicados) y actualiza todos los chips y formularios de participantes a objetivos táctiles `>= 44 px` y `text-base sm:text-xs` (sin zoom involuntario en iOS).
- **`MeetupChecklistView.tsx`:**
  - Acepta `onRenameParticipant` para editar nombres de amigos directamente desde la pestaña **Compras** y reflejar el cambio al instante en **Gastos** y **Compras**.
  - Acepta `lockedParticipantIds` para impedir el borrado accidental de un asistente mientras figure como pagador o participante en algún gasto compartido, mostrando un aviso claro en pantalla.

### 2.3. Datos de ejemplo, migración retrocompatible y Álbum PDF (`sampleTrip.ts`, `TravelDiaryApp.tsx`, `PrintableAlbumView.tsx`)
- **`SAMPLE_MEETUP_TRIP` (`src/data/sampleTrip.ts`):** añadidos 4 gastos compartidos realistas (Casa Rural El Pinar 260 €, barbacoa 42 €, bebidas 34 €, hielo/carbón/peaje 22 €) repartidos entre los 4 amigos del encuentro (*Ángela*, *Marcos*, *Lucía* y *Dani*).
- **Migración retrocompatible (`seededMeetupExpenses` en `localStorage`):** los usuarios que ya tenían el cuaderno de ejemplo de quedada guardado en `diario-viajes:trips:v2` antes de este hito reciben los 4 gastos de ejemplo una única vez si su lista de gastos estaba vacía, sin sobrescribir ningún cambio propio.
- **Álbum PDF (`src/components/PrintableAlbumView.tsx`):** habilitado `supportsSharedExpenses` y añadida la casilla **«Incluir resumen de cuentas»** en el panel de opciones de `quedada` (desactivada por defecto y bloqueada/oculta automáticamente en modo regalo `hideSensitiveData`), reutilizando el mismo bloque imprimible en los 3 estilos (`scrapbook`, `editorial`, `minimalista`).

---

## 3. Verificaciones realizadas

- `npx.cmd tsc --noEmit` → **0 errores** (`TSC_EXIT:0`).
- `npx.cmd eslint src/ --quiet` → **0 errores** (`ESLINT_EXIT:0`).
- Comprobado que todas las funciones previas (4 tipos de cuaderno, Compras, Cancionero, Transcripción local, Wallet con PDFs y anclaje, recordatorios, epílogo, copia de seguridad JSON y Álbum PDF) permanecen intactas.
- Actualizada la documentación técnica en `FICHA_TECNICA.md` (versión `1.2.1`).
