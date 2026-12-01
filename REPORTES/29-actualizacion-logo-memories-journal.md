# Reporte 29 — Actualización del logotipo oficial «Memories Journal» (sello redondo terracota)

**Fecha:** 2026-12-01  
**Proyecto:** Memories — Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión resultante:** `1.5.1` (Hito 29)  
**Ámbito:** Móvil, tablet, web y Álbum imprimible / PDF (base única preparada para Vercel y Capacitor)

---

## 1. Objetivo del hito

Sustituir el logotipo anterior (`public/images/memories-logo.png`) por el nuevo logotipo oficial elegido por la usuaria (`Gemini_Generated_Image_azjmssazjmssazjm.jpeg`): **sello redondo dentado en terracota** sobre papel artesanal con maleta vintage, cámara retro, cinta verde salvia **«EST. 2024»** y el texto **«MEMORIES JOURNAL»**, garantizando nitidez, proporción exacta sin recortes ni deformaciones en todos los tamaños (móvil, tablet, escritorio y PDF) y manteniendo intactas todas las funcionalidades actuales.

---

## 2. Procesamiento del activo y limpieza de referencias

- **Origen procesado:** `C:\Users\angela\Downloads\Gemini_Generated_Image_azjmssazjmssazjm.jpeg` (`2048×2048 px`).
- **Archivo final optimizado:** `public/images/memories-logo.jpg` (`768×768 px`, calidad JPEG 92, ~160 KB).
  - Se aplicó un recorte cuadrado centrado sobre el sello redondo terracota (62 % central) para eliminar el fondo de escritorio circundante y conservar un margen limpio de papel artesanal alrededor de todos los dientes del sello.
- **Limpieza:** se eliminó el archivo antiguo `public/images/memories-logo.png` y se comprobó mediante búsqueda en todo `src/`:
  - Referencias antiguas (`memories-logo.png`): **0**.
  - Referencias activas (`memories-logo.jpg`): **7**.

---

## 3. Ubicaciones actualizadas

Todas las vistas emplean `aspect-square rounded-full object-contain` para preservar la proporción 1:1 del sello redondo sin cortes ni deformaciones:

1. **Iconos de navegador y acceso directo móvil (`src/app/layout.tsx`):** `icons.icon` y `icons.apple` apuntando a `/images/memories-logo.jpg`.
2. **Pantalla de bienvenida y desbloqueo (`src/components/AuthGateScreen.tsx`):** sello principal centrado (`h-28 w-28 sm:h-36 sm:w-36`) sobre marco redondo cálido (`bg-[#F5ECE0]`).
3. **Cabecera principal sticky (`src/components/TravelDiaryApp.tsx`):** emblema circular (`h-11 w-11`) con borde cromático suave según el modo activo, respetando los objetivos táctiles (`>= 44 px`).
4. **Modal de cuenta local y bloqueo (`src/components/AccountModal.tsx`):** miniatura redonda (`h-12 w-12`) en la cabecera del modal.
5. **Portada del Álbum imprimible / PDF (`src/components/PrintableAlbumView.tsx`):** sello **«Memories Journal»** en la portada (página 1) adaptado a los 3 estilos (`scrapbook`: `h-20 w-20 sm:h-24 sm:w-24`, `editorial`: `h-16 w-16 sm:h-20 sm:w-20`, `minimalista`: `h-14 w-14 sm:h-16 sm:w-16`).
6. **Portada del Modo lectura / álbum abierto (`src/components/ReadingModeModal.tsx`):** emblema redondo centrado (`h-20 w-20 sm:h-24 sm:w-24`) encabezando la portada del cuaderno.

---

## 4. Verificaciones obligatorias (`AGENTS.md`)

- **Referencias rotas:** `OLD_REFS:0`, `NEW_REFS:7`.
- **TypeScript estricto (`npx tsc --noEmit`):** `TSC_EXIT:0` (0 errores).
- **ESLint (`npx eslint src/ --quiet`):** `ESLINT_EXIT:0` (0 errores).
- **Build de producción y exportación estática (`npm run build`):** `BUILD_EXIT:0` (`✓ Compiled successfully in 5.9s`, `✓ Generating static pages (4/4)`, `✓ Exporting (2/2)` en `out/` incluyendo `out/images/memories-logo.jpg`).
- **Integridad de funciones previas:** intactos los 4 tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), estética scrapbook vintage, acceso local con Web Crypto (`PBKDF2` a 0 €), Wallet con PDFs y anclaje, recordatorios, mapa de ruta, direcciones, gastos compartidos, cancionero, transcripción local, cápsula del día, sellos de ambiente, modo lectura, cajón *Para la próxima*, epílogo, soporte bilingüe ES/EN, copias locales JSON y Álbum PDF.

---

## 5. Documentación actualizada

- Ficha técnica actualizada a la versión `1.5.1` en `FICHA_TECNICA.md` (árbol de archivos actualizado y sección 30).
- Reporte guardado en `REPORTES/29-actualizacion-logo-memories-journal.md` y en `C:\Users\angela\Desktop\Reportes\29-actualizacion-logo-memories-journal.md`.
