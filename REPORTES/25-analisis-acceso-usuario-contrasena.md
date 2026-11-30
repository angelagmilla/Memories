# Reporte 25 — Radiografía previa (solo lectura): Acceso mediante usuario y contraseña

**Fecha:** 2026-11-30  
**Proyecto:** Diario y Álbum de Recuerdos de Viaje (`diario-viajes`)  
**Versión actual analizada:** `1.4.0` (Hito 24 — Soporte multiidioma ES/EN)  
**Tipo de tarea:** Análisis arquitectónico y de impacto en modo **solo lectura** (sin modificar ningún archivo de código fuente)

---

## 1. Resumen ejecutivo

La aplicación funciona actualmente como una **SPA estática 100 % local** (`Next.js 15` con `output: "export"` en `next.config.ts`), preparada para empaquetarse en **Android e iOS con Capacitor** (`webDir: "out"`, `androidScheme: "https"` en `capacitor.config.ts`), sin backend ni llamadas de red y con toda la información persistida en `localStorage`.

Incorporar acceso mediante **usuario y contraseña** es perfectamente viable **sin tocar la lógica interna** de los 4 tipos de cuaderno (`clasico`, `baby_trip`, `reto_personal`, `quedada`), la estética scrapbook vintage, la Wallet con PDFs y anclaje, los recordatorios, la cápsula del día, los sellos de ambiente, el modo lectura, el cajón *Para la próxima*, el epílogo, la copia local JSON, el soporte bilingüe ES/EN ni el Álbum PDF.

Sin embargo, el diseño técnico cambia sustancialmente según se elija:
- **Opción A — Acceso / bloqueo local en el dispositivo (0 €, 100 % offline):** recomendada como primer hito alineado con `AGENTS.md` (coste 0 €, sin servicios externos, compatibilidad inmediata en web/Android/iOS).
- **Opción B — Autenticación con cuentas en la nube (por ejemplo, Supabase Auth + sincronización):** necesaria únicamente si se desea iniciar sesión desde varios dispositivos con la misma cuenta y recuperar contraseñas por correo, lo cual requiere aprobación explícita de servicio externo y configuración de variables en `.env.local` (documentadas solo en `.env.example`).

---

## 2. Radiografía de archivos y flujos actuales afectados

### 2.1 Punto de entrada y árbol de proveedores
- `src/app/layout.tsx`: layout raíz minimalista (`lang="es"`, `viewportFit="cover"`, `themeColor="#F3EADC"`). No necesita cambios salvo que se eleve `LocaleProvider` allí; mantener los proveedores en cliente evita problemas con `output: "export"`.
- `src/app/page.tsx`: renderiza directamente `<TravelDiaryApp />`.
- `src/components/TravelDiaryApp.tsx` (líneas 699–705): actualmente envuelve `<TravelDiaryAppInner />` dentro de `<LocaleProvider>`.
  - **Encaje limpio:** insertar un `<AuthProvider>` / `<AuthGate>` **dentro de `<LocaleProvider>` y envolviendo a `<TravelDiaryAppInner />`**.
  - Ventaja clave: la pantalla de inicio de sesión o bloqueo hereda el selector **ES | EN** y la estética scrapbook vintage desde el primer instante, y `<TravelDiaryAppInner />` ni siquiera monta sus efectos ni expone datos privados del diario mientras la sesión esté bloqueada.

### 2.2 Almacenamiento local, hidratación y migraciones
Actualmente existen tres claves en `localStorage`:
| Clave `localStorage` | Archivo | Contenido |
| --- | --- | --- |
| `diario-viajes:trips:v2` | `src/components/TravelDiaryApp.tsx` | `PersistedTripsState` (`activeTripId`, `trips[]`, flags de siembra `seeded*`) |
| `diario-viajes:trip:v1` | `src/components/TravelDiaryApp.tsx` | Formato legado de un solo viaje (migración automática) |
| `diario-viajes:locale:v1` | `src/lib/i18n.tsx` | Idioma activo (`"es"` o `"en"`) |

**Impactos concretos en este flujo:**
1. **Blindaje de hidratación SSR/cliente:** al igual que `LocaleProvider` y `nowMs` en `TravelDiaryApp.tsx`, el estado inicial de autenticación durante SSR y primer render cliente debe ser determinista (estado neutro de carga/comprobación) y leer `localStorage` / `sessionStorage` únicamente dentro de `useEffect`, evitando cualquier *hydration mismatch*.
2. **Aislamiento del almacenamiento por usuario (si hay varios perfiles locales o cambio de cuenta):** `STORAGE_TRIPS_KEY` pasaría a resolverse a través de un *storage adapter* parametrizado por `accountId` (por ejemplo, `diario-viajes:u:<id>:trips:v2`), conservando un migrador automático de `diario-viajes:trips:v2` y `diario-viajes:trip:v1` para que ningún usuario actual pierda un solo dato.
3. **Cuota de almacenamiento móvil (`storageQuotaWarning`):** en `TravelDiaryApp.tsx` ya se captura `QuotaExceededError` al guardar fotos/PDFs en Base64. Si en modo local se añade cifrado opcional (`AES-GCM`), el overhead en Base64 es de ~33 %, por lo que conviene avisar con claridad o evaluar `IndexedDB` si el volumen crece.
4. **Reset de ejemplos (`handleResetSample`):** deberá resetear únicamente los cuadernos del usuario activo y **nunca borrar la configuración de acceso ni credenciales** de la cuenta.

### 2.3 Cabecera táctil y ergonomía (móvil, tablet y web)
- En `src/components/TravelDiaryApp.tsx` (líneas 2128–2260), la barra superior *sticky* ya aloja: marca/subtítulo + `ES | EN` + *Leer álbum* + *Transcribir* + *Copia local* + *Restaurar ejemplos* + botón de acción principal (`sm:inline-flex`).
- **Riesgo detectado:** en móviles estrechos (`360–390 px`), añadir otro botón ancho provocaría desbordamiento horizontal o reduciría objetivos táctiles por debajo de `44 px`.
- **Solución recomendada:** añadir un único botón compacto de **Cuenta / Candado** (`min-h-[42px] min-w-[42px]`) que abra un modal táctil (*bottom-sheet* en móvil, centrado en tablet/web) para bloquear sesión al instante, ver el usuario activo, cambiar contraseña o activar/desactivar el acceso protegido.

### 2.4 Vista previa, impresión y Álbum PDF (`PrintableAlbumView.tsx` y `globals.css`)
- `src/app/globals.css` usa `.no-print` dentro de `@media print` para ocultar cabecera, pestañas y controles y dejar solo `#printable-album-sheet`.
- **Impactos clave:**
  1. La pantalla de login/bloqueo, modales de cuenta y cualquier aviso de sesión deben llevar siempre `no-print`.
  2. Si el cuaderno está bloqueado (`isLocked === true`), `<TravelDiaryAppInner />` **no debe estar montado en el DOM** (ni oculto con CSS), impidiendo así que un `Ctrl+P` / menú imprimir del navegador o una inspección del DOM muestre recuerdos, fotos, vacunas o pases de Wallet sin autenticarse.

### 2.5 Copias de seguridad locales (`src/lib/backupUtils.ts` y `BackupModal.tsx`)
- El sobre `LocalBackupEnvelope` (`schema: "diario-viajes-backup"`, `version: 1`) exporta únicamente `{ activeTripId, trips }`.
- **Regla de diseño:** mantener `LocalBackupEnvelope` **libre de credenciales, hashes, salts o tokens**. De este modo:
  - Las copias JSON previas siguen siendo 100 % importables sin cambios.
  - Compartir o archivar un backup no expone jamás la contraseña del usuario.
  - En `BackupModal.tsx` se añadirá únicamente una nota clara indicando que la copia contiene los cuadernos en texto JSON (sin contraseña) para que el usuario la guarde en un lugar seguro.

### 2.6 Compatibilidad estática Next.js (`output: "export"`) y Capacitor (Android / iOS)
- `next.config.ts` fija `output: "export"`. Esto **descarta** API Routes (`/api/*`), Server Actions y Next.js Middleware (`middleware.ts`).
- Toda lógica de autenticación debe ejecutarse en cliente:
  - En **Opción A (local):** `window.crypto.subtle` (Web Crypto API) funciona de forma nativa en navegadores modernos, Chrome/WebView Android (`androidScheme: "https"`, ya configurado en `capacitor.config.ts`) y WKWebView de iOS.
  - En **Opción B (nube / Supabase):** `@supabase/supabase-js` opera directamente por HTTPS desde cliente; en Capacitor Android/iOS conviene persistir sesión de forma segura y configurar *deep links* (`com.diarioviajes.app://`) si en el futuro se añaden enlaces mágicos o recuperación por correo.
- **Ergonomía táctil iOS/Android:** todos los inputs de usuario y contraseña deben usar `text-base sm:text-sm` (≥ 16 px en móvil para evitar zoom automático de Safari iOS), `autoComplete="username"` / `"current-password"` / `"new-password"` (compatibilidad con gestores de contraseñas de Android/iOS), botones `min-h-[44px]` y respeto de `safe-top` / `safe-bottom`.

### 2.7 Zonas protegidas que permanecen 100 % intactas
No requieren modificación funcional ni visual:
- Los 4 modos: `ClassicRouteMapView.tsx`, `EssentialsView.tsx`, `AddEssentialModal.tsx`, `ExpensesView.tsx`, `AddExpenseModal.tsx`, `BabyMilestonesView.tsx`, `AddBabyHealthModal.tsx`, `ChallengeProgressView.tsx`, `MeetupChecklistView.tsx`, `GuitarSongbookView.tsx`.
- Wallet, recordatorios y transcripción: `WalletView.tsx`, `WalletPassViewerModal.tsx`, `AddWalletPassModal.tsx`, `RemindersView.tsx`, `AddReminderModal.tsx`, `TranscriptionModal.tsx`, `src/lib/transcriptionUtils.ts`.
- Mejoras de encanto y álbum: `DayCapsuleCard.tsx`, `AtmosphereStamp.tsx`, `ReadingModeModal.tsx`, `NextTimeDrawerCard.tsx`, `TripEpilogueCard.tsx`, `EntryCard.tsx`, `ScrapbookArt.tsx`, `PrintableAlbumView.tsx`.
- Datos y utilidades base: `src/types/travel.ts`, `src/data/sampleTrip.ts`, `src/lib/dateUtils.ts`, `src/lib/expenseCalculator.ts`, `src/lib/mapLinks.ts`, `src/lib/localNotifications.ts`.

---

## 3. Comparativa: Acceso local en dispositivo (0 €) vs. Cuentas en la nube (Supabase)

| Criterio | Opción A: Acceso / bloqueo local en dispositivo | Opción B: Cuentas en la nube (ej. Supabase Auth + DB) |
| --- | --- | --- |
| **Coste operativo** | **0 € siempre** (sin servicios externos ni cuotas). | Tier gratuito inicial con límites (MAU, almacenamiento de fotos/PDFs, ancho de banda); posible coste futuro si crece el uso. Requiere aprobación previa (`AGENTS.md` regla 3). |
| **Funcionamiento offline** | **100 % offline** en avión, montaña o sin cobertura (ideal para Wallet y Cancionero). | Login inicial y registro requieren conexión; uso offline requiere caché local + estrategia de sincronización y resolución de conflictos. |
| **Sincronización multidispositivo** | No automática (se traslada mediante **Copia local JSON** ya existente). | Sí, misma cuenta en móvil, tablet y web sincronizando cuadernos y adjuntos. |
| **Recuperación de contraseña** | Sin correo/servidor: si se olvida la contraseña, solo cabe restablecer acceso (si hay cifrado de datos, los datos cifrados no se pueden recuperar sin backup previo). | Flujo estándar por correo electrónico (*Reset password*). |
| **Compatibilidad `output: "export"` + Capacitor** | **Inmediata**, sin nuevas dependencias ni plugins nativos obligatorios. | Compatible mediante SDK cliente HTTPS, pero exige gestionar CORS, deep links en Android/iOS, almacenamiento de archivos (Storage) y manejo de reconexión. |
| **Privacidad de datos sensibles** (Baby trip, vacunas, Wallet) | Máxima soberanía: ningún dato sale jamás del dispositivo. | Datos almacenados en servidor de terceros (protegidos con TLS + RLS). |
| **Complejidad e impacto** | Baja / media, muy contenida (~3–4 archivos nuevos, toque mínimo en `TravelDiaryApp.tsx`). | Alta: diseño de esquema SQL, políticas RLS, subida de fotos/PDFs a Storage, sincronización bidireccional y gestión de conflictos offline. |

### 3.1 Implicaciones de seguridad obligatorias (`AGENTS.md`)

1. **Nunca guardar contraseñas en texto plano:**
   - **Prohibido** guardar la contraseña tal cual en `localStorage`, `sessionStorage`, JSON de respaldo, código fuente o documentación.
   - **En Opción A (local):** usar `window.crypto.subtle` (Web Crypto API estándar) con **`PBKDF2-SHA256` (≥ 200.000 iteraciones)** y un **salt criptográfico aleatorio de 16 bytes** por usuario, guardando únicamente `{ username, saltBase64, verifierHashBase64, iterations, createdAt }` y comparando en tiempo constante.
   - **Protección real del contenido local (nivel 2 opcional en Opción A):** el simple *lock screen* evita miradas casuales en un dispositivo compartido, pero deja `diario-viajes:trips:v2` legible si alguien abre DevTools. Para privacidad real en reposo, la clave derivada con `PBKDF2` puede usarse con **`AES-GCM-256`** para cifrar el JSON de cuadernos en `localStorage` y mantener la clave únicamente en memoria React mientras la sesión esté abierta (borrándola al pulsar *Bloquear* o cerrar pestaña).
   - **Control básico de intentos:** añadir una espera progresiva suave (*backoff* local de unos segundos tras 5 fallos consecutivos) para desalentar pruebas rápidas en dispositivo compartido.
2. **Nunca exponer secretos ni subir `.env*`:**
   - En Opción A no hace falta ninguna clave ni variable secreta.
   - En Opción B (Supabase), jamás incluir la `service_role` key en el frontend ni en el repo; usar únicamente `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en `.env.local` (ignorado por `.gitignore`) y declarar únicamente nombres/ejemplos vacíos en `.env.example`. Toda autorización en base de datos debe respaldarse con **Row Level Security (RLS)** vinculada a `auth.uid()`.
3. **Límites honestos del acceso local:**
   - Documentar con transparencia al usuario (en la propia UI de configuración) que el bloqueo local protege el cuaderno en este dispositivo y que, al ser 100 % offline sin servidor, **debe recordar su contraseña y conservar una copia local JSON** antes de activar cifrado o cambiar de teléfono.

### 3.2 Retrocompatibilidad con los datos actuales

- **Cero pérdida al actualizar:** al arrancar por primera vez tras añadir el módulo de acceso, la app detecta si ya existe `diario-viajes:trips:v2` (o `diario-viajes:trip:v1`) sin configuración de usuario.
- **Modo no intrusivo por defecto (recomendado):**
  - El usuario puede seguir entrando directamente a sus cuadernos actuales y activar el acceso con usuario y contraseña cuando quiera desde el nuevo botón de **Cuenta / Seguridad** en la cabecera; **o bien**
  - Si se exige pantalla de bienvenida desde el primer arranque, ofrecer claramente: *«Crear tu usuario y contraseña para proteger tus cuadernos actuales»*, adoptando automáticamente los cuadernos existentes en `diario-viajes:trips:v2` bajo ese perfil sin sobreescribirlos ni regenerar ejemplos encima.
- **Compatibilidad de respaldos:** los archivos `.json` exportados antes del hito seguirán importándose con `parseBackupJson()` sin cambios en `src/lib/backupUtils.ts`.

---

## 4. Plan de implementación recomendado (pasos pequeños y seguros)

Se recomienda implementar primero la **Opción A (Acceso y bloqueo local a 0 €)** detrás de una interfaz limpia `AuthAdapter` para que, si en el futuro se aprueba **Opción B (Supabase)**, solo haya que añadir un segundo adaptador sin rehacer la interfaz.

### Paso 1 — Módulo criptográfico y de sesión local (`src/lib/localAuth.ts`)
- **Alcance:** archivo nuevo aislado (sin tocar aún `TravelDiaryApp.tsx`).
- **Contenido:**
  - Tipos `LocalAuthProfile`, `AuthSessionState`, `AuthAdapter`.
  - Hashing seguro con Web Crypto API (`PBKDF2-SHA256`, salt aleatorio de 16 bytes, `>= 200_000` iteraciones) y verificación en tiempo constante.
  - Fallback seguro y claro si el entorno carece de `crypto.subtle` (por ejemplo, HTTP no seguro en IP local de pruebas).
  - Helpers de persistencia bajo clave dedicada `diario-viajes:auth:v1` y estado de sesión desbloqueada en `sessionStorage` (o memoria).
- **Verificación:** `npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores.

### Paso 2 — Contexto `AuthProvider` seguro en hidratación (`src/lib/authContext.tsx`)
- **Alcance:** archivo nuevo, siguiendo exactamente el patrón probado de `src/lib/i18n.tsx`.
- **Contenido:**
  - Estado inicial determinista (`status: "checking"`) en SSR y primer render cliente; lectura de `localStorage`/`sessionStorage` en `useEffect`.
  - Acciones: `setupAccount(username, password)`, `signIn(username, password)`, `lockSession()`, `changePassword(current, next)`, `disableProtection(currentPassword)` (opcional), y soporte de inactividad configurable.
- **Verificación:** `npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores.

### Paso 3 — Pantalla de acceso/bloqueo scrapbook vintage bilingüe (`src/components/AuthGateScreen.tsx`)
- **Alcance:** componente nuevo con estética papel pergamino/washi-tape coherente con el resto de la app.
- **Contenido:**
  - Flujos: **Primer acceso / Crear usuario y contraseña**, **Iniciar sesión / Desbloquear**, con selector `ES | EN` integrado en la esquina superior.
  - Ergonomía móvil/tablet/web: inputs `text-base sm:text-sm`, objetivos `>= 44 px`, botón mostrar/ocultar contraseña, `autoComplete` estándar, soporte `safe-top`/`safe-bottom`, clase `no-print`.
  - Aviso claro y amable sobre funcionamiento 100 % local (0 €) y recomendación de guardar copia local JSON.
- **Verificación:** `npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores.

### Paso 4 — Modal de gestión de cuenta y bloqueo rápido (`src/components/AccountModal.tsx`)
- **Alcance:** modal táctil accesible desde el nuevo botón compacto de candado/usuario en la cabecera.
- **Contenido:**
  - Mostrar usuario activo, botón **Bloquear cuaderno ahora**, cambiar contraseña, activar/desactivar protección y acceso rápido a **Copia local JSON** antes de realizar cambios de seguridad.
- **Verificación:** `npx tsc --noEmit` y `npx eslint src/ --quiet` con 0 errores.

### Paso 5 — Integración mínima y retrocompatible en `src/components/TravelDiaryApp.tsx`
- **Alcance:** edición acotada únicamente al wrapper raíz (`TravelDiaryApp`) y al botón compacto de la cabecera en `TravelDiaryAppInner` (dejando intactos los 4 modos, vistas y modales existentes).
- **Contenido:**
  - Envolver `<TravelDiaryAppInner />` con `<AuthProvider>` y renderizar `<AuthGateScreen />` cuando el acceso esté bloqueado (de modo que el diario no esté en el DOM ni imprimible mientras esté bloqueado).
  - Conectar la migración transparente de `diario-viajes:trips:v2` y `diario-viajes:trip:v1` al perfil configurado sin perder ni un recuerdo.
  - Garantizar que `handleResetSample` nunca toque `diario-viajes:auth:v1`.
- **Verificación:** `npx tsc --noEmit`, `npx eslint src/ --quiet`, pruebas manuales en ES y EN, comprobación de 0 avisos de hidratación, bloqueo + `Ctrl+P`, exportación/importación JSON y prueba responsive móvil (`375 px`) / tablet / escritorio.

### Paso 6 — (Opcional futuro, solo con aprobación previa) Cifrado en reposo `AES-GCM` y/o Adaptador Nube (Supabase)
- **Paso 6A (0 € local):** añadir cifrado autenticado `AES-GCM-256` del bloque de cuadernos en `localStorage` (con copia de seguridad de verificación previa) para ocultar datos incluso ante inspección local del almacenamiento.
- **Paso 6B (Cloud — requiere aprobación explícita por posibles costes externos):** implementar `SupabaseAuthAdapter`, esquema SQL con RLS por `auth.uid()`, variables documentadas en `.env.example` y flujo *local-first* de fusión de cuadernos locales con la nube.

---

## 5. Verificaciones ejecutadas (estado limpio sin cambios de código)

- **Archivos de código fuente modificados:** ninguno (radiografía 100 % en solo lectura).
- **TypeScript estricto (`npx tsc --noEmit`):** `TSC_EXIT:0` (0 errores).
- **ESLint (`npx eslint src/ --quiet`):** `ESLINT_EXIT:0` (0 errores).
- **Documentación actualizada:** reporte guardado en `REPORTES/25-analisis-acceso-usuario-contrasena.md` y en `C:\Users\angela\Desktop\Reportes\25-analisis-acceso-usuario-contrasena.md`, y ficha técnica actualizada en `FICHA_TECNICA.md`.
