export type TripKind = "clasico" | "baby_trip" | "reto_personal" | "quedada";

export type EntryCategory =
  | "vuelo"
  | "alojamiento"
  | "restaurante"
  | "actividad"
  | "foto"
  | "nota";

export type WalletPassType = "embarque" | "entrada" | "reserva";

export type ReminderType = "pago" | "reserva" | "pago_reserva";
export type ReminderStatus = "pendiente" | "hecho";
export type ReminderTimingState =
  | "completado"
  | "vencido"
  | "proximo"
  | "programado";

export type AlbumPrintStyle = "scrapbook" | "editorial" | "minimalista";
export type AlbumContentMode = "todo" | "fotos_notas";

export type EssentialCategory =
  | "cafe"
  | "restaurante"
  | "mirador"
  | "tienda"
  | "rincon";

export interface TravelEssential {
  id: string;
  name: string;
  category: EssentialCategory;
  address: string;
  directionsUrl?: string;
  recommendation: string;
  wouldRepeat: boolean;
  linkedEntryId?: string;
  linkedTripDate?: string;
  createdAt: string;
}

export interface NewEssentialInput {
  name: string;
  category: EssentialCategory;
  address: string;
  directionsUrl?: string;
  recommendation: string;
  wouldRepeat: boolean;
  linkedEntryId?: string;
  linkedTripDate?: string;
}

export interface EssentialCategoryMeta {
  id: EssentialCategory;
  label: string;
  shortLabel: string;
  placeholderName: string;
  badgeClasses: string;
  activeChipClasses: string;
  barClasses: string;
  dotClasses: string;
}

export type ExpenseCurrency = "EUR" | "USD" | "GBP";

export type ExpenseCategory =
  | "transporte"
  | "alojamiento"
  | "comida"
  | "entradas"
  | "otros";

export interface TripParticipant {
  id: string;
  name: string;
}

export interface SharedExpense {
  id: string;
  title: string;
  amount: number;
  currency: ExpenseCurrency;
  category: ExpenseCategory;
  paidById: string;
  splitBetweenIds: string[];
  date?: string; // Formato YYYY-MM-DD (opcional)
  notes?: string;
  createdAt: string;
}

export interface NewSharedExpenseInput {
  title: string;
  amount: number;
  currency: ExpenseCurrency;
  category: ExpenseCategory;
  paidById: string;
  splitBetweenIds: string[];
  date?: string;
  notes?: string;
}

export interface ExpenseCategoryMeta {
  id: ExpenseCategory;
  label: string;
  badgeClasses: string;
  activeChipClasses: string;
  dotClasses: string;
}

export type MeetupContributionCategory =
  | "comida"
  | "bebida"
  | "hielo_menaje"
  | "extras";

export type MeetupContributionStatus = "pendiente" | "listo";

export interface MeetupContribution {
  id: string;
  item: string;
  category: MeetupContributionCategory;
  assigneeId?: string; // ID de participante en Trip.participants (opcional: "Sin asignar")
  quantity?: string; // Ej. "2 bolsas", "6 botellas", "1 tarta"
  estimatedCost?: string; // Opcional: ej. "18 €"
  status: MeetupContributionStatus;
  notes?: string;
  createdAt: string;
}

export interface NewMeetupContributionInput {
  item: string;
  category: MeetupContributionCategory;
  assigneeId?: string;
  quantity?: string;
  estimatedCost?: string;
  status?: MeetupContributionStatus;
  notes?: string;
}

export interface MeetupContributionCategoryMeta {
  id: MeetupContributionCategory;
  label: string;
  shortLabel: string;
  placeholderItem: string;
  badgeClasses: string;
  activeChipClasses: string;
  dotClasses: string;
}

export interface GuitarSong {
  id: string;
  title: string;
  artist?: string;
  keyOrCapo?: string; // Ej. "Sol M · Cejilla traste 2"
  rhythmNote?: string; // Ej. "Rasgueo ↓ ↓ ↑ ↑ ↓ ↑ · Tempo medio"
  chordsOrTab?: string; // Acordes o tablatura ASCII (monoespaciada)
  lyrics: string; // Letra con marcas opcionales de acordes
  createdAt: string;
}

export interface NewGuitarSongInput {
  title: string;
  artist?: string;
  keyOrCapo?: string;
  rhythmNote?: string;
  chordsOrTab?: string;
  lyrics: string;
}

export interface PrintableAlbumConfig {
  customTitle: string;
  dedication: string;
  coverPhotoUrl?: string;
  contentMode: AlbumContentMode;
  giftPrivacyMode: boolean;
  includeLocations: boolean;
  includeTimes: boolean;
  includeDayCapsules?: boolean;
  includeRouteMap?: boolean;
  includeEssentials?: boolean;
  includeDirectionsLinks?: boolean;
  includeExpensesSummary?: boolean;
  includeFutureLetters?: boolean;
  highlightFutureLettersSection?: boolean;
  includeBabyMetrics?: boolean;
  includeBabyHealthRecords?: boolean;
  includeChallengeProgress?: boolean;
  includeChallengeFeelings?: boolean;
  includeSongbook?: boolean;
  includeMeetupList?: boolean;
  includeEpilogue?: boolean;
  style: AlbumPrintStyle;
}

export type AtmosphereTag =
  | "sol"
  | "lluvia"
  | "atardecer"
  | "risas"
  | "relax"
  | "descubrimiento"
  | "magia"
  | "gastronomia";

export interface AtmosphereTagMeta {
  id: AtmosphereTag;
  label: string;
  stampCode: string;
  badgeClasses: string;
  activeClasses: string;
}

export interface DayCapsule {
  highlight?: string; // Momento o detalle destacado del día
  quoteOrSong?: string; // Frase o canción del día
  moodNote?: string; // Sensación breve o apunte de ambiente
  updatedAt?: string;
}

export function hasDayCapsule(capsule?: DayCapsule): boolean {
  if (!capsule) return false;
  return Boolean(
    capsule.highlight?.trim() ||
      capsule.quoteOrSong?.trim() ||
      capsule.moodNote?.trim(),
  );
}

export type NextTimeCategory = "lugar" | "plan" | "idea" | "pendiente";

export interface NextTimeIdea {
  id: string;
  text: string;
  category: NextTimeCategory;
  note?: string;
  done: boolean;
  createdAt: string;
}

export interface NewNextTimeIdeaInput {
  text: string;
  category: NextTimeCategory;
  note?: string;
}

export interface NextTimeCategoryMeta {
  id: NextTimeCategory;
  label: string;
  badgeClasses: string;
  activeClasses: string;
}

export interface TripEpilogue {
  summary?: string; // Balance, aprendizaje o recuerdo final del cuaderno
  closingSongOrPhrase?: string; // Canción, cita o frase de cierre
  farewell?: string; // Dedicatoria o despedida
  updatedAt?: string;
}

export function hasTripEpilogue(epilogue?: TripEpilogue): boolean {
  if (!epilogue) return false;
  return Boolean(
    epilogue.summary?.trim() ||
      epilogue.closingSongOrPhrase?.trim() ||
      epilogue.farewell?.trim(),
  );
}

export function isPdfAttachment(url?: string, mimeType?: string): boolean {
  if (!url) return false;
  if (mimeType === "application/pdf") return true;
  const lower = url.toLowerCase();
  return (
    lower.startsWith("data:application/pdf") ||
    lower.endsWith(".pdf")
  );
}

export interface ChallengeFeelings {
  beforeMood?: string; // Ánimo al empezar (ej. "Con ganas", "Concentrado")
  beforeEnergy?: string; // Energía inicial (ej. "Alta", "Media")
  afterMood?: string; // Ánimo al terminar (ej. "Orgulloso", "Reto superado")
  afterFatigue?: string; // Cansancio / piernas (ej. "Moderado", "Piernas cargadas")
  takeaway?: string; // Aprendizaje o nota breve al terminar
}

export interface ChallengeGoalConfig {
  targetStages?: number; // Meta opcional de etapas/hitos (ej. 3, 5, 10)
  targetSummary?: string; // Meta descriptiva opcional (ej. "42 km · +2.100 m")
}

export type BabyVaccineStatus = "aplicada" | "pendiente";

export interface BabyVaccineRecord {
  id: string;
  name: string;
  stageOrAge?: string;
  date: string; // Formato YYYY-MM-DD (aplicada o prevista)
  status: BabyVaccineStatus;
  center?: string;
  notes?: string;
  createdAt: string;
}

export interface NewBabyVaccineInput {
  name: string;
  stageOrAge?: string;
  date: string;
  status: BabyVaccineStatus;
  center?: string;
  notes?: string;
}

export type BabyIllnessStatus = "en_curso" | "recuperado";

export interface BabyIllnessRecord {
  id: string;
  title: string;
  symptoms?: string;
  startDate: string; // Formato YYYY-MM-DD
  endDate?: string; // Formato YYYY-MM-DD (opcional)
  temperature?: string;
  status: BabyIllnessStatus;
  careNotes?: string;
  createdAt: string;
}

export interface NewBabyIllnessInput {
  title: string;
  symptoms?: string;
  startDate: string;
  endDate?: string;
  temperature?: string;
  status: BabyIllnessStatus;
  careNotes?: string;
}

export interface BabyGrowthMetrics {
  ageOrWeek?: string; // Opcional: semana de embarazo o edad/mes (ej. "Semana 20", "3 meses")
  weight?: string; // Opcional: peso orientativo (ej. "3,380 kg", "6,2 kg")
  height?: string; // Opcional: talla orientativa (ej. "50 cm", "61 cm")
  evolutionNote?: string; // Opcional: nota breve de evolución
}

export interface TravelEntry {
  id: string;
  category: EntryCategory;
  title: string;
  date: string; // Formato YYYY-MM-DD
  time?: string; // Formato HH:mm
  location?: string;
  directionsUrl?: string; // Opcional (Viaje clásico): enlace personalizado de «Cómo llegar»
  stageLabel?: string; // Opcional: etapa o hito (ej. "Semana 20 · Ecografía", "Etapa 1", "Meta superada")
  featuredOnRoute?: boolean; // Opcional: parada destacada en el mapa visual de viaje clásico
  isFirstTime?: boolean; // Opcional (Baby trip): hito especial o "primera vez"
  firstTimeLabel?: string; // Opcional (Baby trip): etiqueta del hito (ej. "Primera sonrisa", "Primeros pasos")
  isFutureLetter?: boolean; // Opcional (Baby trip): modo "Carta para el futuro"
  letterOpenWhen?: string; // Opcional (Baby trip): cuándo abrir la carta (ej. "Cuando cumplas 18 años")
  babyMetrics?: BabyGrowthMetrics; // Opcional (Baby trip): medidas/crecimiento orientativos
  stageCompleted?: boolean; // Opcional (Reto personal): etapa o hito marcado como completado
  challengeFeelings?: ChallengeFeelings; // Opcional (Reto personal): sensaciones antes y después
  atmosphereTags?: AtmosphereTag[]; // Opcional (todos los modos): sellos artesanales de ambiente/emoción
  notes?: string;
  bookingCode?: string;
  photoUrl?: string;
  createdAt: string;
}

export interface NewEntryInput {
  category: EntryCategory;
  title: string;
  date: string;
  time?: string;
  location?: string;
  directionsUrl?: string;
  stageLabel?: string;
  isFirstTime?: boolean;
  firstTimeLabel?: string;
  isFutureLetter?: boolean;
  letterOpenWhen?: string;
  babyMetrics?: BabyGrowthMetrics;
  stageCompleted?: boolean;
  challengeFeelings?: ChallengeFeelings;
  atmosphereTags?: AtmosphereTag[];
  notes?: string;
  bookingCode?: string;
  photoUrl?: string;
}

export interface WalletPass {
  id: string;
  type: WalletPassType;
  title: string;
  date: string; // Formato YYYY-MM-DD (vincula con el día del viaje)
  time?: string; // Formato HH:mm
  location?: string;
  bookingCode?: string;
  notes?: string;
  attachmentUrl?: string; // Captura, imagen o PDF local del pase/ticket
  attachmentMimeType?: string; // Ej. "application/pdf" o "image/png"
  attachmentFileName?: string; // Nombre original del archivo adjunto
  pinned?: boolean; // Anclado en acceso rápido
  linkedEntryId?: string; // Vínculo opcional con un evento/recuerdo concreto del álbum
  createdAt: string;
}

export interface NewWalletPassInput {
  type: WalletPassType;
  title: string;
  date: string;
  time?: string;
  location?: string;
  bookingCode?: string;
  notes?: string;
  attachmentUrl?: string;
  attachmentMimeType?: string;
  attachmentFileName?: string;
  pinned?: boolean;
  linkedEntryId?: string;
}

export interface TravelReminder {
  id: string;
  type: ReminderType;
  title: string;
  message: string;
  amountOrRef?: string; // Importe o referencia opcional (ej. "280 € · CBA-8492")
  remindDate: string; // Formato YYYY-MM-DD
  remindTime: string; // Formato HH:mm
  status: ReminderStatus;
  pinned?: boolean; // Anclado en acceso rápido cuando es urgente
  linkedWalletPassId?: string;
  linkedEntryId?: string;
  linkedTripDate?: string; // Día del viaje vinculado (YYYY-MM-DD)
  createdAt: string;
  completedAt?: string;
}

export interface NewReminderInput {
  type: ReminderType;
  title: string;
  message: string;
  amountOrRef?: string;
  remindDate: string;
  remindTime: string;
  linkedWalletPassId?: string;
  linkedEntryId?: string;
  linkedTripDate?: string;
}

export interface Trip {
  id: string;
  kind: TripKind;
  title: string;
  subtitle: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  travelers: string;
  entries: TravelEntry[];
  walletPasses: WalletPass[];
  reminders: TravelReminder[];
  essentials?: TravelEssential[];
  participants?: TripParticipant[];
  sharedExpenses?: SharedExpense[];
  meetupContributions?: MeetupContribution[];
  guitarSongs?: GuitarSong[];
  babyVaccines?: BabyVaccineRecord[];
  babyIllnesses?: BabyIllnessRecord[];
  challengeGoal?: ChallengeGoalConfig;
  dayCapsules?: Record<string, DayCapsule>;
  nextTimeIdeas?: NextTimeIdea[];
  epilogue?: TripEpilogue;
  printConfig?: PrintableAlbumConfig;
}

export interface TripFormInput {
  kind: TripKind;
  title: string;
  subtitle: string;
  destination: string;
  startDate: string;
  endDate: string;
  travelers: string;
  useSampleTemplate?: boolean;
}

export interface DayGroup {
  date: string;
  dayNumber: number;
  heading: string;
  shortLabel: string;
  entries: TravelEntry[];
}

export interface CategoryMeta {
  id: EntryCategory;
  label: string;
  pluralLabel: string;
  stampLabel: string;
  placeholderTitle: string;
  supportsBookingCode: boolean;
  supportsPhoto: boolean;
  badgeClasses: string;
  activeChipClasses: string;
  dotClasses: string;
}

export interface WalletPassMeta {
  id: WalletPassType;
  label: string;
  shortLabel: string;
  stampLabel: string;
  placeholderTitle: string;
  placeholderLocation: string;
  badgeClasses: string;
  activeChipClasses: string;
  cardClasses: string;
  headerBgClasses: string;
  dotClasses: string;
}

export interface ReminderTypeMeta {
  id: ReminderType;
  label: string;
  shortLabel: string;
  placeholderTitle: string;
  placeholderMessage: string;
  badgeClasses: string;
  activeChipClasses: string;
  dotClasses: string;
}

export interface TripKindMeta {
  id: TripKind;
  label: string;
  shortLabel: string;
  description: string;
  coverBadge: string;
  destinationLabel: string;
  destinationPlaceholder: string;
  travelersLabel: string;
  travelersPlaceholder: string;
  titlePlaceholder: string;
  subtitlePlaceholder: string;
}

export const TRIP_KINDS: readonly TripKindMeta[] = [
  {
    id: "clasico",
    label: "Viaje clásico / geográfico",
    shortLabel: "Viaje clásico",
    description:
      "Escapadas, rutas y vacaciones con vuelos, alojamientos, restaurantes, actividades, fotos y wallet de pases.",
    coverBadge: "Cuaderno de viaje · Ruta clásica",
    destinationLabel: "Destino o ruta",
    destinationPlaceholder: "Ej. Portugal · Lisboa y Sintra",
    travelersLabel: "Viajeros",
    travelersPlaceholder: "Ej. 2 viajeros",
    titlePlaceholder: "Ej. Escapada a Lisboa y Sintra",
    subtitlePlaceholder:
      "Ej. Cuaderno de viaje entre miradores, tranvías y buenos cafés",
  },
  {
    id: "baby_trip",
    label: "Viaje personal · «Baby trip»",
    shortLabel: "Baby trip",
    description:
      "Diario y álbum desde el embarazo hasta los hitos del bebé: ecografías, citas, primeras veces, fotos y notas.",
    coverBadge: "Viaje personal · Baby trip",
    destinationLabel: "Etapa o lugar especial",
    destinationPlaceholder: "Ej. Del embarazo al primer año · Casa",
    travelersLabel: "Protagonistas / familia",
    travelersPlaceholder: "Ej. Mamá, papá y Leo",
    titlePlaceholder: "Ej. Baby trip · La llegada de Leo",
    subtitlePlaceholder:
      "Ej. Desde el primer latido en ecografía hasta sus primeros pasos",
  },
  {
    id: "reto_personal",
    label: "Retos personales",
    shortLabel: "Reto personal",
    description:
      "Rutas por etapas, travesías, desafíos deportivos o metas personales con dorsales, refugios, hitos y bitácora.",
    coverBadge: "Reto personal · Ruta por etapas",
    destinationLabel: "Ruta, travesía o meta",
    destinationPlaceholder: "Ej. Travesía de los Picos · 42 km",
    travelersLabel: "Participantes / equipo",
    travelersPlaceholder: "Ej. En solitario / Equipo montaña",
    titlePlaceholder: "Ej. Travesía de los Picos · 3 etapas",
    subtitlePlaceholder:
      "Ej. Bitácora de preparación, etapas, refugios y meta superada",
  },
  {
    id: "quedada",
    label: "Quedadas o encuentros",
    shortLabel: "Quedada",
    description:
      "Reuniones con amigos, comidas, cenas, escapadas de grupo o celebraciones con reparto de compras y cancionero de guitarra.",
    coverBadge: "Quedada · Encuentro y sobremesa",
    destinationLabel: "Lugar del encuentro",
    destinationPlaceholder: "Ej. Casa rural en la sierra · Patio",
    travelersLabel: "Grupo / asistentes",
    travelersPlaceholder: "Ej. Ángela, Marcos, Lucía y Dani",
    titlePlaceholder: "Ej. Barbacoa de otoño y guitarras",
    subtitlePlaceholder:
      "Ej. Encuentro de fin de semana entre brasas, brindis y canciones",
  },
] as const;

export const MEETUP_STAGE_SUGGESTIONS: readonly string[] = [
  "Preparativos",
  "Llegada",
  "Aperitivo",
  "Comida / Barbacoa",
  "Sobremesa y guitarras",
  "Cena / Celebración",
  "Despedida",
] as const;

export const BABY_STAGE_SUGGESTIONS: readonly string[] = [
  "Primer trimestre",
  "Semana 12 · Embarazo",
  "Semana 20 · Ecografía",
  "Tercer trimestre",
  "Nacimiento",
  "1 mes",
  "3 meses",
  "6 meses",
  "Primeros pasos",
  "1 año",
] as const;

export const BABY_FIRST_TIME_SUGGESTIONS: readonly string[] = [
  "Primera ecografía",
  "Primer latido",
  "Primeras pataditas",
  "Nacimiento",
  "Primera sonrisa",
  "Primera carcajada",
  "Primer diente",
  "Primera papilla",
  "Primeros pasos",
  "Primera palabra",
] as const;

export const BABY_LETTER_OPEN_WHEN_SUGGESTIONS: readonly string[] = [
  "Cuando aprendas a leer",
  "En tu primer cumpleaños",
  "Cuando cumplas 18 años",
  "Un día que necesites un abrazo",
] as const;

export const BABY_VACCINE_STAGE_SUGGESTIONS: readonly string[] = [
  "Semana 28 · Embarazo",
  "Recién nacido",
  "2 meses",
  "4 meses",
  "6 meses",
  "11 meses",
  "12 meses",
  "15 meses",
] as const;

export function hasBabyGrowthMetrics(metrics?: BabyGrowthMetrics): boolean {
  if (!metrics) return false;
  return Boolean(
    metrics.ageOrWeek?.trim() ||
      metrics.weight?.trim() ||
      metrics.height?.trim() ||
      metrics.evolutionNote?.trim(),
  );
}

export const CHALLENGE_STAGE_SUGGESTIONS: readonly string[] = [
  "Preparación",
  "Etapa 1",
  "Etapa 2",
  "Etapa 3",
  "Hito clave",
  "Día de prueba",
  "Avituallamiento",
  "Meta superada",
] as const;

export const CHALLENGE_BEFORE_MOOD_SUGGESTIONS: readonly string[] = [
  "Con ganas",
  "Ilusionado",
  "Concentrado",
  "Nervios buenos",
  "Con respeto",
] as const;

export const CHALLENGE_ENERGY_SUGGESTIONS: readonly string[] = [
  "Alta",
  "Buena",
  "Media",
  "Justa",
] as const;

export const CHALLENGE_AFTER_MOOD_SUGGESTIONS: readonly string[] = [
  "Orgulloso",
  "Feliz",
  "Fuerte",
  "Aliviado",
  "Reto superado",
] as const;

export const CHALLENGE_FATIGUE_SUGGESTIONS: readonly string[] = [
  "Ligero",
  "Moderado",
  "Piernas cargadas",
  "Agotado pero feliz",
] as const;

export function hasChallengeFeelings(feelings?: ChallengeFeelings): boolean {
  if (!feelings) return false;
  return Boolean(
    feelings.beforeMood?.trim() ||
      feelings.beforeEnergy?.trim() ||
      feelings.afterMood?.trim() ||
      feelings.afterFatigue?.trim() ||
      feelings.takeaway?.trim(),
  );
}

export const ENTRY_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: "vuelo",
    label: "Vuelo",
    pluralLabel: "Vuelos",
    stampLabel: "TARJETA DE EMBARQUE",
    placeholderTitle: "Ej. Vuelo Madrid → Lisboa (IB3102)",
    supportsBookingCode: true,
    supportsPhoto: false,
    badgeClasses: "bg-[#D9EAF3] text-[#1E445D] border-[#8EB5CC]",
    activeChipClasses: "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#2B5B78]",
  },
  {
    id: "alojamiento",
    label: "Alojamiento",
    pluralLabel: "Alojamientos",
    stampLabel: "ETIQUETA DE ESTANCIA",
    placeholderTitle: "Ej. Check-in en Casa do Bairro Alto",
    supportsBookingCode: true,
    supportsPhoto: false,
    badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
    activeChipClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#73425B]",
  },
  {
    id: "restaurante",
    label: "Restaurante",
    pluralLabel: "Restaurantes",
    stampLabel: "FICHA GASTRONÓMICA",
    placeholderTitle: "Ej. Cena en Taberna da Rua das Flores",
    supportsBookingCode: true,
    supportsPhoto: false,
    badgeClasses: "bg-[#FBE6BD] text-[#6E3F10] border-[#D9A958]",
    activeChipClasses: "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#C27824]",
  },
  {
    id: "actividad",
    label: "Actividad",
    pluralLabel: "Actividades",
    stampLabel: "PASE Y RUTA",
    placeholderTitle: "Ej. Visita a Quinta da Regaleira",
    supportsBookingCode: true,
    supportsPhoto: false,
    badgeClasses: "bg-[#D9ECDD] text-[#224A33] border-[#8FB79A]",
    activeChipClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#3C6C50]",
  },
  {
    id: "foto",
    label: "Foto",
    pluralLabel: "Fotos",
    stampLabel: "REVELADO",
    placeholderTitle: "Ej. Atardecer sobre el río Tajo",
    supportsBookingCode: false,
    supportsPhoto: true,
    badgeClasses: "bg-[#F7DCD2] text-[#7D311E] border-[#D79A87]",
    activeChipClasses: "border-[#973C26] bg-[#B85334] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#B85334]",
  },
  {
    id: "nota",
    label: "Nota",
    pluralLabel: "Notas",
    stampLabel: "DIARIO DE CAMPO",
    placeholderTitle: "Ej. Sensaciones del primer paseo",
    supportsBookingCode: false,
    supportsPhoto: false,
    badgeClasses: "bg-[#F1E2BF] text-[#5B411E] border-[#C9AF79]",
    activeChipClasses: "border-[#6F522B] bg-[#886638] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#886638]",
  },
] as const;

const BABY_CATEGORY_OVERRIDES: Record<
  EntryCategory,
  Pick<CategoryMeta, "label" | "pluralLabel" | "stampLabel" | "placeholderTitle">
> = {
  vuelo: {
    label: "Cita / Eco",
    pluralLabel: "Citas y ecografías",
    stampLabel: "CONTROL · ECOGRAFÍA",
    placeholderTitle: "Ej. Ecografía semana 20 o revisión pediatra",
  },
  alojamiento: {
    label: "Etapa / Nido",
    pluralLabel: "Etapas y preparativos",
    stampLabel: "ETAPA · HOGAR",
    placeholderTitle: "Ej. Montando su cuna y habitación",
  },
  restaurante: {
    label: "Cuidado",
    pluralLabel: "Cuidados y alimentación",
    stampLabel: "CUIDADO · ALIMENTACIÓN",
    placeholderTitle: "Ej. Primera papilla o seguimiento de peso",
  },
  actividad: {
    label: "Hito / 1.ª vez",
    pluralLabel: "Hitos del bebé",
    stampLabel: "HITO DEL BEBÉ",
    placeholderTitle: "Ej. Primera sonrisa, primer diente o primeros pasos",
  },
  foto: {
    label: "Foto / Eco",
    pluralLabel: "Fotos y ecografías",
    stampLabel: "ÁLBUM · RECUERDO",
    placeholderTitle: "Ej. Recuerdo de su ecografía o primeros patucos",
  },
  nota: {
    label: "Carta / Nota",
    pluralLabel: "Cartas y notas",
    stampLabel: "DIARIO DEL BEBÉ",
    placeholderTitle: "Ej. Carta del día que escuchamos tu latido",
  },
};

const CHALLENGE_CATEGORY_OVERRIDES: Record<
  EntryCategory,
  Pick<CategoryMeta, "label" | "pluralLabel" | "stampLabel" | "placeholderTitle">
> = {
  vuelo: {
    label: "Salida / Ruta",
    pluralLabel: "Salidas y traslados",
    stampLabel: "SALIDA · CONTROL",
    placeholderTitle: "Ej. Recogida de dorsal o traslado al inicio de etapa",
  },
  alojamiento: {
    label: "Refugio / Base",
    pluralLabel: "Refugios y campamentos",
    stampLabel: "REFUGIO · BASE",
    placeholderTitle: "Ej. Noche en Refugio de Vega Alta",
  },
  restaurante: {
    label: "Avituallamiento",
    pluralLabel: "Avituallamientos",
    stampLabel: "ENERGÍA · PARADA",
    placeholderTitle: "Ej. Cena de recuperación o punto de avituallamiento",
  },
  actividad: {
    label: "Etapa / Hito",
    pluralLabel: "Etapas e hitos",
    stampLabel: "ETAPA · RETO",
    placeholderTitle: "Ej. Etapa 1 (18 km) o Meta superada en cumbre",
  },
  foto: {
    label: "Foto / Cumbre",
    pluralLabel: "Fotos de logro",
    stampLabel: "POSTAL · LOGRO",
    placeholderTitle: "Ej. Amanecer en la cima o foto de llegada",
  },
  nota: {
    label: "Bitácora",
    pluralLabel: "Bitácora del reto",
    stampLabel: "BITÁCORA DE RETO",
    placeholderTitle: "Ej. Sensaciones de piernas, ritmo y material",
  },
};

const MEETUP_CATEGORY_OVERRIDES: Record<
  EntryCategory,
  Pick<CategoryMeta, "label" | "pluralLabel" | "stampLabel" | "placeholderTitle">
> = {
  vuelo: {
    label: "Llegada / Plan",
    pluralLabel: "Llegadas y planes",
    stampLabel: "PUNTO DE ENCUENTRO",
    placeholderTitle: "Ej. Llegada de coches y reparto de habitaciones",
  },
  alojamiento: {
    label: "Casa / Sitio",
    pluralLabel: "Casas y espacios",
    stampLabel: "CASA · ENCUENTRO",
    placeholderTitle: "Ej. Casa rural El Pinar · Llaves y jardín",
  },
  restaurante: {
    label: "Comida / Barra",
    pluralLabel: "Comidas y bebidas",
    stampLabel: "MESA Y BRINDIS",
    placeholderTitle: "Ej. Barbacoa al mediodía o vermut en el porche",
  },
  actividad: {
    label: "Sobremesa / Plan",
    pluralLabel: "Planes y música",
    stampLabel: "SOBREMESA · MÚSICA",
    placeholderTitle: "Ej. Sesión acústica con guitarras junto al fuego",
  },
  foto: {
    label: "Foto grupo",
    pluralLabel: "Fotos de grupo",
    stampLabel: "RECUERDO DE GRUPO",
    placeholderTitle: "Ej. Foto de familia en el porche al atardecer",
  },
  nota: {
    label: "Anécdota",
    pluralLabel: "Anécdotas",
    stampLabel: "CUADERNO DE QUEDADA",
    placeholderTitle: "Ej. Frases míticas de la noche y promesas de repetir",
  },
};

export const WALLET_PASS_TYPES: readonly WalletPassMeta[] = [
  {
    id: "embarque",
    label: "Tarjeta de embarque / transporte",
    shortLabel: "Embarque",
    stampLabel: "EMBARQUE · TRANSPORTE",
    placeholderTitle: "Ej. Tarjeta de embarque MAD → LIS (IB3102)",
    placeholderLocation: "Ej. Terminal 4 · Puerta H14 · Asiento 12A",
    badgeClasses: "bg-[#D9EAF3] text-[#1E445D] border-[#8EB5CC]",
    activeChipClasses: "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
    cardClasses:
      "ticket-notches border-[#9EBED2] bg-[#EDF5F9] shadow-[0_4px_12px_rgba(32,68,94,0.12)]",
    headerBgClasses: "bg-[#2B5B78] text-[#FFFDF8]",
    dotClasses: "bg-[#2B5B78]",
  },
  {
    id: "entrada",
    label: "Ticket de excursión / entrada",
    shortLabel: "Entrada",
    stampLabel: "ENTRADA · EXCURSIÓN",
    placeholderTitle: "Ej. Entrada Quinta da Regaleira (2 adultos)",
    placeholderLocation: "Ej. Acceso principal · Taquilla norte",
    badgeClasses: "bg-[#D9ECDD] text-[#224A33] border-[#8FB79A]",
    activeChipClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
    cardClasses:
      "border-[#9BC0A4] bg-[#EDF6EE] shadow-[0_4px_12px_rgba(44,82,58,0.11)]",
    headerBgClasses: "bg-[#3C6C50] text-[#FFFDF8]",
    dotClasses: "bg-[#3C6C50]",
  },
  {
    id: "reserva",
    label: "Reserva de alojamiento / restaurante / servicio",
    shortLabel: "Reserva",
    stampLabel: "RESERVA CONFIRMADA",
    placeholderTitle: "Ej. Confirmación Casa do Bairro Alto",
    placeholderLocation: "Ej. Rua da Rosa 148, Lisboa",
    badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
    activeChipClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
    cardClasses:
      "border-[#CFAAB9] bg-[#F8EFF3] shadow-[0_4px_12px_rgba(95,52,74,0.11)]",
    headerBgClasses: "bg-[#73425B] text-[#FFFDF8]",
    dotClasses: "bg-[#73425B]",
  },
] as const;

const BABY_WALLET_OVERRIDES: Record<
  WalletPassType,
  Pick<
    WalletPassMeta,
    "label" | "shortLabel" | "stampLabel" | "placeholderTitle" | "placeholderLocation"
  >
> = {
  embarque: {
    label: "Cita médica / volante de ecografía",
    shortLabel: "Cita / Eco",
    stampLabel: "CITA · CONTROL",
    placeholderTitle: "Ej. Volante ecografía semana 20",
    placeholderLocation: "Ej. Unidad de Obstetricia · Consulta 4B",
  },
  entrada: {
    label: "Taller / clase / sesión especial",
    shortLabel: "Sesión / Taller",
    stampLabel: "SESIÓN · EVENTO",
    placeholderTitle: "Ej. Sesión de fotos recién nacido o taller de parto",
    placeholderLocation: "Ej. Estudio Luz Cálida · Sala 2",
  },
  reserva: {
    label: "Reserva clínica / servicio / compra bebé",
    shortLabel: "Reserva",
    stampLabel: "RESERVA · CUIDADO",
    placeholderTitle: "Ej. Reserva carrito o revisión pediátrica",
    placeholderLocation: "Ej. Clínica Maternal · Planta 2",
  },
};

const CHALLENGE_WALLET_OVERRIDES: Record<
  WalletPassType,
  Pick<
    WalletPassMeta,
    "label" | "shortLabel" | "stampLabel" | "placeholderTitle" | "placeholderLocation"
  >
> = {
  embarque: {
    label: "Dorsal / credencial / transporte de salida",
    shortLabel: "Dorsal / Pase",
    stampLabel: "DORSAL · CREDENCIAL",
    placeholderTitle: "Ej. Dorsal #0418 · Travesía de los Picos",
    placeholderLocation: "Ej. Arco de salida · Control de dorsales",
  },
  entrada: {
    label: "Pase de etapa / acceso a prueba o parque",
    shortLabel: "Pase etapa",
    stampLabel: "PASE · PRUEBA",
    placeholderTitle: "Ej. Permiso acceso cumbre o inscripción prueba",
    placeholderLocation: "Ej. Punto de control Etapa 2",
  },
  reserva: {
    label: "Reserva de refugio / albergue / inscripción",
    shortLabel: "Refugio / Res.",
    stampLabel: "REFUGIO · INSCRIPCIÓN",
    placeholderTitle: "Ej. Reserva Refugio de Vega Alta (media pensión)",
    placeholderLocation: "Ej. Senda Collado de la Vega · 1.680 m",
  },
};

const MEETUP_WALLET_OVERRIDES: Record<
  WalletPassType,
  Pick<
    WalletPassMeta,
    "label" | "shortLabel" | "stampLabel" | "placeholderTitle" | "placeholderLocation"
  >
> = {
  embarque: {
    label: "Acceso / indicaciones / coche compartido",
    shortLabel: "Acceso / Ruta",
    stampLabel: "ACCESO · GRUPO",
    placeholderTitle: "Ej. Código verja finca o reparto de coches",
    placeholderLocation: "Ej. Camino del Pinar 14 · Aparcamiento lateral",
  },
  entrada: {
    label: "Entrada / plan / actividad de grupo",
    shortLabel: "Plan / Ticket",
    stampLabel: "PLAN DE GRUPO",
    placeholderTitle: "Ej. Entradas concierto o visita a bodega",
    placeholderLocation: "Ej. Acceso principal · Grupo de 6",
  },
  reserva: {
    label: "Reserva de casa rural / mesa / catering",
    shortLabel: "Reserva casa",
    stampLabel: "RESERVA · ENCUENTRO",
    placeholderTitle: "Ej. Reserva Casa Rural El Pinar o mesa sábado",
    placeholderLocation: "Ej. Check-in 16:00 · Llaves en cajetín",
  },
};

export const REMINDER_TYPES: readonly ReminderTypeMeta[] = [
  {
    id: "pago",
    label: "Pago previo",
    shortLabel: "Pago previo",
    placeholderTitle: "Ej. Abonar fianza o inscripción",
    placeholderMessage:
      "Comprobar cargo sin comisión, verificar tarjeta y guardar comprobante.",
    badgeClasses: "bg-[#FBE6BD] text-[#6E3F10] border-[#D9A958]",
    activeChipClasses: "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#B4691E]",
  },
  {
    id: "reserva",
    label: "Reserva pendiente",
    shortLabel: "Reserva",
    placeholderTitle: "Ej. Confirmar dorsal, refugio o check-in",
    placeholderMessage:
      "Confirmar horario con antelación y guardar el pase o credencial en la Wallet.",
    badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
    activeChipClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#73425B]",
  },
  {
    id: "pago_reserva",
    label: "Pago y reserva",
    shortLabel: "Pago + reserva",
    placeholderTitle: "Ej. Inscripción, seguro o entradas con cupo",
    placeholderMessage:
      "Confirmar disponibilidad, realizar el pago y adjuntar el justificante a la Wallet.",
    badgeClasses: "bg-[#F7DCD2] text-[#7D311E] border-[#D79A87]",
    activeChipClasses: "border-[#973C26] bg-[#B85334] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#B85334]",
  },
] as const;

export function getTripKindMeta(kind: TripKind): TripKindMeta {
  return TRIP_KINDS.find((item) => item.id === kind) ?? TRIP_KINDS[0];
}

export function getCategoryMeta(
  category: EntryCategory,
  tripKind: TripKind = "clasico",
): CategoryMeta {
  const base =
    ENTRY_CATEGORIES.find((item) => item.id === category) ?? ENTRY_CATEGORIES[5];
  if (tripKind === "baby_trip") {
    return {
      ...base,
      ...BABY_CATEGORY_OVERRIDES[category],
    };
  }
  if (tripKind === "reto_personal") {
    return {
      ...base,
      ...CHALLENGE_CATEGORY_OVERRIDES[category],
    };
  }
  if (tripKind === "quedada") {
    return {
      ...base,
      ...MEETUP_CATEGORY_OVERRIDES[category],
    };
  }
  return base;
}

export function getWalletPassMeta(
  type: WalletPassType,
  tripKind: TripKind = "clasico",
): WalletPassMeta {
  const base =
    WALLET_PASS_TYPES.find((item) => item.id === type) ?? WALLET_PASS_TYPES[2];
  if (tripKind === "baby_trip") {
    return {
      ...base,
      ...BABY_WALLET_OVERRIDES[type],
    };
  }
  if (tripKind === "reto_personal") {
    return {
      ...base,
      ...CHALLENGE_WALLET_OVERRIDES[type],
    };
  }
  if (tripKind === "quedada") {
    return {
      ...base,
      ...MEETUP_WALLET_OVERRIDES[type],
    };
  }
  return base;
}

export const ESSENTIAL_CATEGORIES: readonly EssentialCategoryMeta[] = [
  {
    id: "cafe",
    label: "Café / Dulce",
    shortLabel: "Café",
    placeholderName: "Ej. Fabrica Coffee Roasters o Casa Piriquita",
    badgeClasses: "bg-[#F5E4CC] text-[#6E3E14] border-[#D4AD7A]",
    activeChipClasses: "border-[#7E4716] bg-[#9B5B24] text-[#FFFDF8] shadow-xs",
    barClasses: "bg-[#9B5B24]",
    dotClasses: "bg-[#9B5B24]",
  },
  {
    id: "restaurante",
    label: "Restaurante",
    shortLabel: "Restaurante",
    placeholderName: "Ej. Taberna da Rua das Flores",
    badgeClasses: "bg-[#FBE6BD] text-[#6E3F10] border-[#D9A958]",
    activeChipClasses: "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
    barClasses: "bg-[#B4691E]",
    dotClasses: "bg-[#B4691E]",
  },
  {
    id: "mirador",
    label: "Mirador / Paseo",
    shortLabel: "Mirador",
    placeholderName: "Ej. Miradouro da Senhora do Monte",
    badgeClasses: "bg-[#D9ECDD] text-[#224A33] border-[#8FB79A]",
    activeChipClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
    barClasses: "bg-[#3C6C50]",
    dotClasses: "bg-[#3C6C50]",
  },
  {
    id: "tienda",
    label: "Tienda / Librería",
    shortLabel: "Tienda",
    placeholderName: "Ej. Librería Bertrand o cerámica artesanal",
    badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
    activeChipClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
    barClasses: "bg-[#73425B]",
    dotClasses: "bg-[#73425B]",
  },
  {
    id: "rincon",
    label: "Rincón especial",
    shortLabel: "Rincón",
    placeholderName: "Ej. Plaza escondida, galería o azulejos",
    badgeClasses: "bg-[#D9EAF3] text-[#1E445D] border-[#8EB5CC]",
    activeChipClasses: "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
    barClasses: "bg-[#2B5B78]",
    dotClasses: "bg-[#2B5B78]",
  },
] as const;

export function getEssentialCategoryMeta(
  category: EssentialCategory,
): EssentialCategoryMeta {
  const found = ESSENTIAL_CATEGORIES.find((item) => item.id === category);
  return found ?? ESSENTIAL_CATEGORIES[4];
}

export const EXPENSE_CURRENCIES: readonly {
  id: ExpenseCurrency;
  symbol: string;
  label: string;
}[] = [
  { id: "EUR", symbol: "€", label: "EUR (€)" },
  { id: "USD", symbol: "$", label: "USD ($)" },
  { id: "GBP", symbol: "£", label: "GBP (£)" },
] as const;

export const EXPENSE_CATEGORIES: readonly ExpenseCategoryMeta[] = [
  {
    id: "transporte",
    label: "Transporte",
    badgeClasses: "bg-[#D9EAF3] text-[#1E445D] border-[#8EB5CC]",
    activeChipClasses: "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#2B5B78]",
  },
  {
    id: "alojamiento",
    label: "Alojamiento",
    badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
    activeChipClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#73425B]",
  },
  {
    id: "comida",
    label: "Comida",
    badgeClasses: "bg-[#FBE6BD] text-[#6E3F10] border-[#D9A958]",
    activeChipClasses: "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#B4691E]",
  },
  {
    id: "entradas",
    label: "Entradas",
    badgeClasses: "bg-[#D9ECDD] text-[#224A33] border-[#8FB79A]",
    activeChipClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#3C6C50]",
  },
  {
    id: "otros",
    label: "Otros",
    badgeClasses: "bg-[#F1E2BF] text-[#5B411E] border-[#C9AF79]",
    activeChipClasses: "border-[#6F522B] bg-[#886638] text-[#FFFDF8] shadow-xs",
    dotClasses: "bg-[#886638]",
  },
] as const;

export function getExpenseCategoryMeta(
  category: ExpenseCategory,
): ExpenseCategoryMeta {
  const found = EXPENSE_CATEGORIES.find((item) => item.id === category);
  return found ?? EXPENSE_CATEGORIES[4];
}

export const MEETUP_CONTRIBUTION_CATEGORIES: readonly MeetupContributionCategoryMeta[] =
  [
    {
      id: "comida",
      label: "Comida",
      shortLabel: "Comida",
      placeholderItem: "Ej. Carne para barbacoa, ensalada, pan artesano",
      badgeClasses: "bg-[#FBE6BD] text-[#6E3F10] border-[#D9A958]",
      activeChipClasses:
        "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
      dotClasses: "bg-[#B4691E]",
    },
    {
      id: "bebida",
      label: "Bebida",
      shortLabel: "Bebida",
      placeholderItem: "Ej. Cervezas artesanas, vino tinto, refrescos y agua",
      badgeClasses: "bg-[#EEDCE5] text-[#5B2E45] border-[#C79FB4]",
      activeChipClasses:
        "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
      dotClasses: "bg-[#73425B]",
    },
    {
      id: "hielo_menaje",
      label: "Hielo y menaje",
      shortLabel: "Hielo / Menaje",
      placeholderItem: "Ej. 3 bolsas de hielo, carbón, servilletas y vasos",
      badgeClasses: "bg-[#D9EAF3] text-[#1E445D] border-[#8EB5CC]",
      activeChipClasses:
        "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
      dotClasses: "bg-[#2B5B78]",
    },
    {
      id: "extras",
      label: "Extras / Postre",
      shortLabel: "Extras",
      placeholderItem: "Ej. Tarta casera, café, altavoz o púas de guitarra",
      badgeClasses: "bg-[#D9ECDD] text-[#224A33] border-[#8FB79A]",
      activeChipClasses:
        "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
      dotClasses: "bg-[#3C6C50]",
    },
  ] as const;

export function getMeetupContributionCategoryMeta(
  category: MeetupContributionCategory,
): MeetupContributionCategoryMeta {
  const found = MEETUP_CONTRIBUTION_CATEGORIES.find(
    (item) => item.id === category,
  );
  return found ?? MEETUP_CONTRIBUTION_CATEGORIES[3];
}

export const ATMOSPHERE_TAGS: readonly AtmosphereTagMeta[] = [
  {
    id: "sol",
    label: "Sol",
    stampCode: "SOL",
    badgeClasses: "border-[#DFB45F] bg-[#FEF4D6] text-[#7A4B0E]",
    activeClasses: "border-[#B4691E] bg-[#C87D23] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "lluvia",
    label: "Lluvia",
    stampCode: "LLUVIA",
    badgeClasses: "border-[#8EB5CC] bg-[#E3F0F7] text-[#1E445D]",
    activeClasses: "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "atardecer",
    label: "Atardecer",
    stampCode: "LUZ DORADA",
    badgeClasses: "border-[#DC9B83] bg-[#FCEAE2] text-[#83331C]",
    activeClasses: "border-[#9B4125] bg-[#B85334] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "risas",
    label: "Risas",
    stampCode: "RISAS",
    badgeClasses: "border-[#D9A789] bg-[#FBECE0] text-[#8A3B1E]",
    activeClasses: "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "relax",
    label: "Relax",
    stampCode: "CALMA",
    badgeClasses: "border-[#96BCA0] bg-[#E5F3E8] text-[#224A33]",
    activeClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "descubrimiento",
    label: "Descubrimiento",
    stampCode: "HALLAZGO",
    badgeClasses: "border-[#9DB5C8] bg-[#E8F1F7] text-[#23435A]",
    activeClasses: "border-[#284D67] bg-[#366280] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "magia",
    label: "Mágico",
    stampCode: "ESPECIAL",
    badgeClasses: "border-[#CCA1B6] bg-[#F6E8EF] text-[#5B2E45]",
    activeClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "gastronomia",
    label: "Buen sabor",
    stampCode: "SABORES",
    badgeClasses: "border-[#D6B176] bg-[#F9ECD5] text-[#6A3E14]",
    activeClasses: "border-[#824B1C] bg-[#9B5B24] text-[#FFFDF8] shadow-xs",
  },
] as const;

export function getAtmosphereTagMeta(tag: AtmosphereTag): AtmosphereTagMeta {
  return ATMOSPHERE_TAGS.find((item) => item.id === tag) ?? ATMOSPHERE_TAGS[0];
}

export const NEXT_TIME_CATEGORIES: readonly NextTimeCategoryMeta[] = [
  {
    id: "lugar",
    label: "Lugar",
    badgeClasses: "border-[#96BCA0] bg-[#E5F3E8] text-[#224A33]",
    activeClasses: "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "plan",
    label: "Plan",
    badgeClasses: "border-[#DC9B83] bg-[#FCEAE2] text-[#83331C]",
    activeClasses: "border-[#9B4125] bg-[#B85334] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "idea",
    label: "Idea",
    badgeClasses: "border-[#DFB45F] bg-[#FEF4D6] text-[#7A4B0E]",
    activeClasses: "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs",
  },
  {
    id: "pendiente",
    label: "Pendiente",
    badgeClasses: "border-[#CCA1B6] bg-[#F6E8EF] text-[#5B2E45]",
    activeClasses: "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs",
  },
] as const;

export function getNextTimeCategoryMeta(
  category: NextTimeCategory,
): NextTimeCategoryMeta {
  return (
    NEXT_TIME_CATEGORIES.find((item) => item.id === category) ??
    NEXT_TIME_CATEGORIES[2]
  );
}

export function getReminderTypeMeta(type: ReminderType): ReminderTypeMeta {
  const found = REMINDER_TYPES.find((item) => item.id === type);
  return found ?? REMINDER_TYPES[0];
}

export function inferWalletPassTypeFromEntry(
  category: EntryCategory,
): WalletPassType {
  switch (category) {
    case "vuelo":
      return "embarque";
    case "actividad":
      return "entrada";
    default:
      return "reserva";
  }
}

export function inferReminderTypeFromPass(type: WalletPassType): ReminderType {
  switch (type) {
    case "embarque":
      return "reserva";
    case "entrada":
      return "pago_reserva";
    case "reserva":
      return "pago";
  }
}
