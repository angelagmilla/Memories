# Reporte 21 — Transcripción local desde imagen/captura o PDF para cancionero de guitarra y recuerdos

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`)  
**Versión:** `1.2.0` (Hito 21)

---

## 1. Objetivo del hito

Añadir un flujo de **transcripción 100 % local (desde imagen/captura de pantalla o archivo PDF)** que permita revisar y editar el texto obtenido antes de enviarlo al **Cancionero de guitarra** (letra, acordes o tablatura en cuadernos de «Quedadas o encuentros») o a un **nuevo recuerdo/día** en cualquiera de los 4 tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), manteniendo intactas todas las funcionalidades actuales y respetando estrictamente el control de costes de `AGENTS.md` (0 €, sin APIs externas de pago ni subidas a la nube).

---

## 2. Arquitectura y decisiones técnicas (0 € y privacidad local)

### 2.1. Motor de extracción y análisis local (`src/lib/transcriptionUtils.ts`)
- **Extracción local de texto en PDF (`extractTextFromPdfFile`):**
  - Lee el archivo localmente en memoria (`File.arrayBuffer()`, con límite preventivo de 12 MB para dispositivos móviles).
  - Descomprime streams `/FlateDecode` mediante la API estándar del navegador `DecompressionStream("deflate")` / `"deflate-raw"`, sin dependencias pesadas ni llamadas de red.
  - Interpreta tablas `/ToUnicode` (`beginbfchar`/`endbfchar` y `beginbfrange`/`endbfrange`) y bloques `BT…ET` (`Tj`, `TJ`, `'`, `"`, desplazamientos `Td`/`TD`/`T*`/`Tm`, escapes literales/octales y cadenas hexadecimales/UTF-16BE) conservando acentos y saltos de línea.
  - Manejo claro y transparente de casos límite: PDFs cifrados (`/Encrypt`), PDFs sin cabecera válida o PDFs escaneados compuestos solo de imágenes (mostrando aviso informativo y manteniendo la vista previa del PDF abierta para consulta o pegado).
- **Imágenes y capturas de pantalla (`extractTextFromImageFile`):**
  - Comprueba si el dispositivo expone la API local `TextDetector` (0 llamadas de red) y extrae texto automáticamente cuando está disponible.
  - Cuando el navegador no expone OCR local nativo, informa con total transparencia (sin engañar ni enviar fotos a APIs externas de pago) y ofrece **vista ampliable en paralelo**, botón táctil **Pegar** (ideal tras copiar texto con *Live Text* en iOS o *Google Lens* en Android) y **Dictar por voz** local (`SpeechRecognition` / `webkitSpeechRecognition` en `es-ES`).
- **Compatibilidad adicional con hojas de texto/ChordPro (`extractTextFromPlainFile`):**
  - También admite archivos `.txt`, `.md`, `.cho`, `.chordpro` y `.crd` de forma 100 % local.
- **Análisis estructurado automático:**
  - `parseTranscribedTextForSong`: detecta título, artista/estilo, tono/cejilla, ritmo/rasgueo, bloques de acordes y tablaturas ASCII de 6 cuerdas (`e|...|`..`E|...|`), directivas ChordPro (`{title:}`, `{artist:}`, `{capo:}`, `{key:}`) y letra limpia.
  - `parseTranscribedTextForEntry`: detecta título sugerido, fecha (`YYYY-MM-DD` o `DD/MM/YYYY`), hora (`HH:mm`), lugar (`Lugar:`/`Dirección:`), código de referencia (`Código:`/`Ref:`) y notas completas, permitiendo adjuntar opcionalmente la imagen seleccionada como fotografía del recuerdo.

### 2.2. Asistente táctil de transcripción (`src/components/TranscriptionModal.tsx`)
- Modal estilo *bottom-sheet* en móvil y diálogo amplio de dos columnas en tablet/escritorio (`overscroll-contain`, `safe-bottom`, campos `text-base sm:text-sm` para evitar zoom involuntario en iOS y botones `>= 44 × 44 px`).
- **Paso 1 (Archivo + transparencia):** botón **Elegir imagen o PDF**, etiqueta **«100 % local · 0 € · sin subir archivos a la nube»**, metadatos del archivo, avisos claros en caso de PDF escaneado o imagen sin OCR nativo, y vista previa visual (imagen con botón **Ampliar / Ajustar**, o visor PDF embebido con botón **Abrir PDF aparte** vía `Blob URL` compatible con Android/iOS).
- **Paso 2 (Editor revisable):** cuadro de texto editable amplio con barra de utilidades (**Pegar**, **Dictar** cuando el dispositivo lo soporta y conmutador **Tab / Mono** para alinear tablaturas de guitarra).
- **Paso 3 (Destino flexible):**
  - En cuadernos `quedada`: selector entre **Cancionero** y **Recuerdo / día**, con vista previa de los metadatos detectados y dos botones claros: **Revisar en ficha de canción** (pre-rellena `AddSongModal`) o **Guardar canción ahora** (guardado directo en 1 toque).
  - En todos los tipos de cuaderno: selector de fecha destino (con accesos rápidos a días existentes del cuaderno), casilla opcional para adjuntar la imagen al recuerdo (con límite seguro de 1,8 MB para proteger `localStorage`) y botones **Revisar en formulario de recuerdo** (pre-rellena `AddEntryModal`) o **Guardar recuerdo ahora**.
- Limpieza automática de `Blob URL` (`URL.revokeObjectURL`) y detención segura del micrófono al cerrar el modal.

### 2.3. Puntos de acceso e integración sin regresiones
- **Barra superior (`TravelDiaryApp.tsx`):** nuevo acceso directo táctil **Transcribir** disponible en todos los modos (preselecciona automáticamente *Cancionero* cuando se pulsa estando en la pestaña Cancionero de una quedada).
- **Cancionero de guitarra (`GuitarSongbookView.tsx`):** botón **Transcribir imagen / PDF** en la cabecera del cancionero y acceso dentro de `AddSongModal`, que ahora soporta `prefillDraft` para revisar cada campo antes de guardar.
- **Alta de recuerdos (`AddEntryModal.tsx`):** acceso **Transcribir imagen / PDF** dentro del formulario y soporte `prefillDraft` para pre-rellenar categoría, título, fecha, hora, lugar, código, foto y notas.
- **Persistencia local:** tanto las canciones como los recuerdos guardados se almacenan inmediatamente en `window.localStorage` (`diario-viajes:trips:v2`) y se incluyen automáticamente en las copias de seguridad locales JSON y en el Álbum PDF.

---

## 3. Verificaciones realizadas

- `npx.cmd tsc --noEmit` → **0 errores** (`TSC_EXIT:0`).
- `npx.cmd eslint src/ --quiet` → **0 errores** (`ESLINT_EXIT:0`).
- Verificada la convivencia sin regresiones con los 4 modos (`clasico`, `baby_trip`, `reto_personal`, `quedada`), la Wallet con PDFs y anclaje, recordatorios, epílogo, copia local JSON, Álbum PDF y compatibilidad táctil Android/iOS.
- Actualizada la documentación técnica en `FICHA_TECNICA.md` (versión `1.2.0`, sección 23).
