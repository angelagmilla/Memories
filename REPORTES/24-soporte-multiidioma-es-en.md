# Reporte 24 — Soporte multiidioma bilingüe (Español `es` e Inglés `en`)

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión resultante:** `1.4.0` (Hito 24)  
**Ámbito:** Móvil, tablet y web (base única React/Next.js preparada para Android e iOS con Capacitor)

---

## 1. Objetivo del hito

Incorporar soporte multiidioma nativo y ligero en toda la aplicación comenzando por **Español (`es`)** e **Inglés (`en`)**, con un selector de idioma táctil, visible y persistente en dispositivo (`localStorage`), manteniendo intactos los cuatro tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), la estética scrapbook vintage, la privacidad local a 0 € sin APIs externas, la retrocompatibilidad de datos previos y la protección total contra errores de hidratación SSR/cliente.

---

## 2. Arquitectura y decisiones técnicas

### 2.1 Contexto de idioma 100 % local y seguro en hidratación (`src/lib/i18n.tsx`)
- Se creó `LocaleProvider` y el hook `useLocale()` exponiendo `{ locale, isEn, setLocale, t }`.
- **Persistencia local:** la preferencia del usuario se guarda en `localStorage` bajo la clave dedicada `diario-viajes:locale:v1`, completamente independiente de los cuadernos almacenados (`diario-viajes:trips:v1`) para garantizar 100 % de retrocompatibilidad sin migraciones destructivas.
- **Blindaje SSR / hidratación:** el estado inicial durante el renderizado inicial coincide siempre con el servidor (`"es"`) y la lectura de `localStorage` ocurre únicamente tras el montaje (`useEffect`), evitando cualquier *hydration mismatch*. Al cambiar de idioma se actualizan automáticamente `document.documentElement.lang` (`"es"` / `"en"`) y `document.title`.
- **Localizadores de metadatos sin romper el contrato de datos:** las claves internas del modelo (`clasico`, `baby_trip`, `reto_personal`, `quedada`, categorías, tipos de pase, tipos de recordatorio, sellos de ambiente, categorías de imprescindibles, gastos y compras) permanecen intactas para no romper copias de seguridad JSON ni registros guardados; las etiquetas visibles se traducen en capa de presentación mediante:
  - `localizeTripKindMeta`
  - `localizeCategoryMeta`
  - `localizeWalletPassMeta`
  - `localizeReminderTypeMeta`
  - `localizeEssentialCategoryMeta`
  - `localizeExpenseCategoryMeta`
  - `localizeMeetupContributionCategoryMeta`
  - `localizeAtmosphereTagMeta`
  - `localizeNextTimeCategoryMeta`

### 2.2 Formateo de fechas determinista bilingüe (`src/lib/dateUtils.ts`)
- Se ampliaron `formatLongDate`, `formatShortDate`, `formatDateRange` y `groupEntriesByDay` con el parámetro opcional `locale: AppLocale = "es"`.
- Mantienen cálculo 100 % determinista en UTC con tablas explícitas de meses y días en español e inglés (sin depender de `Intl` / ICU del sistema), garantizando idéntica salida en Windows, Android, iOS y navegadores web.

---

## 3. Cobertura de interfaz y componentes actualizados

1. **Selector de idioma y contenedor principal (`TravelDiaryApp.tsx`):**
   - Selector táctil compacto **`ES | EN`** (`min-h-[42px]`, con `role="group"` y `aria-pressed`) integrado en la cabecera principal sin solapamientos en móvil, tablet ni escritorio.
   - Traducción completa de cabecera, portada de cuaderno, selector de cuadernos, barra de accesos anclados, pestañas dinámicas por modo, barra lateral, filtros, encabezados de jornada y estados vacíos.
2. **Componentes del diario y mejoras de encanto:**
   - `CategoryBadge.tsx`, `AtmosphereStamp.tsx`, `DayCapsuleCard.tsx`, `NextTimeDrawerCard.tsx`, `TripEpilogueCard.tsx`, `EntryCard.tsx`.
3. **Modales principales y modo lectura:**
   - `TripConfigModal.tsx`, `ReadingModeModal.tsx`, `AddEntryModal.tsx`, `TranscriptionModal.tsx`, `BackupModal.tsx`.
4. **Wallet offline y Recordatorios:**
   - `WalletView.tsx`, `WalletPassViewerModal.tsx`, `AddWalletPassModal.tsx`, `RemindersView.tsx` (incluidos estados `OVERDUE`/`UPCOMING`/`PENDING`/`DONE`), `AddReminderModal.tsx`.
5. **Vistas específicas de los 4 modos:**
   - **Viaje clásico:** `ClassicRouteMapView.tsx` (incluyendo leyenda SVG y paradas), `EssentialsView.tsx`, `AddEssentialModal.tsx`.
   - **Gastos compartidos (Viaje clásico + Quedadas):** `ExpensesView.tsx`, `AddExpenseModal.tsx`.
   - **Baby trip:** `BabyMilestonesView.tsx`, `AddBabyHealthModal.tsx` (vacunas y episodios de salud).
   - **Retos personales:** `ChallengeProgressView.tsx`.
   - **Quedadas o encuentros:** `MeetupChecklistView.tsx` (lista de compras y modal de aportación), `GuitarSongbookView.tsx` (cancionero, modo lectura guitarra y modal de canción).
6. **Álbum imprimible / PDF (`PrintableAlbumView.tsx`):**
   - Estudio de configuración completo (portada, modo contenido/regalo, todas las casillas por modo, 3 estilos visuales) y encabezados, fechas, categorías y capítulos del documento imprimible adaptados al idioma activo.

---

## 4. Verificaciones realizadas

- **TypeScript estricto (`npx tsc --noEmit`):** `TSC_EXIT:0` (0 errores).
- **ESLint (`npx eslint src/ --quiet`):** `ESLINT_EXIT:0` (0 errores).
- **Compilación en vivo Next.js (`npm run dev` en `http://localhost:3000`):** compilación limpia de los 900 módulos sin advertencias ni errores de compilación.
- **Integridad de modos y funciones previas:** intactos los 4 modos de cuaderno, estética scrapbook vintage, cápsula del día, sellos de ambiente, modo lectura, cajón *Para la próxima*, epílogo, copia de seguridad JSON local, anclaje de pases/avisos, PDFs en Wallet, recordatorios, transcripción local, gastos compartidos, cancionero de guitarra y Álbum PDF imprimible.
- **Coste operativo:** 0 € (100 % local, sin llamadas a red ni servicios de traducción externos).

---

## 5. Documentación actualizada

- Ficha técnica actualizada a la versión `1.4.0` en `FICHA_TECNICA.md` (árbol de archivos con `src/lib/i18n.tsx` y nueva sección 25).
- Reporte guardado en `REPORTES/24-soporte-multiidioma-es-en.md` y en `C:\Users\angela\Desktop\Reportes\24-soporte-multiidioma-es-en.md`.
