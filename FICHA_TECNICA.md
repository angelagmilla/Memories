# FICHA_TECNICA.md — Diario y Álbum de Recuerdos de Viaje

**Última actualización:** 2026-12-01  
**Versión base:** `1.5.1` (Hito 29 — Nuevo logotipo oficial «Memories Journal» en sello redondo terracota con maleta, cámara retro y cinta salvia «EST. 2024»)  
**Carpeta activa del proyecto:** `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes`

---

## 1. Propósito y visión

Aplicación de **diario y álbum de recuerdos de viaje** diseñada con **arquitectura de código único** para funcionar de forma táctil y adaptable en **móvil, tablet y web**, preparada para empaquetarse en **Android e iOS mediante Capacitor** sin duplicar la lógica de interfaz ni el modelo de datos.

---

## 2. Stack tecnológico

| Capa | Tecnología | Versión instalada / configurada | Rol |
| --- | --- | --- | --- |
| Framework web | Next.js (App Router, exportación estática) | `^15.3.3` (`15.5.29`) | Enrutado, build estático en `out/` |
| UI | React + React DOM | `^19.1.0` | Componentes interactivos |
| Lenguaje | TypeScript (`strict: true`) | `^5.8.3` | Tipado estricto y verificación sin emisión |
| Estilos | Tailwind CSS v4 (`@tailwindcss/postcss`) | `^4.1.7` | Diseño responsive táctil y safe areas |
| Iconografía | `lucide-react` | `^0.511.0` | Iconos ligeros por categoría y acciones |
| Preparación nativa | `@capacitor/core` + `@capacitor/cli` | `^7.4.0` | Puente hacia Android e iOS desde `out/` |
| Linting | ESLint 9 (Flat Config) + `typescript-eslint` + `@next/eslint-plugin-next` + `eslint-plugin-react-hooks` | `^9.27.0` | Control de calidad sobre `src/` |

---

## 3. Estructura del proyecto

```text
diario-viajes/
├── AGENTS.md                         # Reglas fijas obligatorias del proyecto
├── FICHA_TECNICA.md                  # Ficha técnica viva (este documento)
├── REPORTES/
│   ├── 01-arranque-base.md           # Registro de hitos y verificaciones (arranque)
│   ├── 02-vista-previa.md            # Registro de vista previa y regla de reportes
│   ├── 03-estetica-scrapbook-vintage.md  # Estética scrapbook vintage y tarjetas diferenciadas
│   ├── 04-prevencion-hidratacion.md  # Auditoría y blindaje de hidratación SSR/cliente
│   ├── 05-color-sellos-ilustraciones-scrapbook.md  # Variedad cromática vintage, sellos y dibujos locales
│   ├── 06-wallet-pases-reservas.md   # Wallet offline de pases, vista ampliada y enlace con el diario
│   ├── 07-recordatorios-pagos-reservas.md  # Recordatorios de pagos/reservas, avisos in-app y base local
│   ├── 08-selector-tipo-viaje-baby-trip.md # Selector multi-cuaderno y modo viaje personal «Baby trip»
│   ├── 09-tipo-viaje-retos-personales.md   # Tercer tipo de viaje: «Retos personales» por etapas
│   ├── 10-modulo-imprimible-album-pdf.md   # Módulo imprimible / álbum PDF con 3 estilos y privacidad regalo
│   ├── 11-mapa-ruta-viaje-clasico.md       # Mapa ilustrado SVG de etapas/paradas exclusivo de viaje clásico
│   ├── 12-imprescindibles-direcciones-viaje-clasico.md # Imprescindibles y direcciones exclusivo de viaje clásico
│   ├── 13-mejoras-baby-trip-hitos-medidas-cartas.md    # Mejoras Baby trip: primeras veces, medidas y cartas futuro
│   ├── 14-vacunacion-enfermedades-baby-trip.md         # Registro de vacunación y enfermedades para Baby trip
│   ├── 15-mejoras-retos-personales-progreso-sensaciones.md # Mejoras Retos personales: progreso y sensaciones antes/después
│   ├── 16-enlaces-como-llegar-viaje-clasico.md         # Enlaces «Cómo llegar» para lugares en viaje clásico
│   ├── 17-gastos-compartidos-tricount-viaje-clasico.md # Gastos compartidos tipo Tricount y liquidación en viaje clásico
│   ├── 18-mejoras-generales-epilogo-backup-anclaje-pdfs.md # Epílogo, copia local JSON, anclaje y PDFs en Wallet
│   ├── 19-compatibilidad-android-ios-mejoras-generales.md  # Refuerzo Android/iOS/Capacitor en PDFs, copia local y táctil
│   ├── 20-tipo-cuaderno-quedadas-compras-cancionero.md     # Cuarto tipo de cuaderno: Quedadas, compras y cancionero guitarra
│   ├── 21-transcripcion-imagen-pdf-cancionero-recuerdos.md # Transcripción local desde imagen/captura o PDF para cancionero y recuerdos
│   ├── 22-gastos-compartidos-quedadas-participantes.md     # Gastos compartidos tipo Tricount y participantes sincronizados en quedadas
│   ├── 23-capsula-dia-sellos-ambiente-modo-lectura-para-la-proxima.md # Cápsula del día, sellos de ambiente, modo lectura y cajón Para la próxima
│   ├── 24-soporte-multiidioma-es-en.md                     # Soporte multiidioma Español (es) / Inglés (en) con persistencia local
│   ├── 25-analisis-acceso-usuario-contrasena.md            # Radiografía previa (solo lectura) para acceso con usuario y contraseña
│   ├── 26-logo-memories-y-acceso-local.md                  # Logotipo vintage «Memories» y acceso local seguro (PBKDF2 · 0 €)
│   ├── 27-verificacion-despliegue-vercel.md                # Verificación build producción y guía de despliegue gratuito en Vercel
│   ├── 28-inicializacion-git-y-commit-inicial.md           # Inicialización Git en rama main, auditoría git status y commit inicial
│   └── 29-actualizacion-logo-memories-journal.md           # Sustitución por logotipo redondo terracota «Memories Journal» (EST. 2024)
├── .env.example                      # Variables de entorno de ejemplo (sin secretos)
├── .gitignore                        # Exclusiones (.env*, node_modules, .next, out, nativos)
├── capacitor.config.ts               # Configuración Capacitor (webDir: "out")
├── eslint.config.mjs                 # ESLint Flat Config para src/
├── next.config.ts                    # Exportación estática Next.js (output: "export")
├── package.json                      # Dependencias y scripts
├── postcss.config.mjs                # Plugin PostCSS para Tailwind CSS v4
├── tsconfig.json                     # Configuración TypeScript estricta
├── public/
│   └── images/
│       ├── baby-ecografia.svg        # Ilustración offline de ecografía para Baby trip
│       ├── baby-primeros-pasos.svg   # Ilustración offline de patucos/hitos para Baby trip
│       ├── cita-ecografia-20.svg     # Volante de cita médica offline para Wallet Baby trip
│       ├── entrada-regaleira.svg     # Ticket/entrada offline de ejemplo para Wallet
│       ├── lisboa-atardecer.svg      # Ilustración local offline de ejemplo
│       ├── memories-logo.jpg         # Logotipo oficial «Memories Journal» (sello redondo terracota, maleta, cámara retro y cinta salvia EST. 2024, 768×768 JPG)
│       ├── pase-embarque-lisboa.svg  # Tarjeta de embarque offline de ejemplo para Wallet
│       ├── reserva-hotel-lisboa.svg  # Reserva de alojamiento offline de ejemplo para Wallet
│       ├── reto-cumbre-camino.svg    # Ilustración offline de cumbre para Retos personales
│       ├── reto-dorsal-credencial.svg # Dorsal y credencial offline para Wallet de reto
│       ├── reto-refugio-reserva.svg  # Reserva de refugio offline para Wallet de reto
│       └── sintra-bosque.svg         # Ilustración local offline de ejemplo
└── src/
    ├── app/
    │   ├── globals.css               # Texturas papel/kraft/rayado, cintas washi, esquineras, tipografía, safe-area y @media print
    │   ├── layout.tsx                # Layout raíz (lang="es", viewportFit="cover", themeColor pergamino)
    │   └── page.tsx                  # Entrada principal de la app
    ├── components/
    │   ├── AccountModal.tsx          # Modal táctil de cuenta local: bloqueo rápido, cambio de clave y activar/desactivar acceso
    │   ├── AddBabyHealthModal.tsx    # Modales Baby trip para crear/editar vacunas y episodios de enfermedad
    │   ├── AddEntryModal.tsx         # Modal / bottom-sheet contextual (clásico, Baby trip, Retos y Quedadas)
    │   ├── AddEssentialModal.tsx     # Modal crear/editar imprescindibles y direcciones de viaje clásico
    │   ├── AddExpenseModal.tsx       # Modal crear/editar gastos compartidos entre participantes (viaje clásico)
    │   ├── AddReminderModal.tsx      # Modal crear/editar recordatorios de pagos y reservas con vínculos
    │   ├── AddWalletPassModal.tsx    # Modal contextual para añadir pases/citas/dorsales a la Wallet
    │   ├── AtmosphereStamp.tsx       # Sellos artesanales locales de ambiente/emoción (sol, lluvia, atardecer, risas, relax...)
    │   ├── AuthGateScreen.tsx        # Pantalla de bienvenida y desbloqueo bilingüe con logotipo «Memories» y bloqueo de impresión
    │   ├── BabyMilestonesView.tsx    # Vista Baby trip: primeras veces, crecimiento, vacunas, enfermedades y cartas futuro
    │   ├── BackupModal.tsx           # Modal de copia de seguridad y restauración local en JSON
    │   ├── CategoryBadge.tsx         # Iconos y etiquetas contextuales según tipo de viaje
    │   ├── ChallengeProgressView.tsx # Vista Retos personales: medidor de progreso por etapas, meta y sensaciones
    │   ├── ClassicRouteMapView.tsx   # Mapa / ruta ilustrada SVG local para viajes clásicos y paradas destacadas
    │   ├── DayCapsuleCard.tsx        # Cápsula o detalle destacado opcional por jornada (momento, frase/canción y ambiente)
    │   ├── EntryCard.tsx             # Tarjetas diferenciadas con color vintage, etapas, sellos, viñetas y Wallet
    │   ├── EssentialsView.tsx        # Libreta táctil de imprescindibles y direcciones con búsqueda y filtros
    │   ├── ExpensesView.tsx          # Gastos compartidos tipo Tricount: participantes, balances y liquidación
    │   ├── GuitarSongbookView.tsx    # Cancionero offline para guitarra (letras, acordes, tablaturas y modo lectura táctil)
    │   ├── MeetupChecklistView.tsx   # Organización de quedadas: participantes y lista «Quién compra qué» con estados
    │   ├── NextTimeDrawerCard.tsx    # Cajón táctil «Para la próxima» para ideas, lugares y planes pendientes
    │   ├── PrintableAlbumView.tsx    # Estudio imprimible / PDF con portada, secciones por tipo de cuaderno y modo regalo
    │   ├── ReadingModeModal.tsx      # Modo lectura / álbum abierto inmersivo (por páginas o continuo) sin distracciones
    │   ├── RemindersView.tsx         # Vista táctil de recordatorios con filtros, estados visuales y enlaces
    │   ├── ScrapbookArt.tsx          # Sellos postales, matasellos y 16 dibujos SVG locales (4 tipos de cuaderno)
    │   ├── TranscriptionModal.tsx    # Asistente táctil 100 % local para transcribir desde imagen/captura o PDF
    │   ├── TravelDiaryApp.tsx        # Contenedor multi-cuaderno con pestañas dinámicas para los 4 tipos de cuaderno
    │   ├── TripConfigModal.tsx       # Modal crear/configurar cuaderno (Clásico, Baby trip, Reto personal o Quedada)
    │   ├── TripEpilogueCard.tsx      # Cierre o epílogo editable del cuaderno (balance, canción/frase y despedida)
    │   ├── WalletPassViewerModal.tsx # Vista ampliada para pase, código, imagen o PDF (abrir/descargar) y anclaje
    │   └── WalletView.tsx            # Cartera offline de pases/citas/dorsales agrupada por día con filtros
    ├── data/
    │   └── sampleTrip.ts             # 4 cuadernos de ejemplo: clásico (Lisboa), Baby trip (Leo), Reto (Picos) y Quedada (Sierra)
    ├── lib/
    │   ├── authContext.tsx           # Contexto AuthProvider / useAuth seguro en hidratación SSR/cliente
    │   ├── backupUtils.ts            # Exportación/validación JSON local y apertura/descarga local de PDFs
    │   ├── dateUtils.ts              # Formateo determinista en UTC (es/en, sin dependencias ICU) y agrupación por día
    │   ├── expenseCalculator.ts      # Cálculo en céntimos de balances y liquidación mínima de gastos compartidos
    │   ├── i18n.tsx                  # Proveedor de idioma local (es/en), persistencia localStorage y localizadores de metadatos
    │   ├── localAuth.ts              # Autenticación local 0 € con Web Crypto (PBKDF2-SHA256, salt aleatorio, backoff) y AuthAdapter
    │   ├── localNotifications.ts     # Evaluación temporal cliente, notificaciones web y payloads Capacitor
    │   ├── mapLinks.ts               # Generación local y sanitización de enlaces «Cómo llegar» para viaje clásico
    │   └── transcriptionUtils.ts     # Extracción local de texto PDF/imagen/ChordPro y análisis para canción o recuerdo
    └── types/
        └── travel.ts                 # Tipos del dominio y metadatos de categorías
```

---

## 4. Modelo de datos actual (`src/types/travel.ts`)

- **`TripKind`:** `"clasico" | "baby_trip" | "reto_personal" | "quedada"`
- **`EntryCategory`:** `"vuelo" | "alojamiento" | "restaurante" | "actividad" | "foto" | "nota"` (con etiquetas e iconos adaptados al `TripKind` sin alterar las claves del contrato)
- **`WalletPassType`:** `"embarque" | "entrada" | "reserva"` (adaptado a citas/sesiones en `baby_trip`, dorsales/refugios en `reto_personal` y accesos/reservas de grupo en `quedada`)
- **`ReminderType` / `ReminderStatus`:** `"pago" | "reserva" | "pago_reserva"` y `"pendiente" | "hecho"`
- **`TravelEntry`:** `id`, `category`, `title`, `date` (`YYYY-MM-DD`), `time?` (`HH:mm`), `location?`, `directionsUrl?`, `stageLabel?`, `featuredOnRoute?`, `isFirstTime?`, `firstTimeLabel?`, `isFutureLetter?`, `letterOpenWhen?`, `babyMetrics?` (`BabyGrowthMetrics`), `stageCompleted?`, `challengeFeelings?` (`ChallengeFeelings`), `atmosphereTags?` (`AtmosphereTag[]`), `notes?`, `bookingCode?`, `photoUrl?`, `createdAt`.
- **`WalletPass`:** `id`, `type`, `title`, `date` (`YYYY-MM-DD`), `time?` (`HH:mm`), `location?`, `bookingCode?`, `notes?`, `attachmentUrl?`, `attachmentMimeType?`, `attachmentFileName?`, `pinned?`, `linkedEntryId?`, `createdAt`.
- **`TravelReminder`:** `id`, `type`, `title`, `message`, `amountOrRef?`, `remindDate`, `remindTime`, `status`, `pinned?`, `linkedWalletPassId?`, `linkedEntryId?`, `linkedTripDate?`, `createdAt`, `completedAt?`.
- **`EssentialCategory` / `TravelEssential`:** `"cafe" | "restaurante" | "mirador" | "tienda" | "rincon"` y fichas con `id`, `name`, `category`, `address`, `directionsUrl?`, `recommendation?`, `wouldRepeat`, `linkedEntryId?`, `linkedTripDate?`, `createdAt`.
- **`BabyVaccineRecord` / `BabyIllnessRecord`:** registros opcionales de vacunación (`name`, `stageOrAge?`, `date`, `status: "aplicada" | "pendiente"`, `center?`, `notes?`) y episodios de enfermedad (`title`, `symptoms?`, `startDate`, `endDate?`, `temperature?`, `status: "en_curso" | "recuperado"`, `careNotes?`) para `baby_trip`.
- **`TripParticipant` / `SharedExpense`:** participantes (`id`, `name`) y gastos compartidos (`title`, `amount`, `currency: "EUR" | "USD" | "GBP"`, `category`, `paidById`, `splitBetweenIds`, `date?`, `notes?`) compartidos entre `clasico` y `quedada` (con sincronización de participantes entre Compras y Gastos en `quedada`).
- **`MeetupContribution` / `GuitarSong`:** aportaciones de quedada (`id`, `item`, `category: "comida" | "bebida" | "hielo_menaje" | "extras"`, `assigneeId?`, `quantity?`, `estimatedCost?`, `status: "pendiente" | "listo"`, `notes?`, `createdAt`) y canciones para guitarra (`id`, `title`, `artist?`, `keyOrCapo?`, `rhythmNote?`, `chordsOrTab?`, `lyrics`, `createdAt`) para `quedada`.
- **`Trip`:** `id`, `kind`, `title`, `subtitle`, `destination`, `startDate`, `endDate`, `travelers`, `entries: TravelEntry[]`, `walletPasses: WalletPass[]`, `reminders: TravelReminder[]`, `essentials?: TravelEssential[]`, `participants?: TripParticipant[]`, `sharedExpenses?: SharedExpense[]`, `meetupContributions?: MeetupContribution[]`, `guitarSongs?: GuitarSong[]`, `babyVaccines?: BabyVaccineRecord[]`, `babyIllnesses?: BabyIllnessRecord[]`, `challengeGoal?: ChallengeGoalConfig`, `dayCapsules?: Record<string, DayCapsule>`, `nextTimeIdeas?: NextTimeIdea[]`, `epilogue?: TripEpilogue`, `printConfig?: PrintableAlbumConfig`.
- **`DayGroup`:** agrupación derivada por fecha con `dayNumber`, `heading`, `shortLabel` y `entries` ordenadas cronológicamente.

### Persistencia y control de costes
- Todos los cuadernos (recuerdos, pases de la Wallet y recordatorios) se guardan localmente en el dispositivo mediante `window.localStorage` (`diario-viajes:trips:v2`), con migración automática y retrocompatible desde `diario-viajes:trip:v1` y opción de restauración de los ejemplos iniciales.
- **Coste operativo actual:** 0 € (sin APIs externas, sin bases de datos de pago, sin CDNs de terceros; las imágenes/pases de ejemplo son SVG locales y las fotos o capturas añadidas se almacenan localmente vía `FileReader`).

---

## 5. Preparación para móvil, tablet y Capacitor (Android / iOS)

- **Exportación estática:** `next.config.ts` usa `output: "export"` + `images: { unoptimized: true }` generando la carpeta `out/`, apuntada como `webDir` en `capacitor.config.ts`.
- **Ergonomía táctil:** objetivos interactivos con altura mínima de ~42–54 px, modal estilo *bottom-sheet* en móvil y diálogo centrado en tablet/escritorio, botón flotante inferior en móvil respetando `env(safe-area-inset-bottom)` y cabecera superior respetando `env(safe-area-inset-top)`.
- **Paso futuro a nativo:** cuando se requiera compilar en Android/iOS, bastará instalar `@capacitor/android` / `@capacitor/ios` y ejecutar `npx cap add android`, `npx cap add ios` y `npm run cap:sync`.

---

## 6. Comandos principales

```bash
# Desarrollo local
npm run dev

# Verificación obligatoria (0 errores)
npx tsc --noEmit
npx eslint src/ --quiet

# Build de producción y exportación estática (out/)
npm run build

# Sincronización futura con proyectos nativos Capacitor
npm run cap:sync
```

*(En Windows PowerShell con política de ejecución restringida para scripts `.ps1`, usar `npm.cmd` y `npx.cmd`.)*

---

## 7. Vista previa local y política de reportes

- **URL local de desarrollo (`npm run dev`):** `http://localhost:3000` (red local observada: `http://192.168.1.38:3000`).
- **Reportes obligatorios por tanda:** se guardan de forma paralela en `REPORTES/` del repositorio y en `C:\Users\angela\Desktop\Reportes` (numerados desde `02-vista-previa.md`), manteniendo `FICHA_TECNICA.md` actualizada y respondiendo brevemente en el chat según `AGENTS.md`.

---

## 8. Sistema visual («Scrapbook vintage hecho a retazos»)

- **Superficies 100 % offline:** papel pergamino punteado (`#F3EADC`), cartulina kraft (`.paper-kraft`), papel rayado de libreta (`.paper-lined`), cintas decorativas (`.washi-tape`), esquineras de álbum (`.photo-corner-*`), muescas de billete (`.ticket-notches`) y sellos de pasaporte (`.vintage-stamp`), todo en CSS local sin recursos externos.
- **Jerarquía tipográfica local:** `.font-editorial` (serif de diario para títulos y días), `.font-journal` (aire manuscrito para subtítulos, pies de foto y notas), `.font-stamp` (máquina de escribir para códigos de reserva y sellos) y sans-serif legible para datos prácticos y formularios.
- **Tarjetas diferenciadas y paleta ampliada:** cada categoría cuenta con cartulina vintage propia (azul retro con franja de correo aéreo en vuelos, ciruela/borgoña en alojamientos, mostaza/ámbar con cenefa de bistró en restaurantes, verde salvia en actividades, coral/terracota con marco Polaroid en fotos y hoja rayada ocre en notas) y filtros a juego, preservando alto contraste y ergonomía táctil.
- **Sellos e ilustraciones locales (`src/components/ScrapbookArt.tsx`):** 8 viñetas ilustradas SVG deterministas (avión, casa con llave, bistró, tranvía, torreón, atardecer, cámara analógica y libreta con pluma), sellos circulares por categoría (`CategoryStamp`) y matasellos de portada (`CoverPassportStamp`), sin llamadas externas y con `pointer-events-none`.
- **Navegación por jornadas:** pestañas de cartulina en 5 colores vintage con ojal en el índice lateral/horizontal y separadores de etiqueta de álbum en cada día de la cronología.

---

## 9. Estabilidad de hidratación (Next.js / React)

- **Raíz protegida (`src/app/layout.tsx`):** `suppressHydrationWarning` en `<html>` y `<body>` para evitar falsos avisos causados por atributos inyectados por extensiones del navegador.
- **Fechas deterministas (`src/lib/dateUtils.ts`):** calendario UTC puro (`Date.UTC`) con tablas en español para producir el mismo texto en SSR (Node.js) y en cualquier navegador/WebView sin depender de diferencias de ICU o zona horaria.
- **Estado del navegador diferido (`src/components/TravelDiaryApp.tsx`):** `window.localStorage` se lee únicamente tras hidratar dentro de `useEffect`, manteniendo coincidencia exacta entre HTML inicial y primer render del cliente.

---

## 10. Función «Wallet de viaje» (pases, tickets y reservas)

- **Clasificación diferenciada:** tarjeta de embarque/transporte (`embarque`), ticket de excursión/entrada (`entrada`) y reserva de alojamiento/restaurante/servicio (`reserva`).
- **Vista ampliada para móvil/tablet (`WalletPassViewerModal.tsx`):** muestra el código de reserva en tipografía grande con botón de copia rápida y la captura/imagen adjunta con modo ampliado para presentar en aeropuertos, hoteles o taquillas.
- **Enlace bidireccional con el álbum:** cada pase se agrupa por día del viaje y puede vincularse a un recuerdo concreto (`linkedEntryId`), permitiendo abrir el pase desde la cronología, crear/asociar un pase directamente desde cualquier evento o saltar desde la Wallet al evento/día correspondiente con desplazamiento suave y resaltado.

---

## 11. Recordatorios personalizables y base de notificaciones locales

- **Tipos y campos (`TravelReminder`):** pago previo (`pago`), reserva pendiente (`reserva`) o ambos (`pago_reserva`), con mensaje personalizado, importe/referencia opcional, fecha y hora exacta, estado (`pendiente`/`hecho`) y vínculos opcionales con un pase de la Wallet, un evento o un día del viaje.
- **Estados visuales y avisos in-app:** diferenciación clara entre **Vencido**, **Próximo** (72 h), **Pendiente** y **Hecho**, con banner visual dentro de la app tras hidratar (`nowMs` evaluado únicamente en cliente para 0 avisos de hidratación) y alta directa tanto desde la pestaña **Avisos** como desde las tarjetas y vista ampliada de la Wallet.
- **Preparación para notificaciones locales (`src/lib/localNotifications.ts`):** soporte opcional de `window.Notification` en web bajo consentimiento explícito del usuario y payloads compatibles con `@capacitor/local-notifications` para la futura compilación en Android e iOS sin servicios externos ni costes.

---

## 12. Selector de «tipo de viaje» (Viaje clásico, «Baby trip» y «Retos personales»)

- **Multi-cuaderno táctil:** barra superior para alternar entre los 3 tipos de viaje guardados (incluyendo de inicio *Escapada a Lisboa y Sintra*, *Baby trip · La llegada de Leo* y *Travesía de los Picos · 3 etapas*), crear nuevos cuadernos con o sin plantilla sugerida (`TripConfigModal.tsx`) y reconfigurar el tipo o datos del cuaderno activo en cualquier momento.
- **Modo «Baby trip» (`kind: "baby_trip"`):** adapta etiquetas de categorías, iconos, sellos, ilustraciones SVG locales y Wallet (citas/ecografías, sesiones/talleres y reservas), con sugerencias de etapa desde el embarazo hasta el primer año (`BABY_STAGE_SUGGESTIONS`).
- **Modo «Retos personales» (`kind: "reto_personal"`):** orientado a rutas por etapas, travesías y metas deportivas o personales, con portada verde alpino/ocre, etiquetas de bitácora (`Salida / Ruta`, `Refugio / Base`, `Avituallamiento`, `Etapa / Hito`, `Foto / Cumbre`, `Bitácora`), sugerencias de etapa (`CHALLENGE_STAGE_SUGGESTIONS`: `Preparación`, `Etapa 1`–`3`, `Hito clave`, `Día de prueba`, `Avituallamiento`, `Meta superada`), Wallet de dorsales/credenciales/refugios y dibujos SVG locales propios.

---

## 13. Módulo «Imprimible / Álbum personalizable» (PDF)

- **Personalización de portada (`PrintableAlbumView.tsx`):** permite editar el título, añadir una dedicatoria personal y elegir cualquiera de las fotos del cuaderno como imagen de portada (o portada tipográfica sin foto), guardando las preferencias por viaje en `Trip.printConfig`.
- **Contenido y privacidad para regalo:** alternancia entre **«Todo el cuaderno»** y **«Solo fotos y notas (Regalo)»**, excluyendo automáticamente códigos de reserva, localizadores, pases de Wallet y recordatorios de pago cuando se prepara para regalar o compartir, más controles finos para lugares y horas.
- **Estilos visuales e impresión `@media print`:** 3 estilos seleccionables en tiempo real (**Scrapbook vintage**, **Editorial / Clásico** y **Minimalista limpio**), salto limpio de portada (`.print-page-break`), protección frente a cortes en fotos/tarjetas (`.print-avoid-break`) y ocultamiento de controles de navegación (`.no-print`) para imprimir o guardar como PDF sin costes ni dependencias externas.

---

## 14. Mapa / ruta visual de etapas y paradas (exclusivo de «Viaje clásico»)

- **Generación automática sin conexión (`ClassicRouteMapView.tsx`):** `RouteMapCanvas` dibuja un mapa cartográfico ilustrado en SVG 100 % local (cuadrícula vintage, rosa de los vientos, ruta punteada en serpentín, chinchetas con icono/color por categoría y etiquetas de día y lugar) a partir de los recuerdos ordenados cronológicamente.
- **Paradas destacadas y navegación táctil:** permite filtrar por día o por paradas destacadas (`TravelEntry.featuredOnRoute`), destacar paradas en un toque y saltar directamente desde cualquier chincheta o tarjeta al recuerdo correspondiente en la cronología.
- **Integración opcional en Álbum PDF:** en cuadernos de tipo `clasico`, `PrintableAlbumView` permite incluir la ruta ilustrada adaptada a los 3 estilos imprimibles (`PrintableAlbumConfig.includeRouteMap`), manteniendo intactos los modos **Baby trip** y **Retos personales**.

---

## 15. Rincón de «Imprescindibles y direcciones» (exclusivo de «Viaje clásico»)

- **Gestión táctil local (`EssentialsView.tsx`, `AddEssentialModal.tsx`):** permite guardar, buscar, filtrar (`Todos`, `Para repetir` y las 5 categorías `cafe`, `restaurante`, `mirador`, `tienda`, `rincon`), copiar direcciones en un toque, marcar lugares *Para repetir / recomendar*, editar/eliminar fichas y vincular cada dirección a un día o recuerdo del viaje.
- **Exclusividad y retrocompatibilidad (`TravelDiaryApp.tsx`):** la pestaña **Direcciones** y el acceso lateral solo aparecen cuando `trip.kind === "clasico"`; el campo `Trip.essentials` se normaliza de forma retrocompatible en `localStorage` sin afectar a **Baby trip** ni a **Retos personales**.
- **Integración opcional en Álbum PDF (`PrintableAlbumView.tsx`):** en viajes clásicos permite incluir o excluir la sección de imprescindibles y direcciones (`PrintableAlbumConfig.includeEssentials`) adaptada a los 3 estilos de impresión (*Scrapbook vintage*, *Editorial* y *Minimalista*).

---

## 16. Mejoras específicas de «Baby trip» (hitos, medidas orientativas y cartas para el futuro)

- **Línea de hitos y «primeras veces» (`BabyMilestonesView.tsx`, `EntryCard.tsx`, `TravelDiaryApp.tsx`):** permite marcar recuerdos como hito especial (`isFirstTime`, `firstTimeLabel`) desde el alta o en un toque desde la tarjeta, filtrarlos en el álbum y consultarlos en orden cronológico desde la pestaña exclusiva **Hitos**.
- **Medidas / crecimiento orientativos opcionales (`BabyGrowthMetrics`, `AddEntryModal.tsx`):** bloque desplegable y no obligatorio para anotar semana de embarazo o edad, peso, talla y nota breve de evolución, mostrados discretamente en las tarjetas y recopilados en la vista de **Crecimiento**.
- **Modo «Carta para el futuro» e impresión PDF (`EntryCard.tsx`, `PrintableAlbumView.tsx`):** tratamiento visual de papelería/sobre vintage con indicación opcional *«Abrir cuando…»* (`letterOpenWhen`) y opciones exclusivas de `baby_trip` en el álbum PDF para incluir o destacar las cartas en un capítulo propio **«Cartas para el futuro»** y mostrar u ocultar medidas de crecimiento en los 3 estilos de impresión.

---

## 17. Registro de vacunación y enfermedades (exclusivo de «Baby trip»)

- **Registro de vacunación (`AddBabyHealthModal.tsx`, `BabyMilestonesView.tsx`):** alta, edición, borrado, cambio rápido de estado (`aplicada` / `pendiente`) y filtros por estado con etapa/edad, fecha, centro de salud y notas breves.
- **Registro de enfermedades y episodios:** seguimiento discreto de síntomas, fechas de inicio/fin, temperatura, estado (`en_curso` / `recuperado`) y notas de cuidados con búsqueda local, integrado en la pestaña **Hitos y salud** sin recargar las tarjetas del diario.
- **Privacidad en Álbum PDF (`PrintableAlbumView.tsx`):** excluidos por defecto (`includeBabyHealthRecords: false`) y bloqueados automáticamente en modo regalo para proteger datos médicos; solo se muestran como anexo personal si el usuario desactiva el modo regalo y los activa expresamente.

---

## 18. Mejoras específicas de «Retos personales» (medidor de progreso y sensaciones antes/después)

- **Medidor de progreso por etapas o metas (`ChallengeProgressView.tsx`, `TravelDiaryApp.tsx`):** pestaña exclusiva **Progreso** con barra visual segmentada, sellado de etapas en un toque (`stageCompleted`), meta configurable opcional (`Trip.challengeGoal`), medidor compacto y filtro **Completadas** en la Bitácora.
- **Sensaciones antes y después (`ChallengeFeelings`, `AddEntryModal.tsx`, `EntryCard.tsx`):** bloque desplegable opcional en el alta (ánimo y energía al empezar; sensación, cansancio y aprendizaje al terminar) mostrado de forma limpia sin recargar las tarjetas.
- **Álbum PDF y persistencia local (`PrintableAlbumView.tsx`):** opciones exclusivas de `reto_personal` para incluir o excluir el medidor de progreso (`includeChallengeProgress`) y las sensaciones antes/después (`includeChallengeFeelings`) en los 3 estilos imprimibles, todo guardado 100 % en local con retrocompatibilidad.

---

## 19. Enlaces «Cómo llegar» (exclusivo de «Viaje clásico»)

- **Generación local sin APIs (`src/lib/mapLinks.ts`):** `buildDirectionsUrl` construye enlaces estándar de indicaciones a partir del lugar/dirección (o emplea el enlace personalizado validado mediante `sanitizeCustomDirectionsUrl` en `directionsUrl?`), sin servicios de pago ni tráfico en segundo plano.
- **Acceso táctil uniforme (`EntryCard.tsx`, `ClassicRouteMapView.tsx`, `EssentialsView.tsx`, `AddEntryModal.tsx`, `AddEssentialModal.tsx`):** botón **«Cómo llegar»** en recuerdos del diario, paradas del mapa y fichas de imprescindibles, con edición opcional del enlace personalizado.
- **Control en Álbum PDF (`PrintableAlbumView.tsx`):** opción `includeDirectionsLinks` desactivada por defecto y oculta automáticamente en modo regalo para mantener una impresión limpia o activar enlaces clicables en PDF interactivos.

---

## 20. Gastos compartidos tipo «Tricount» (`clasico` y `quedada`)

- **Participantes sincronizados y registro de gastos (`ExpensesView.tsx`, `AddExpenseModal.tsx`, `MeetupChecklistView.tsx`):** pestaña **Gastos** disponible tanto en `clasico` como en `quedada` para añadir, renombrar en línea o quitar participantes (compartidos en tiempo real entre **Compras** y **Gastos** en quedadas, protegiendo el borrado mientras participen en algún gasto) y registrar, editar o eliminar gastos con concepto, importe, moneda (`EUR`/`USD`/`GBP`), categoría, pagador, fecha/día opcional y reparto a partes iguales o entre seleccionados.
- **Balance y liquidación en local (`src/lib/expenseCalculator.ts`):** cálculo exacto en céntimos del total, aportación y balance neto por persona más transferencias mínimas para equilibrar cuentas y copia rápida de resumen en un toque, sin APIs ni costes extra.
- **Coherencia con Álbum PDF y datos precargados (`PrintableAlbumView.tsx`, `sampleTrip.ts`, `TravelDiaryApp.tsx`):** opción `includeExpensesSummary` disponible tanto en `clasico` como en `quedada` (desactivada por defecto y bloqueada en modo regalo), junto con 4 gastos compartidos de ejemplo en `SAMPLE_MEETUP_TRIP` con migración retrocompatible (`seededMeetupExpenses`).

---

## 21. Mejoras generales de toda la aplicación (epílogo, copia local, anclaje y PDFs en Wallet)

- **Cierre o epílogo del cuaderno (`TripEpilogueCard.tsx`, `PrintableAlbumView.tsx`):** última página opcional para todos los modos (balance/aprendizaje, canción o frase de cierre y despedida), con control `includeEpilogue` en el Álbum PDF adaptado a los 3 estilos.
- **Copia de seguridad y restauración local (`src/lib/backupUtils.ts`, `BackupModal.tsx`):** exportación en `.json` de todos los cuadernos o del cuaderno activo e importación validada con opción de fusionar o reemplazar 100 % en local.
- **Anclaje de pases y avisos urgentes (`WalletView.tsx`, `WalletPassViewerModal.tsx`, `RemindersView.tsx`, `TravelDiaryApp.tsx`):** campo `pinned?` con botón en un toque y franja superior **Acceso rápido · Anclados** para abrir pases, completar avisos o desanclar al instante.
- **PDFs en la Wallet (`AddWalletPassModal.tsx`, `WalletView.tsx`, `WalletPassViewerModal.tsx`):** adjuntos PDF locales (máx. 2,5 MB) con previsualización embebida, apertura en pestaña vía `Blob URL` y descarga directa en móvil, tablet y escritorio.
- **Compatibilidad Android / iOS / Capacitor (`src/lib/backupUtils.ts`, `globals.css`, `BackupModal.tsx`, `WalletPassViewerModal.tsx`, `TripEpilogueCard.tsx`, `TravelDiaryApp.tsx`):** previsualización y descarga de PDFs/JSON vía `Blob URL` con revocación diferida (60 s), soporte de hoja nativa **Compartir** (`Web Share API Level 2`), alternativa copiar/pegar JSON, objetivos táctiles `>= 44 × 44 px`, `overscroll-contain`, áreas seguras `.safe-bottom-fab`/`.safe-x`, holgura inferior anti-solapamiento con el FAB móvil y aviso seguro de cuota de `localStorage`.

---

## 22. Cuarto tipo de cuaderno: «Quedadas o encuentros» (`quedada`)

- **Selector, identidad scrapbook y plantilla inicial (`TripConfigModal.tsx`, `CategoryBadge.tsx`, `ScrapbookArt.tsx`, `sampleTrip.ts`, `TravelDiaryApp.tsx`):** cuarto modo en parrilla `2 × 2` con estética cálida terracota/ámbar, 2 dibujos SVG locales adicionales (`meetup_guitar`, `meetup_toast`), sellos adaptados, cuaderno de ejemplo *«Quedada en la sierra · Barbacoa y guitarras»* y siembra retrocompatible (`seededMeetupSample`) sin afectar cuadernos previos.
- **Organización de quién compra qué / aportaciones (`MeetupChecklistView.tsx`):** pestaña exclusiva **Compras** para gestionar asistentes, crear/editar/eliminar aportaciones por categoría (`comida`, `bebida`, `hielo_menaje`, `extras`), filtrar por estado/categoría/responsable y marcar `Pendiente ↔ Listo` en un toque con barra de progreso.
- **Cancionero para guitarra offline (`GuitarSongbookView.tsx`):** pestaña exclusiva **Cancionero** con buscador instantáneo local, alta/edición con botón **«Insertar plantilla tab 6 cuerdas»**, resaltado visual de acordes `[Am]`, bloque monoespaciado con desplazamiento horizontal para tablaturas ASCII y **Modo lectura guitarra** con control `A-` / `A+`, vistas (`Acordes + letra`, `Solo tablatura`, `Solo letra`) y navegación Anterior/Siguiente sin conexión.
- **Coherencia con Álbum PDF y copia local (`PrintableAlbumView.tsx`, `backupUtils.ts`):** opciones exclusivas de `quedada` para incluir el cancionero de guitarra (`includeSongbook`, activo por defecto) y la lista de compras/aportaciones (`includeMeetupList`, desactivada por defecto y oculta en modo regalo) adaptadas a los 3 estilos imprimibles y preservadas automáticamente en las copias JSON locales.

---

## 23. Transcripción local desde imagen/captura o PDF (cancionero y recuerdos)

- **Extracción y análisis 100 % local (`src/lib/transcriptionUtils.ts`):**
  - **PDF digital en local:** descomprime streams `/FlateDecode` mediante `DecompressionStream("deflate")` nativo del navegador, interpreta mapas `/ToUnicode` (`bfchar`/`bfrange`) y bloques `BT…ET` (`Tj`, `TJ`, `'`, `"`, saltos `Td`/`TD`/`T*`/`Tm`, escapes octales y hex/UTF-16BE) sin ninguna API externa ni costes extra. Informa con claridad si el PDF está cifrado o es escaneado (sin capa de texto).
  - **Imagen / captura en local:** aprovecha `TextDetector` nativo del dispositivo cuando el navegador lo expone y, en caso contrario, informa de forma transparente (0 € y sin envíos a la nube) ofreciendo vista ampliable en paralelo, pegado rápido desde portapapeles (Live Text / Google Lens) y dictado por voz local (`SpeechRecognition` `es-ES`). Soporta además archivos `.txt`/`.md`/`.cho`/`.chordpro`/`.crd`.
  - **Análisis inteligente:** `parseTranscribedTextForSong` detecta título, artista, tono/cejilla, ritmo, líneas de acordes/tablaturas ASCII de 6 cuerdas y letra (incluyendo directivas ChordPro); `parseTranscribedTextForEntry` detecta título, fecha, hora, lugar y código de referencia.
- **Asistente táctil e integración (`TranscriptionModal.tsx`, `GuitarSongbookView.tsx`, `AddEntryModal.tsx`, `TravelDiaryApp.tsx`):** accesible desde la barra superior (**Transcribir**), la cabecera del **Cancionero**, el modal de canción y el modal de nuevo recuerdo; permite revisar/editar el texto (con conmutador `Tab / Mono`), elegir el día destino o adjuntar opcionalmente la imagen al recuerdo, y enviar el borrador al formulario correspondiente o guardarlo directamente en `localStorage`.

---

## 24. Mejoras de experiencia y encanto (cápsula del día, sellos de ambiente, modo lectura y cajón «Para la próxima»)

- **Cápsula o detalle del día (`DayCapsuleCard.tsx`, `PrintableAlbumView.tsx`):** permite guardar o editar opcionalmente por jornada un momento destacado, una frase/canción del día y un apunte de ambiente (`Trip.dayCapsules`), mostrándolo con estética vintage bajo el encabezado de cada día y con control opcional `includeDayCapsules` en los 3 estilos del Álbum PDF.
- **Sellos y retazos de ambiente o emoción (`AtmosphereStamp.tsx`, `AddEntryModal.tsx`, `EntryCard.tsx`, `PrintableAlbumView.tsx`):** 8 sellos artesanales 100 % locales (`sol`, `lluvia`, `atardecer`, `risas`, `relax`, `descubrimiento`, `magia`, `gastronomia`) seleccionables al crear recuerdos o en un toque sobre cualquier tarjeta existente, visibles también en Modo lectura y Álbum PDF.
- **Modo lectura / álbum abierto (`ReadingModeModal.tsx`):** vista inmersiva a pantalla completa sin distracciones de edición ni menús pesados, accesible desde la barra superior y la portada; soporta vista **Por páginas** (Portada → Jornadas → Epílogo con navegación táctil y flechas de teclado) o **Lectura continua**, además de control de tamaño de texto (`A-` / `A+`).
- **Cajón «Para la próxima» (`NextTimeDrawerCard.tsx`):** espacio táctil 100 % local (`Trip.nextTimeIdeas`) situado al cierre del cuaderno para apuntar lugares, planes, ideas o pendientes futuros, con filtros (`Todas`/`Pendientes`/`Hechas`), marcado en un toque y migración retrocompatible (`seededCharmPack`) sin afectar datos previos.

---

## 25. Soporte multiidioma bilingüe (Español `es` e Inglés `en`)

- **Motor ligero 100 % local y seguro en hidratación (`src/lib/i18n.tsx`):**
  - `LocaleProvider` y hook `useLocale()` (`{ locale, isEn, setLocale, t }`) con persistencia local en `localStorage` bajo la clave `diario-viajes:locale:v1`, sin llamadas a red ni librerías pesadas (0 €).
  - Para garantizar **0 errores de hidratación SSR/cliente**, el render inicial coincide siempre con el servidor (`"es"`) y aplica el idioma guardado tras el montaje (`useEffect`), sincronizando además `document.documentElement.lang` y `document.title`.
  - Incluye localizadores dedicados de metadatos (`localizeTripKindMeta`, `localizeCategoryMeta`, `localizeWalletPassMeta`, `localizeReminderTypeMeta`, `localizeEssentialCategoryMeta`, `localizeExpenseCategoryMeta`, `localizeMeetupContributionCategoryMeta`, `localizeAtmosphereTagMeta` y `localizeNextTimeCategoryMeta`) sin alterar las claves del modelo persistido en `localStorage`.
- **Fechas deterministas bilingües (`src/lib/dateUtils.ts`):** `formatLongDate`, `formatShortDate`, `formatDateRange` y `groupEntriesByDay` aceptan `locale: AppLocale = "es"` y formatean fechas deterministas en UTC tanto en español como en inglés sin depender de locales ICU del entorno.
- **Selector táctil y cobertura completa de interfaz:** selector compacto `ES | EN` (`min-h-[42px]`) integrado en la cabecera de `TravelDiaryApp.tsx` sin solapamientos en móvil/tablet/web, traduciendo en vivo cabecera, portada, pestañas, barra lateral, tarjetas de recuerdos, cápsulas del día, sellos de ambiente, cajón *Para la próxima*, epílogo, modo lectura, Wallet y PDFs, recordatorios, transcripción local, copia de seguridad JSON, los 4 modos (`clasico`, `baby_trip`, `reto_personal`, `quedada`) y el Álbum imprimible / PDF.

---

## 26. Radiografía arquitectónica previa: acceso con usuario y contraseña (Hito 25 — solo lectura)

- **Estado:** análisis completado sin modificar código fuente (`REPORTES/25-analisis-acceso-usuario-contrasena.md`).
- **Conclusión técnica:** debido a la exportación estática (`output: "export"`) y la compatibilidad Android/iOS con Capacitor (`androidScheme: "https"`), el punto de encaje óptimo es un `<AuthProvider>` / `<AuthGate>` cliente ubicado dentro de `<LocaleProvider>` y envolviendo a `<TravelDiaryAppInner />`, de modo que los cuadernos no se monten en el DOM ni puedan imprimirse mientras el acceso esté bloqueado.
- **Hoja de ruta recomendada:** implementar primero un acceso/bloqueo **100 % local a 0 €** mediante Web Crypto API (`PBKDF2-SHA256` con salt aleatorio, sin contraseñas en texto plano, retrocompatible con `diario-viajes:trips:v2` y copias JSON limpias) sobre una interfaz `AuthAdapter`, dejando abierta la opción futura (previa aprobación) de añadir cifrado en reposo `AES-GCM` o autenticación cloud (p. ej. Supabase Auth + RLS).

---

## 27. Logotipo «Memories» y acceso local con usuario y contraseña (Hito 26 · Opción A a 0 €)

- **Identidad visual «Memories» (`public/images/memories-logo.png`, `src/app/layout.tsx`, `src/lib/i18n.tsx`, `TravelDiaryApp.tsx`):**
  - Logotipo PNG 512×512 estilo scrapbook vintage con sello postal perforado, cámara retro 35 mm, estrella de brújula y tipografía serif *«Memories»*, configurado como icono/favicon y visible con limpieza tanto en la pantalla de acceso/bienvenida como en la cabecera principal y el modal de cuenta sin alterar objetivos táctiles (`>= 44 px`).
- **Seguridad criptográfica 100 % local (`src/lib/localAuth.ts`, `src/lib/authContext.tsx`):**
  - Implementa `AuthAdapter` local usando **Web Crypto API (`PBKDF2-SHA256`, 210.000 iteraciones, salt aleatorio de 16 bytes)** y comparación en tiempo constante.
  - **Cero contraseñas en texto plano:** en `localStorage` (`diario-viajes:auth:v1`) solo se almacena el perfil con salt y verificador derivado; la sesión desbloqueada activa de la pestaña usa un marcador ligero en `sessionStorage` (`diario-viajes:auth-session:v1`). Incluye pausa breve anti-fuerza bruta tras 5 intentos fallidos consecutivos.
  - **Hidratación segura:** `AuthProvider` inicia determinísticamente en `"checking"` durante SSR y primer render cliente, leyendo almacenamiento local en `useEffect`.
- **Pantalla de bienvenida/bloqueo y gestión de cuenta (`AuthGateScreen.tsx`, `AccountModal.tsx`, `TravelDiaryApp.tsx`):**
  - Pantalla bilingüe (`ES | EN`) con inputs sin auto-zoom en iOS (`text-base sm:text-sm`, `autoComplete` estándar, botones mostrar/ocultar clave).
  - **Ocultación total mientras está bloqueado:** `<TravelDiaryAppInner />` no se monta en el DOM cuando el estado es `checking`, `onboarding` o `locked`, impidiendo fugas visuales incluso al invocar impresión / PDF (`Ctrl+P`).
  - **Retrocompatibilidad garantizada:** conserva intactos todos los cuadernos existentes en `diario-viajes:trips:v2` y `diario-viajes:trip:v1`, permite entrar sin contraseña opcionalmente y activarla/cambiarla/desactivarla en cualquier momento desde el botón de acceso en la cabecera, y mantiene las copias de seguridad JSON 100 % libres de credenciales.

---

## 28. Verificación de despliegue gratuito en Vercel (Hito 27 · Memories v1.5.0)

- **Estado de producción:** validado con `npx tsc --noEmit` (`0`), `npx eslint src/ --quiet` (`0`) y `npm run build` (`0`, compilación Next.js `15.5.29` en `10.6s`, exportación estática completa en `out/` con `index.html`, `404.html`, `_next/`, `images/memories-logo.png` y las 11 ilustraciones SVG).
- **Seguridad y despliegue (0 €):** sin archivos `.env` reales ni secretos en el repositorio (solo `.env.example`), `.gitignore` correcto y compatible con el plan gratuito **Hobby** de Vercel sobre HTTPS (lo que habilita Web Crypto API `PBKDF2` en ordenador, Android e iOS). Guía paso a paso de GitHub + Vercel documentada en `REPORTES/27-verificacion-despliegue-vercel.md`.

---

## 29. Repositorio Git local y commit inicial (Hito 28 · Memories v1.5.0)

- **Repositorio inicializado:** Git inicializado en `C:\Users\angela\.gemini\antigravity\scratch\diario-viajes` sobre la rama principal `main` (`MinGit 2.56.1` instalado para el usuario actual en `%LOCALAPPDATA%\Programs\MinGit\cmd` y añadido al `PATH` de usuario).
- **Auditoría de archivos versionados:** `git status` verificado sin archivos sensibles ni artefactos generados (excluidos por `.gitignore`: `.env`, `.env.*`, `node_modules/`, `.next/`, `out/`, `android/`, `ios/`; incluido únicamente `.env.example`).
- **Commit inicial:** creado con el estado verificado de **Memories v1.5.0** (`TSC_EXIT:0`, `ESLINT_EXIT:0`, `BUILD_EXIT:0`), listo para conectar el remoto de GitHub y desplegar en Vercel (`REPORTES/28-inicializacion-git-y-commit-inicial.md`).

---

## 30. Actualización del logotipo oficial «Memories Journal» (Hito 29 · v1.5.1)

- **Nuevo activo oficial (`public/images/memories-logo.jpg`):** procesado a 768×768 px (recorte centrado y equilibrado sobre el sello redondo terracota con maleta, cámara retro, cinta verde salvia *«EST. 2024»* y texto *«MEMORIES JOURNAL»* a partir de `Gemini_Generated_Image_azjmssazjmssazjm.jpeg`) y eliminado el archivo anterior `memories-logo.png` para no dejar activos huérfanos.
- **Integración uniforme sin recortes ni deformaciones (`aspect-square rounded-full object-contain`):** aplicado en `src/app/layout.tsx` (`icon` y `apple`), `AuthGateScreen.tsx`, cabecera principal de `TravelDiaryApp.tsx`, `AccountModal.tsx`, portada del **Álbum imprimible / PDF** (`PrintableAlbumView.tsx`, en los 3 estilos) y portada del **Modo lectura** (`ReadingModeModal.tsx`), con 0 referencias rotas y verificación limpia (`TSC_EXIT:0`, `ESLINT_EXIT:0`, `BUILD_EXIT:0`).
