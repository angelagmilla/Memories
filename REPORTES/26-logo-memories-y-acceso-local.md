# Reporte 26 — Integración del logotipo «Memories» y acceso local con usuario y contraseña (0 €)

**Fecha:** 2026-11-30  
**Proyecto:** Memories — Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión resultante:** `1.5.0` (Hito 26)  
**Ámbito:** Móvil, tablet y web (base única Next.js/React preparada para Android e iOS con Capacitor)

---

## 1. Objetivo del hito

Integrar la identidad visual oficial **«Memories»** (logotipo estilo scrapbook vintage con cámara retro de 35 mm y sello postal) e implementar el **acceso local mediante usuario y contraseña (Opción A del Reporte 25: 0 € y 100 % offline)** respetando al 100 % los cuatro tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), todas las funcionalidades previas, el soporte bilingüe ES/EN, la estética scrapbook vintage, la ergonomía táctil móvil/tablet/web/Android/iOS, el blindaje de hidratación SSR/cliente y las reglas de `AGENTS.md`.

---

## 2. Logotipo oficial «Memories»

- **Archivo incorporado:** `public/images/memories-logo.png` (PNG 512×512 optimizado, recorte limpio en torno al sello postal perforado vintage con cámara analógica retro en cuero y latón, rosa de los vientos, matasellos y tipografía serif *«Memories»*).
- **Ubicaciones integradas:**
  1. **Pantalla de bienvenida y desbloqueo (`src/components/AuthGateScreen.tsx`):** emblema principal enmarcado sobre papel pergamino (`h-28 w-28 sm:h-32 sm:w-32`).
  2. **Cabecera principal sticky (`src/components/TravelDiaryApp.tsx`):** sustituye el icono genérico anterior por el logotipo `memories-logo.png` (`h-11 w-11`) con borde cromático adaptado al tipo de cuaderno activo y título **«Memories»**, manteniendo intactos los objetivos táctiles (`>= 42–44 px`) y evitando cualquier solapamiento en móvil.
  3. **Modal de cuenta y bloqueo (`src/components/AccountModal.tsx`):** miniatura de marca junto al título de cuenta local.
  4. **Metadatos e iconos de app (`src/app/layout.tsx` y `src/lib/i18n.tsx`):** `icons.icon` y `icons.apple` apuntan a `/images/memories-logo.png` y el título del documento se actualiza en ES/EN a *«Memories · Diario de Viajes y Álbum Scrapbook»* / *«Memories · Travel Diary & Vintage Scrapbook»*.

---

## 3. Acceso local mediante usuario y contraseña (0 € · 100 % offline)

### 3.1 Seguridad criptográfica y arquitectura (`src/lib/localAuth.ts`)
- **Derivación segura con Web Crypto API:** utiliza `window.crypto.subtle` con **`PBKDF2-SHA256` a 210.000 iteraciones** y un **salt criptográfico aleatorio de 16 bytes** por usuario, generando un verificador de 256 bits que se valida mediante comparación en tiempo constante (`constantTimeEqual`).
- **Cero contraseñas en texto plano:** la contraseña jamás se almacena en `localStorage`, `sessionStorage`, código fuente ni copias de seguridad JSON. Bajo la clave dedicada `diario-viajes:auth:v1` solo se guarda el nombre de usuario normalizado, el salt y el verificador derivado.
- **Protección contra intentos repetidos:** tras 5 fallos consecutivos se activa una pausa breve de 15 segundos con aviso claro en pantalla.
- **Gestión de sesión por pestaña:** el estado desbloqueado se guarda con un marcador ligero (`diario-viajes:auth-session:v1` en `sessionStorage`, sin contraseñas ni hashes), de modo que recargar la pestaña mantiene la sesión activa mientras cerrar el navegador/app o pulsar **Bloquear** exige volver a autenticarse.
- **Interfaz extensible:** se expone `AuthAdapter` para facilitar en el futuro un adaptador cloud opcional si el usuario lo aprueba más adelante.

### 3.2 Contexto seguro en hidratación (`src/lib/authContext.tsx`)
- `AuthProvider` y el hook `useAuth()` arrancan siempre en estado determinista `"checking"` durante SSR y primer render cliente, leyendo `localStorage` y `sessionStorage` únicamente dentro de `useEffect` (0 *hydration mismatches*).
- Acciones completas: `setupAccount`, `signIn`, `lockNow`, `changePassword`, `disableProtection` y `skipInitialSetup`.

### 3.3 Pantalla de bienvenida/desbloqueo y modal de cuenta (`AuthGateScreen.tsx`, `AccountModal.tsx`, `TravelDiaryApp.tsx`)
- **Puerta de acceso bilingüe (`AuthGateScreen.tsx`):**
  - Integra selector **`ES | EN`** desde el primer segundo y estética scrapbook vintage coherente.
  - Detecta automáticamente si ya existen cuadernos en `localStorage` (`diario-viajes:trips:v2` o `diario-viajes:trip:v1`) e informa al usuario de que **se conservarán 100 % intactos** al crear su usuario y contraseña.
  - Ofrece opción secundaria no intrusiva (*«Entrar sin contraseña por ahora»*) para quien prefiera activarla después desde la cabecera.
  - Inputs diseñados para Android e iOS: `text-base sm:text-sm` (≥ 16 px en móvil para evitar auto-zoom de Safari iOS), `min-h-[46px]`, `autoComplete="username"` / `"new-password"` / `"current-password"`, botón táctil mostrar/ocultar contraseña y respeto a `safe-top`/`safe-bottom`.
- **Ocultación total mientras está bloqueado (incluyendo impresión/PDF):**
  - En `TravelDiaryApp.tsx`, `TravelDiaryAuthGate` **no monta `<TravelDiaryAppInner />` en el DOM** mientras `status` sea `"checking"`, `"onboarding"` o `"locked"`.
  - Si alguien invoca imprimir (`Ctrl+P`) con el cuaderno bloqueado, `@media print` oculta el formulario (`.no-print`) y muestra únicamente un aviso neutro de cuaderno bloqueado sin filtrar ningún recuerdo, foto, vacuna ni pase de Wallet.
- **Botón compacto en cabecera y `AccountModal.tsx`:**
  - Botón táctil (`min-h-[42px] min-w-[42px]`) con icono de escudo verde cuando la protección está activa o candado cuando está abierta.
  - Permite **Bloquear cuaderno ahora** en un toque, **Cambiar contraseña**, **Activar o desactivar protección** (confirmando clave actual y conservando los cuadernos) y abrir la **Copia local JSON** (que permanece 100 % limpia de credenciales y retrocompatible).

---

## 4. Verificaciones realizadas

- **TypeScript estricto (`npx tsc --noEmit`):** `TSC_EXIT:0` (0 errores).
- **ESLint (`npx eslint src/ --quiet`):** `ESLINT_EXIT:0` (0 errores).
- **Compilación en vivo Next.js (`npm run dev` en `http://localhost:3000`):** compilación limpia sin errores ni advertencias de hidratación.
- **Integridad de modos y funciones previas:** intactos los 4 tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), estética scrapbook vintage, cápsula del día, sellos de ambiente, modo lectura, cajón *Para la próxima*, epílogo, copia local JSON, anclaje de pases/avisos, PDFs en Wallet, recordatorios, transcripción local, gastos compartidos, cancionero de guitarra, soporte bilingüe ES/EN y Álbum PDF imprimible.
- **Coste operativo:** 0 € (100 % local, sin APIs ni servicios externos).

---

## 5. Documentación actualizada

- Ficha técnica actualizada a la versión `1.5.0` en `FICHA_TECNICA.md` (árbol de archivos actualizado y nueva sección 27).
- Reporte guardado en `REPORTES/26-logo-memories-y-acceso-local.md` y en `C:\Users\angela\Desktop\Reportes\26-logo-memories-y-acceso-local.md`.
