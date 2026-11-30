# Reporte 20 — Cuarto tipo de cuaderno: «Quedadas o encuentros», reparto de compras y cancionero para guitarra

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`)  
**Versión:** `1.1.0` (Hito 20)

---

## 1. Objetivo del hito

Incorporar un **cuarto tipo de cuaderno — «Quedadas o encuentros» (`quedada`)** pensado para reuniones con amigos, comidas, cenas, escapadas de grupo o celebraciones, manteniendo intactos los tres modos existentes (`clasico`, `baby_trip`, `reto_personal`) y todas las funcionalidades ya implementadas (estética scrapbook vintage, Wallet con PDFs y anclaje, recordatorios, epílogo, copia de seguridad JSON local, Álbum PDF, compatibilidad táctil Android/iOS/Capacitor y persistencia 100 % local sin costes extra).

---

## 2. Funcionalidades implementadas

### 2.1. Cuarto modo «Quedadas o encuentros» en el selector y estética scrapbook
- **Modelo de dominio (`src/types/travel.ts`):**
  - Ampliado `TripKind` a `"clasico" | "baby_trip" | "reto_personal" | "quedada"`.
  - Añadido descriptor en `TRIP_KINDS`, sugerencias de momentos (`MEETUP_STAGE_SUGGESTIONS`), etiquetas contextuales en `MEETUP_CATEGORY_OVERRIDES` (*Llegada / Plan*, *Casa / Sitio*, *Comida / Barra*, *Sobremesa / Plan*, *Foto grupo*, *Anécdota*) y `MEETUP_WALLET_OVERRIDES` (*Acceso / Ruta*, *Plan / Ticket*, *Reserva casa*).
  - Nuevas interfaces `MeetupContribution`, `NewMeetupContributionInput`, `MEETUP_CONTRIBUTION_CATEGORIES`, `GuitarSong` y `NewGuitarSongInput`, más campos opcionales `meetupContributions?` y `guitarSongs?` en `Trip` e `includeSongbook?` / `includeMeetupList?` en `PrintableAlbumConfig`.
- **Selector de cuadernos y modales (`TripConfigModal.tsx`, `AddEntryModal.tsx`, `TripEpilogueCard.tsx`):**
  - Reorganizado el selector de tipo de cuaderno a una cuadrícula táctil `2 × 2` (`sm:grid-cols-2`) con identidad cálida terracota/ámbar para **Quedada**, subtítulos contextuales y plantilla inicial sugerida (punto de encuentro, reserva en Wallet, aviso, 3 compras iniciales y 1 canción de ejemplo).
  - Detección automática de asistentes al crear una quedada (separando nombres escritos en el campo *Grupo / asistentes*, p. ej. *«Ángela, Marcos, Lucía y Dani»*).
- **Sellos e ilustraciones 100 % locales (`CategoryBadge.tsx`, `ScrapbookArt.tsx`):**
  - Iconografía adaptada para `quedada` y dos nuevos dibujos SVG artesanales sin dependencias externas (`meetup_guitar` y `meetup_toast`), además de matasellos temáticos (`ENCUENTRO`, `CASA`, `BRINDIS`, `GUITARRA`, `GRUPO`, `QUEDADA`).
- **Cuaderno de ejemplo y retrocompatibilidad (`sampleTrip.ts`, `TravelDiaryApp.tsx`):**
  - Añadido `SAMPLE_MEETUP_TRIP` (*«Quedada en la sierra · Barbacoa y guitarras»*) con 5 momentos, pase de casa rural en Wallet, aviso, 4 asistentes, 6 aportaciones repartidas en las 4 categorías y 3 canciones completas con acordes y tablaturas de 6 cuerdas.
  - Migración automática retrocompatible (`seededMeetupSample`) en `diario-viajes:trips:v2`: los usuarios que ya tenían cuadernos guardados reciben el cuaderno de ejemplo una sola vez sin perder ninguno de sus datos previos.

### 2.2. Organización de quién compra qué y aportaciones (`src/components/MeetupChecklistView.tsx`)
- Pestaña exclusiva **Compras** (con contador `listos/total`) y tarjeta de acceso rápido en el panel lateral de escritorio, visible únicamente en cuadernos `quedada`.
- **Gestión de asistentes:** chips táctiles por persona con su recuento (`listos/asignados`), toque para filtrar rápidamente qué lleva cada persona, alta rápida y borrado seguro (desasignando sus ítems sin romper nada).
- **Gestión completa de aportaciones:** crear, editar (`AddContributionModal`), eliminar, marcar `Pendiente ↔ Listo` en un solo toque (`44 × 44 px`), barra visual de progreso y filtros combinables por **estado** (*Todos / Pendientes / Listos*), **categoría** (*Comida*, *Bebida*, *Hielo y menaje*, *Extras / Postre*) y **responsable** (incluyendo *Sin asignar*).
- Campos prácticos opcionales: cantidad, coste aproximado y nota breve.

### 2.3. Cancionero para guitarra offline (`src/components/GuitarSongbookView.tsx`)
- Pestaña exclusiva **Cancionero** (con contador de canciones) y acceso rápido lateral, visible únicamente en cuadernos `quedada`.
- **Alta, edición, borrado y búsqueda local instantánea:** filtra por título, artista/estilo, tono/cejilla, ritmo, acordes o letra sin conexión a internet.
- **Asistente de tablatura:** botón **«Insertar plantilla tab 6 cuerdas»** dentro de `AddSongModal` que añade un pentagrama ASCII `e|...|`..`E|...|` listo para rellenar desde móvil o tablet.
- **Modo lectura guitarra (cómodo para tocar en vivo):**
  - Selector de tamaño de texto (`A-` / `A+`) para leer sin forzar la vista sobre una mesa o atril.
  - Banda destacada con **Tono / Cejilla** y **Ritmo / rasgueo**.
  - Conmutador rápido de vista (*Acordes + letra*, *Solo tablatura / acordes*, *Solo letra*).
  - Bloque monoespaciado (`font-mono`) con desplazamiento horizontal limpio para que las tablaturas de 6 cuerdas no se descuadren en pantallas estrechas.
  - Resaltado automático de acordes entre corchetes (p. ej. `[Am]`, `[G]`, `[D7]`) sobre la letra.
  - Barra inferior fija (`safe-bottom`) con botones táctiles **Anterior**, **Editar** y **Siguiente** para pasar de canción cómodamente.

### 2.4. Coherencia con el Álbum PDF y persistencia local (`PrintableAlbumView.tsx`, `backupUtils.ts`)
- Opciones específicas en el panel del Álbum PDF cuando el cuaderno es `quedada`:
  - **Incluir cancionero de guitarra** (`includeSongbook`, activado por defecto): renderiza un capítulo de cancionero con tarjetas `.print-avoid-break`, tono/cejilla, ritmo, tablatura monoespaciada y letra en los 3 estilos (`scrapbook`, `editorial`, `minimalista`).
  - **Incluir lista de compras y aportaciones** (`includeMeetupList`, desactivado por defecto y bloqueado automáticamente en modo regalo `hideSensitiveData`): permite incluir un anexo organizativo para copias internas del grupo.
- **Copia de seguridad local JSON:** tanto `meetupContributions` como `guitarSongs` y `participants` se exportan y restauran automáticamente mediante `backupUtils.ts` y `normalizeTrip`.

---

## 3. Ergonomía táctil y compatibilidad móvil / tablet / Android / iOS

- Todos los botones interactivos, checkboxes de compra, controles del lector de guitarra y cierres de modal respetan objetivos táctiles mínimos de `>= 44 × 44 px`.
- Los campos de formulario y buscadores utilizan `text-base sm:text-sm` para evitar zoom involuntario en iOS Safari y WebViews de Capacitor.
- Los modales emplean `overscroll-contain` y `safe-bottom` para un desplazamiento limpio en pantallas con muesca o barra gestual.
- El botón principal de cabecera y el botón flotante móvil (FAB) se adaptan contextualmente a la pestaña activa (**Añadir momento**, **Añadir compra**, **Añadir canción**).

---

## 4. Verificaciones realizadas

- `npx.cmd tsc --noEmit` → **0 errores** (`TSC_EXIT:0`).
- `npx.cmd eslint src/ --quiet` → **0 errores** (`ESLINT_EXIT:0`).
- Comprobado que los 3 modos anteriores (`clasico`, `baby_trip`, `reto_personal`), la hidratación segura, los adjuntos PDF de la Wallet, el anclaje, el epílogo y la copia de seguridad local permanecen intactos.
- Actualizada la documentación técnica en `FICHA_TECNICA.md` (versión `1.1.0`, sección 22).
