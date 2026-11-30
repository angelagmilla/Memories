# Reporte 23 — Mejoras de experiencia y encanto: Cápsula del día, sellos de ambiente/emoción, modo lectura y cajón «Para la próxima»

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`)  
**Versión:** `1.3.0` (Hito 23)

---

## 1. Objetivo del hito

Añadir cuatro mejoras transversales de experiencia y encanto artesanal disponibles en los cuatro tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), 100 % en local (0 € de coste, sin llamadas externas), con retrocompatibilidad sobre datos existentes en `localStorage` y cuidando la ergonomía táctil en móvil, tablet, web, Android e iOS:
1. **Cápsula o detalle del día** (visible en diario, modo lectura y opcionalmente en el Álbum PDF).
2. **Sellos y retazos artesanales de ambiente o emoción** en los recuerdos.
3. **Modo lectura / álbum abierto** inmersivo y sin distracciones.
4. **Cajón «Para la próxima»** para ideas, lugares y planes pendientes.

---

## 2. Funcionalidades implementadas

### 2.1. Cápsula o detalle del día (`DayCapsuleCard.tsx`, `PrintableAlbumView.tsx`)
- Añadido el modelo `DayCapsule` (`highlight?`, `quoteOrSong?`, `moodNote?`, `updatedAt?`) y el mapa opcional `Trip.dayCapsules?: Record<string, DayCapsule>` indexado por fecha (`YYYY-MM-DD`).
- Bajo cada encabezado de jornada en la cronología aparece de forma discreta el acceso **«Añadir cápsula del día»** o, cuando tiene contenido, una tarjeta cálida tipo cinta/pergamino con el momento favorito, la frase o canción del día y el ambiente, con edición y borrado rápidos.
- En `PrintableAlbumView.tsx` se añade la casilla opcional **«Incluir cápsulas del día»** (`includeDayCapsules`, activa por defecto cuando existen cápsulas) adaptada a los tres estilos de impresión (`scrapbook`, `editorial` y `minimalista`).

### 2.2. Sellos y retazos de ambiente o emoción (`AtmosphereStamp.tsx`, `AddEntryModal.tsx`, `EntryCard.tsx`, `PrintableAlbumView.tsx`)
- Definido `AtmosphereTag` con 8 matices artesanales 100 % locales (`sol`, `lluvia`, `atardecer`, `risas`, `relax`, `descubrimiento`, `magia`, `gastronomia`) y paletas vintage de alto contraste.
- Seleccionables al crear un recuerdo en `AddEntryModal` y editables con un toque en cualquier tarjeta ya creada mediante el botón **«+ Ambiente / Sellos»** de `EntryCard`.
- Mostrados con armonía tanto en la cronología como en el **Modo lectura** y en los 3 estilos del **Álbum PDF**.

### 2.3. Modo lectura / álbum abierto (`ReadingModeModal.tsx`)
- Nueva vista inmersiva a pantalla completa sin botones de borrado ni controles de edición, accesible desde la barra superior (**Leer álbum**) y desde la propia portada (**Modo lectura**).
- Permite alternar entre **Páginas** (Portada → cada Jornada con su Cápsula y recuerdos → Epílogo, navegable mediante botones táctiles `>= 44 px`, índice inferior de páginas y teclas `←`/`→`/`Esc`) y **Lectura continua**.
- Incluye selector de tamaño de lectura (`A-` / `A+`), `overscroll-contain` y respeto a `safe-top` / `safe-bottom`.

### 2.4. Cajón «Para la próxima» (`NextTimeDrawerCard.tsx`)
- Nuevo modelo `NextTimeIdea` (`id`, `text`, `category: "lugar" | "plan" | "idea" | "pendiente"`, `note?`, `done`, `createdAt`) guardado en `Trip.nextTimeIdeas` 100 % en local y respaldado automáticamente en copias JSON (`backupUtils.ts`).
- Tarjeta artesanal ubicada al cierre de la cronología (justo encima del Epílogo) con alta rápida táctil, nota breve opcional, filtros (`Todas`, `Pendientes`, `Hechas`), marcado de estado en un toque (`44 × 44 px`) y borrado limpio.
- Incorporados ejemplos iniciales en `SAMPLE_TRIP` y `SAMPLE_MEETUP_TRIP` con migración retrocompatible (`seededCharmPack`) que enriquece los cuadernos precargados sin sobrescribir cambios del usuario.

---

## 3. Verificaciones realizadas

- `npx.cmd tsc --noEmit` → **0 errores** (`TSC_EXIT:0`).
- `npx.cmd eslint src/ --quiet` → **0 errores** (`ESLINT_EXIT:0`).
- Verificada la integridad de los 4 tipos de cuaderno, la Wallet con PDFs y anclaje, recordatorios, transcripción local, gastos compartidos, epílogo, copia de seguridad JSON, Álbum PDF y compatibilidad táctil Android/iOS.
- Actualizada la documentación técnica en `FICHA_TECNICA.md` (versión `1.3.0`, sección 24).
