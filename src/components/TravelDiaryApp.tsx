"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Baby,
  BellRing,
  Bookmark,
  BookMarked,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Coins,
  Compass,
  Flag,
  Guitar,
  HardDrive,
  Lock,
  Mail,
  Map as MapIcon,
  MapPin,
  Mountain,
  Pin,
  Plus,
  Printer,
  RotateCcw,
  ScanText,
  ShieldCheck,
  ShoppingBasket,
  SlidersHorizontal,
  Star,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { AccountModal } from "@/components/AccountModal";
import {
  AddBabyIllnessModal,
  AddBabyVaccineModal,
} from "@/components/AddBabyHealthModal";
import { AddEntryModal, type EntryModalPreset } from "@/components/AddEntryModal";
import { AddEssentialModal } from "@/components/AddEssentialModal";
import { AddExpenseModal } from "@/components/AddExpenseModal";
import { AddReminderModal } from "@/components/AddReminderModal";
import { AddWalletPassModal } from "@/components/AddWalletPassModal";
import { AuthGateScreen } from "@/components/AuthGateScreen";
import { BabyMilestonesView } from "@/components/BabyMilestonesView";
import { BackupModal } from "@/components/BackupModal";
import { CategoryIcon } from "@/components/CategoryBadge";
import {
  ChallengeProgressView,
  computeChallengeProgress,
} from "@/components/ChallengeProgressView";
import { ClassicRouteMapView } from "@/components/ClassicRouteMapView";
import { DayCapsuleCard } from "@/components/DayCapsuleCard";
import { EntryCard } from "@/components/EntryCard";
import { EssentialsView } from "@/components/EssentialsView";
import { ExpensesView } from "@/components/ExpensesView";
import {
  AddSongModal,
  GuitarSongbookView,
} from "@/components/GuitarSongbookView";
import {
  AddContributionModal,
  MeetupChecklistView,
} from "@/components/MeetupChecklistView";
import { NextTimeDrawerCard } from "@/components/NextTimeDrawerCard";
import { PrintableAlbumView } from "@/components/PrintableAlbumView";
import { ReadingModeModal } from "@/components/ReadingModeModal";
import { RemindersView } from "@/components/RemindersView";
import { CoverPassportStamp } from "@/components/ScrapbookArt";
import {
  TranscriptionModal,
  type TranscriptionTarget,
} from "@/components/TranscriptionModal";
import { TripConfigModal } from "@/components/TripConfigModal";
import { TripEpilogueCard } from "@/components/TripEpilogueCard";
import { WalletPassViewerModal } from "@/components/WalletPassViewerModal";
import { WalletView } from "@/components/WalletView";
import {
  INITIAL_TRIPS,
  SAMPLE_BABY_TRIP,
  SAMPLE_CHALLENGE_TRIP,
  SAMPLE_MEETUP_TRIP,
  SAMPLE_TRIP,
} from "@/data/sampleTrip";
import { AuthProvider, useAuth } from "@/lib/authContext";
import { formatDateRange, formatShortDate, groupEntriesByDay } from "@/lib/dateUtils";
import {
  LocaleProvider,
  localizeCategoryMeta,
  localizeTripKindMeta,
  useLocale,
} from "@/lib/i18n";
import {
  evaluateReminderTiming,
  getDeviceNotificationPermission,
  requestDeviceNotificationPermission,
  triggerLocalBrowserNotification,
  type DeviceNotificationPermission,
} from "@/lib/localNotifications";
import {
  ENTRY_CATEGORIES,
  getCategoryMeta,
  getTripKindMeta,
  type AtmosphereTag,
  type BabyIllnessRecord,
  type BabyVaccineRecord,
  type ChallengeGoalConfig,
  type DayCapsule,
  type EntryCategory,
  type GuitarSong,
  type MeetupContribution,
  type NewBabyIllnessInput,
  type NewBabyVaccineInput,
  type NewEntryInput,
  type NewEssentialInput,
  type NewGuitarSongInput,
  type NewMeetupContributionInput,
  type NewNextTimeIdeaInput,
  type NewReminderInput,
  type NewSharedExpenseInput,
  type NewWalletPassInput,
  type NextTimeIdea,
  type PrintableAlbumConfig,
  type SharedExpense,
  type TravelEntry,
  type TravelEssential,
  type TravelReminder,
  type Trip,
  type TripEpilogue,
  type TripFormInput,
  type TripKind,
  type TripParticipant,
  type WalletPass,
} from "@/types/travel";

const LEGACY_STORAGE_KEY = "diario-viajes:trip:v1";
const STORAGE_TRIPS_KEY = "diario-viajes:trips:v2";

interface PersistedTripsState {
  activeTripId: string;
  trips: Trip[];
  seededChallengeSample?: boolean;
  seededMeetupSample?: boolean;
  seededMeetupExpenses?: boolean;
  seededCharmPack?: boolean;
}

type FilterValue =
  | EntryCategory
  | "todas"
  | "primeras_veces"
  | "cartas_futuro"
  | "completadas";
type AppView =
  | "cronologia"
  | "mapa"
  | "direcciones"
  | "gastos"
  | "hitos_bebe"
  | "progreso_reto"
  | "compras_quedada"
  | "cancionero"
  | "wallet"
  | "recordatorios"
  | "imprimible";

const DAY_TAB_PALETTES = [
  {
    tabBg: "bg-[#B85334] text-[#FFFDF8]",
    navCard: "border-[#DEA995] bg-[#FCEEE8] hover:border-[#B85334]",
    badge: "bg-[#B85334] text-white",
  },
  {
    tabBg: "bg-[#3C6C50] text-[#FFFDF8]",
    navCard: "border-[#A5C6AE] bg-[#ECF6EE] hover:border-[#3C6C50]",
    badge: "bg-[#3C6C50] text-white",
  },
  {
    tabBg: "bg-[#B4691E] text-[#FFFDF8]",
    navCard: "border-[#E1BD7A] bg-[#FEF6E3] hover:border-[#B4691E]",
    badge: "bg-[#B4691E] text-white",
  },
  {
    tabBg: "bg-[#2B5B78] text-[#FFFDF8]",
    navCard: "border-[#A2C1D4] bg-[#EDF5F9] hover:border-[#2B5B78]",
    badge: "bg-[#2B5B78] text-white",
  },
  {
    tabBg: "bg-[#73425B] text-[#FFFDF8]",
    navCard: "border-[#CFAAB9] bg-[#F8EFF3] hover:border-[#73425B]",
    badge: "bg-[#73425B] text-white",
  },
] as const;

function normalizeTripKind(value: unknown): TripKind {
  if (
    value === "baby_trip" ||
    value === "reto_personal" ||
    value === "quedada"
  ) {
    return value;
  }
  return "clasico";
}

function parseParticipantsFromTravelersText(
  text: string,
  prefixId: string,
): TripParticipant[] {
  const parts = text
    .split(/[,;&]|\by\b/i)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0 && chunk.length <= 28);
  if (parts.length >= 2) {
    return parts.slice(0, 12).map((name, idx) => ({
      id: `${prefixId}-p${idx + 1}`,
      name,
    }));
  }
  return [
    { id: `${prefixId}-p1`, name: "Persona 1" },
    { id: `${prefixId}-p2`, name: "Persona 2" },
  ];
}

function normalizeTrip(raw: Partial<Trip>): Trip {
  const isClassicSample = raw.id === SAMPLE_TRIP.id;
  const isBabySample = raw.id === SAMPLE_BABY_TRIP.id;
  const isChallengeSample = raw.id === SAMPLE_CHALLENGE_TRIP.id;
  const isMeetupSample = raw.id === SAMPLE_MEETUP_TRIP.id;
  const fallback = isBabySample
    ? SAMPLE_BABY_TRIP
    : isChallengeSample
      ? SAMPLE_CHALLENGE_TRIP
      : isMeetupSample
        ? SAMPLE_MEETUP_TRIP
        : SAMPLE_TRIP;

  const rawEntries = Array.isArray(raw.entries) ? raw.entries : fallback.entries;

  // Migración suave y retrocompatible de metadatos Baby trip en el cuaderno de ejemplo
  // sin sobrescribir ni borrar recuerdos editados o creados por el usuario
  let normalizedEntries = rawEntries;
  if (isBabySample && Array.isArray(raw.entries)) {
    const hasBabyEnhancements = raw.entries.some(
      (entry) =>
        Boolean(entry.isFirstTime) ||
        Boolean(entry.isFutureLetter) ||
        Boolean(entry.babyMetrics),
    );
    if (!hasBabyEnhancements) {
      const sampleById = new Map(
        SAMPLE_BABY_TRIP.entries.map((sampleEntry) => [sampleEntry.id, sampleEntry]),
      );
      normalizedEntries = raw.entries.map((entry) => {
        const sample = sampleById.get(entry.id);
        if (!sample) return entry;
        return {
          ...entry,
          isFirstTime: entry.isFirstTime ?? sample.isFirstTime,
          firstTimeLabel: entry.firstTimeLabel ?? sample.firstTimeLabel,
          isFutureLetter: entry.isFutureLetter ?? sample.isFutureLetter,
          letterOpenWhen: entry.letterOpenWhen ?? sample.letterOpenWhen,
          babyMetrics: entry.babyMetrics ?? sample.babyMetrics,
        };
      });
    }
  }

  if (isChallengeSample && Array.isArray(raw.entries)) {
    const hasChallengeEnhancements = raw.entries.some(
      (entry) =>
        Boolean(entry.stageCompleted) || Boolean(entry.challengeFeelings),
    );
    if (!hasChallengeEnhancements) {
      const sampleById = new Map(
        SAMPLE_CHALLENGE_TRIP.entries.map((sampleEntry) => [
          sampleEntry.id,
          sampleEntry,
        ]),
      );
      normalizedEntries = raw.entries.map((entry) => {
        const sample = sampleById.get(entry.id);
        if (!sample) return entry;
        return {
          ...entry,
          stageCompleted: entry.stageCompleted ?? sample.stageCompleted,
          challengeFeelings:
            entry.challengeFeelings ?? sample.challengeFeelings,
        };
      });
    }
  }

  const normalizedKind = normalizeTripKind(raw.kind ?? fallback.kind);

  return {
    id: raw.id ?? `trip-${Date.now()}`,
    kind: normalizedKind,
    title: raw.title ?? fallback.title,
    subtitle: raw.subtitle ?? fallback.subtitle,
    destination: raw.destination ?? fallback.destination,
    startDate: raw.startDate ?? fallback.startDate,
    endDate: raw.endDate ?? fallback.endDate,
    travelers: raw.travelers ?? fallback.travelers,
    entries: normalizedEntries,
    walletPasses: Array.isArray(raw.walletPasses)
      ? raw.walletPasses
      : isClassicSample || isBabySample || isChallengeSample || isMeetupSample
        ? fallback.walletPasses
        : [],
    reminders: Array.isArray(raw.reminders)
      ? raw.reminders
      : isClassicSample || isBabySample || isChallengeSample || isMeetupSample
        ? fallback.reminders
        : [],
    essentials: Array.isArray(raw.essentials)
      ? raw.essentials
      : isClassicSample
        ? SAMPLE_TRIP.essentials ?? []
        : [],
    participants:
      Array.isArray(raw.participants) && raw.participants.length > 0
        ? raw.participants
        : isClassicSample
          ? SAMPLE_TRIP.participants ?? []
          : isMeetupSample
            ? SAMPLE_MEETUP_TRIP.participants ?? []
            : normalizedKind === "clasico"
              ? [
                  { id: "part-01", name: "Viajero 1" },
                  { id: "part-02", name: "Viajero 2" },
                ]
              : normalizedKind === "quedada"
                ? [
                    { id: "part-01", name: "Persona 1" },
                    { id: "part-02", name: "Persona 2" },
                  ]
                : [],
    sharedExpenses: Array.isArray(raw.sharedExpenses)
      ? raw.sharedExpenses
      : isClassicSample
        ? SAMPLE_TRIP.sharedExpenses ?? []
        : isMeetupSample
          ? SAMPLE_MEETUP_TRIP.sharedExpenses ?? []
          : [],
    meetupContributions: Array.isArray(raw.meetupContributions)
      ? raw.meetupContributions
      : isMeetupSample
        ? SAMPLE_MEETUP_TRIP.meetupContributions ?? []
        : [],
    guitarSongs: Array.isArray(raw.guitarSongs)
      ? raw.guitarSongs
      : isMeetupSample
        ? SAMPLE_MEETUP_TRIP.guitarSongs ?? []
        : [],
    babyVaccines: Array.isArray(raw.babyVaccines)
      ? raw.babyVaccines
      : isBabySample
        ? SAMPLE_BABY_TRIP.babyVaccines ?? []
        : [],
    babyIllnesses: Array.isArray(raw.babyIllnesses)
      ? raw.babyIllnesses
      : isBabySample
        ? SAMPLE_BABY_TRIP.babyIllnesses ?? []
        : [],
    challengeGoal:
      raw.challengeGoal ??
      (isChallengeSample ? SAMPLE_CHALLENGE_TRIP.challengeGoal : undefined),
    dayCapsules:
      raw.dayCapsules ??
      (isClassicSample
        ? SAMPLE_TRIP.dayCapsules
        : isMeetupSample
          ? SAMPLE_MEETUP_TRIP.dayCapsules
          : undefined),
    nextTimeIdeas: Array.isArray(raw.nextTimeIdeas)
      ? raw.nextTimeIdeas
      : isClassicSample
        ? SAMPLE_TRIP.nextTimeIdeas ?? []
        : isMeetupSample
          ? SAMPLE_MEETUP_TRIP.nextTimeIdeas ?? []
          : [],
    epilogue: raw.epilogue,
    printConfig: raw.printConfig,
  };
}

function buildStarterTemplateForTrip(
  tripId: string,
  input: TripFormInput,
  initialParticipants: TripParticipant[] = [],
): Pick<
  Trip,
  "entries" | "walletPasses" | "reminders" | "meetupContributions" | "guitarSongs"
> {
  if (!input.useSampleTemplate) {
    return {
      entries: [],
      walletPasses: [],
      reminders: [],
      meetupContributions: [],
      guitarSongs: [],
    };
  }

  const nowIso = new Date().toISOString();

  if (input.kind === "baby_trip") {
    const entryId = `${tripId}-e1`;
    const passId = `${tripId}-p1`;
    return {
      entries: [
        {
          id: entryId,
          category: "vuelo",
          title: "Primera ecografía y sonido del latido",
          date: input.startDate,
          time: "10:30",
          location: "Unidad de Obstetricia",
          stageLabel: "Semana 12 · Embarazo",
          isFirstTime: true,
          firstTimeLabel: "Primera ecografía",
          babyMetrics: {
            ageOrWeek: "Semana 12",
          },
          bookingCode: "ECO-12S",
          notes:
            "Primer recuerdo guardado en este álbum personal. Puedes editarlo o añadir fotos y nuevas etapas.",
          createdAt: nowIso,
        },
        {
          id: `${tripId}-e2`,
          category: "nota",
          title: "Primera carta para nuestro Baby trip",
          date: input.startDate,
          time: "20:00",
          location: "En casa",
          stageLabel: "Primer trimestre",
          isFutureLetter: true,
          letterOpenWhen: "Cuando aprendas a leer",
          notes:
            "Empezamos a guardar aquí cada ecografía, cita médica, primera vez y sonrisa importante para leerlo juntos en el futuro.",
          createdAt: nowIso,
        },
      ],
      walletPasses: [
        {
          id: passId,
          type: "embarque",
          title: "Volante primera ecografía",
          date: input.startDate,
          time: "10:30",
          location: "Unidad de Obstetricia",
          bookingCode: "ECO-12S",
          notes: "Llevar cartilla de embarazo y documentación.",
          attachmentUrl: "/images/cita-ecografia-20.svg",
          linkedEntryId: entryId,
          createdAt: nowIso,
        },
      ],
      reminders: [
        {
          id: `${tripId}-r1`,
          type: "reserva",
          title: "Confirmar próxima cita de ecografía",
          message: "Revisar hora de consulta y guardar el volante en la Wallet.",
          amountOrRef: "ECO-12S",
          remindDate: input.startDate,
          remindTime: "09:00",
          status: "pendiente",
          linkedWalletPassId: passId,
          linkedEntryId: entryId,
          linkedTripDate: input.startDate,
          createdAt: nowIso,
        },
      ],
    };
  }

  if (input.kind === "reto_personal") {
    const entryId = `${tripId}-e1`;
    const passId = `${tripId}-p1`;
    return {
      entries: [
        {
          id: entryId,
          category: "actividad",
          title: `Etapa 1 · Inicio de ${input.title}`,
          date: input.startDate,
          time: "08:00",
          location: input.destination,
          stageLabel: "Etapa 1",
          bookingCode: "DORSAL-01",
          notes:
            "Punto de arranque del reto personal. Registra aquí kilómetros, tiempos, refugios, fotos y sensaciones.",
          createdAt: nowIso,
        },
        {
          id: `${tripId}-e2`,
          category: "nota",
          title: "Checklist de preparación y objetivos",
          date: input.startDate,
          time: "20:00",
          location: "Base de preparación",
          stageLabel: "Preparación",
          notes:
            "Equipo revisado, avituallamiento planificado y objetivo claro para completar cada etapa con disfrute.",
          createdAt: nowIso,
        },
      ],
      walletPasses: [
        {
          id: passId,
          type: "embarque",
          title: `Dorsal / credencial · ${input.title}`,
          date: input.startDate,
          time: "08:00",
          location: input.destination,
          bookingCode: "DORSAL-01",
          notes: "Guarda aquí tu dorsal, credencial de paso o inscripción sin conexión.",
          attachmentUrl: "/images/reto-dorsal-credencial.svg",
          linkedEntryId: entryId,
          createdAt: nowIso,
        },
      ],
      reminders: [
        {
          id: `${tripId}-r1`,
          type: "pago_reserva",
          title: `Confirmar inscripción y material para ${input.title}`,
          message:
            "Revisar pagos previos, seguro o reservas de refugio y comprobar que todo esté en la Wallet.",
          amountOrRef: "DORSAL-01",
          remindDate: input.startDate,
          remindTime: "07:00",
          status: "pendiente",
          linkedWalletPassId: passId,
          linkedEntryId: entryId,
          linkedTripDate: input.startDate,
          createdAt: nowIso,
        },
      ],
    };
  }

  if (input.kind === "quedada") {
    const entryId = `${tripId}-e1`;
    const passId = `${tripId}-p1`;
    const firstPersonId = initialParticipants[0]?.id;
    const secondPersonId = initialParticipants[1]?.id ?? firstPersonId;
    return {
      entries: [
        {
          id: entryId,
          category: "vuelo",
          title: `Punto de encuentro · ${input.title}`,
          date: input.startDate,
          time: "13:00",
          location: input.destination,
          stageLabel: "Llegada",
          notes:
            "Llegada del grupo, reparto de cosas de la lista de compras y primer brindis.",
          createdAt: nowIso,
        },
        {
          id: `${tripId}-e2`,
          category: "actividad",
          title: "Sobremesa con guitarras y cancionero",
          date: input.startDate,
          time: "17:30",
          location: input.destination,
          stageLabel: "Sobremesa y guitarras",
          notes:
            "Momento acústico del encuentro. Puedes añadir todas las canciones en la pestaña Cancionero.",
          createdAt: nowIso,
        },
      ],
      walletPasses: [
        {
          id: passId,
          type: "reserva",
          title: `Reserva o acceso · ${input.destination}`,
          date: input.startDate,
          time: "13:00",
          location: input.destination,
          bookingCode: "GRUPO-01",
          notes: "Guarda aquí dirección exacta, código de llaves o reserva de mesa.",
          linkedEntryId: entryId,
          createdAt: nowIso,
        },
      ],
      reminders: [
        {
          id: `${tripId}-r1`,
          type: "reserva",
          title: `Confirmar lista de compras para ${input.title}`,
          message:
            "Comprobar que hielo, bebida y comida están asignados en la pestaña Compras.",
          remindDate: input.startDate,
          remindTime: "10:00",
          status: "pendiente",
          linkedWalletPassId: passId,
          linkedEntryId: entryId,
          linkedTripDate: input.startDate,
          createdAt: nowIso,
        },
      ],
      meetupContributions: [
        {
          id: `${tripId}-mc1`,
          item: "Comida principal o aperitivo para compartir",
          category: "comida",
          assigneeId: firstPersonId,
          status: "pendiente",
          createdAt: nowIso,
        },
        {
          id: `${tripId}-mc2`,
          item: "Bebidas frías y agua",
          category: "bebida",
          assigneeId: secondPersonId,
          status: "pendiente",
          createdAt: nowIso,
        },
        {
          id: `${tripId}-mc3`,
          item: "Hielo, servilletas y vasos",
          category: "hielo_menaje",
          assigneeId: firstPersonId,
          status: "pendiente",
          createdAt: nowIso,
        },
      ],
      guitarSongs: [
        {
          id: `${tripId}-song1`,
          title: "Cielito lindo (canción de ejemplo)",
          artist: "Popular · Sobremesa",
          keyOrCapo: "Sol M · Sin cejilla",
          rhythmNote: "Compás 3/4 (Bajo · ↓ · ↓) · Para cantar a coro",
          chordsOrTab:
            "Acordes: G · D7 · C · G\n\ne|-3-3-0---------|\nB|-------3-1-0---|\nG|-------------2-|",
          lyrics:
            "[G]Ay, ay, ay, [C]ay,\n[D7]canta y no [G]llores,\nporque cantando se a[C]legran,\nCielito [D7]lindo, los cora[G]zones.",
          createdAt: nowIso,
        },
      ],
    };
  }

  const entryId = `${tripId}-e1`;
  const passId = `${tripId}-p1`;
  return {
    entries: [
      {
        id: entryId,
        category: "vuelo",
        title: `Salida hacia ${input.destination}`,
        date: input.startDate,
        time: "09:30",
        location: input.destination,
        bookingCode: "VIAJE-01",
        notes:
          "Primer punto de partida del cuaderno. Añade tus reservas, fotos y notas día a día.",
        createdAt: nowIso,
      },
    ],
    walletPasses: [
      {
        id: passId,
        type: "embarque",
        title: `Pase de salida · ${input.destination}`,
        date: input.startDate,
        time: "09:30",
        location: input.destination,
        bookingCode: "VIAJE-01",
        notes: "Adjunta aquí la captura de tu billete o tarjeta de embarque.",
        linkedEntryId: entryId,
        createdAt: nowIso,
      },
    ],
    reminders: [
      {
        id: `${tripId}-r1`,
        type: "pago_reserva",
        title: `Revisar reservas previas de ${input.title}`,
        message:
          "Comprobar pagos pendientes y tener todos los pases guardados sin conexión.",
        remindDate: input.startDate,
        remindTime: "08:30",
        status: "pendiente",
        linkedWalletPassId: passId,
        linkedEntryId: entryId,
        linkedTripDate: input.startDate,
        createdAt: nowIso,
      },
    ],
  };
}

export function TravelDiaryApp() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <TravelDiaryAuthGate />
      </AuthProvider>
    </LocaleProvider>
  );
}

function TravelDiaryAuthGate() {
  const { status } = useAuth();
  if (status === "checking" || status === "onboarding" || status === "locked") {
    return <AuthGateScreen />;
  }
  return <TravelDiaryAppInner />;
}

function TravelDiaryAppInner() {
  const { locale, setLocale, t } = useLocale();
  const { isProtected, profile } = useAuth();
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([...INITIAL_TRIPS]);
  const [activeTripId, setActiveTripId] = useState<string>(SAMPLE_TRIP.id);
  const [hydrated, setHydrated] = useState(false);

  const [activeView, setActiveView] = useState<AppView>("cronologia");
  const [activeFilter, setActiveFilter] = useState<FilterValue>("todas");
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [entryModalPreset, setEntryModalPreset] =
    useState<EntryModalPreset>("default");
  const [modalDefaultDate, setModalDefaultDate] = useState(SAMPLE_TRIP.startDate);

  // Modal crear / configurar viaje
  const [tripModalState, setTripModalState] = useState<{
    open: boolean;
    mode: "create" | "edit";
  }>({ open: false, mode: "create" });

  // Estados de Wallet
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [walletPrefillEntry, setWalletPrefillEntry] = useState<TravelEntry | null>(
    null,
  );
  const [viewingPass, setViewingPass] = useState<WalletPass | null>(null);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);

  // Estados de Imprescindibles y direcciones (viaje clásico)
  const [isEssentialModalOpen, setIsEssentialModalOpen] = useState(false);
  const [editingEssential, setEditingEssential] =
    useState<TravelEssential | null>(null);

  // Estados de Gastos compartidos (viaje clásico)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<SharedExpense | null>(
    null,
  );

  // Estados de Compras/aportaciones y Cancionero (Quedadas o encuentros)
  const [isContributionModalOpen, setIsContributionModalOpen] = useState(false);
  const [editingContribution, setEditingContribution] =
    useState<MeetupContribution | null>(null);
  const [isSongModalOpen, setIsSongModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState<GuitarSong | null>(null);
  const [songPrefillDraft, setSongPrefillDraft] =
    useState<Partial<NewGuitarSongInput> | null>(null);

  // Estados de Transcripción local (imagen/captura o PDF -> canción o recuerdo)
  const [isTranscriptionModalOpen, setIsTranscriptionModalOpen] =
    useState(false);
  const [transcriptionDefaultTarget, setTranscriptionDefaultTarget] =
    useState<TranscriptionTarget>("entry");
  const [transcriptionDefaultDate, setTranscriptionDefaultDate] = useState(
    SAMPLE_TRIP.startDate,
  );
  const [entryPrefillDraft, setEntryPrefillDraft] =
    useState<Partial<NewEntryInput> | null>(null);

  // Modal de copia de seguridad y restauración local
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isReadingModeOpen, setIsReadingModeOpen] = useState(false);
  const [storageQuotaWarning, setStorageQuotaWarning] = useState(false);

  // Estados de Vacunación y Enfermedades (Baby trip)
  const [isBabyVaccineModalOpen, setIsBabyVaccineModalOpen] = useState(false);
  const [editingBabyVaccine, setEditingBabyVaccine] =
    useState<BabyVaccineRecord | null>(null);
  const [isBabyIllnessModalOpen, setIsBabyIllnessModalOpen] = useState(false);
  const [editingBabyIllness, setEditingBabyIllness] =
    useState<BabyIllnessRecord | null>(null);

  // Estados de Recordatorios y reloj cliente (nowMs = null en SSR para 0 errores de hidratación)
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<TravelReminder | null>(
    null,
  );
  const [reminderPrefillPass, setReminderPrefillPass] =
    useState<WalletPass | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [dismissedAlertBanner, setDismissedAlertBanner] = useState(false);
  const [notificationPermission, setNotificationPermission] =
    useState<DeviceNotificationPermission>("default");
  const notifiedIdsRef = useRef<Set<string>>(new Set());

  // Carga local desde el dispositivo tras hidratar con migración automática sin pérdida de datos
  useEffect(() => {
    try {
      const savedV2 = window.localStorage.getItem(STORAGE_TRIPS_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2) as Partial<PersistedTripsState>;
        if (parsed && Array.isArray(parsed.trips) && parsed.trips.length > 0) {
          const normalized = parsed.trips.map((item) => normalizeTrip(item));
          const hasChallenge = normalized.some(
            (t) => t.kind === "reto_personal" || t.id === SAMPLE_CHALLENGE_TRIP.id,
          );
          const withChallenge =
            !parsed.seededChallengeSample && !hasChallenge
              ? [...normalized, SAMPLE_CHALLENGE_TRIP]
              : normalized;

          const hasMeetup = withChallenge.some(
            (t) => t.kind === "quedada" || t.id === SAMPLE_MEETUP_TRIP.id,
          );
          const withMeetup =
            !parsed.seededMeetupSample && !hasMeetup
              ? [...withChallenge, SAMPLE_MEETUP_TRIP]
              : withChallenge;

          // Migración retrocompatible: si el cuaderno de ejemplo de quedada ya estaba guardado
          // antes de habilitar gastos compartidos y está sin gastos, añadimos los de ejemplo una vez.
          const withMeetupExpenses = !parsed.seededMeetupExpenses
            ? withMeetup.map((item) => {
                if (
                  item.id === SAMPLE_MEETUP_TRIP.id &&
                  (!item.sharedExpenses || item.sharedExpenses.length === 0)
                ) {
                  const hasAllSampleParticipants = (
                    SAMPLE_MEETUP_TRIP.participants ?? []
                  ).every((sp) =>
                    (item.participants ?? []).some((p) => p.id === sp.id),
                  );
                  if (hasAllSampleParticipants) {
                    return {
                      ...item,
                      sharedExpenses: SAMPLE_MEETUP_TRIP.sharedExpenses ?? [],
                    };
                  }
                }
                return item;
              })
            : withMeetup;

          const finalTrips = !parsed.seededCharmPack
            ? withMeetupExpenses.map((item) => {
                if (item.id === SAMPLE_TRIP.id) {
                  return {
                    ...item,
                    dayCapsules:
                      item.dayCapsules && Object.keys(item.dayCapsules).length > 0
                        ? item.dayCapsules
                        : SAMPLE_TRIP.dayCapsules,
                    nextTimeIdeas:
                      item.nextTimeIdeas && item.nextTimeIdeas.length > 0
                        ? item.nextTimeIdeas
                        : SAMPLE_TRIP.nextTimeIdeas ?? [],
                  };
                }
                if (item.id === SAMPLE_MEETUP_TRIP.id) {
                  return {
                    ...item,
                    dayCapsules:
                      item.dayCapsules && Object.keys(item.dayCapsules).length > 0
                        ? item.dayCapsules
                        : SAMPLE_MEETUP_TRIP.dayCapsules,
                    nextTimeIdeas:
                      item.nextTimeIdeas && item.nextTimeIdeas.length > 0
                        ? item.nextTimeIdeas
                        : SAMPLE_MEETUP_TRIP.nextTimeIdeas ?? [],
                  };
                }
                return item;
              })
            : withMeetupExpenses;

          const validActive =
            parsed.activeTripId &&
            finalTrips.some((t) => t.id === parsed.activeTripId)
              ? parsed.activeTripId
              : finalTrips[0].id;
          setTrips(finalTrips);
          setActiveTripId(validActive);
          return;
        }
      }

      // Migración retrocompatible desde v1 (un único viaje guardado previamente)
      const savedLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (savedLegacy) {
        const parsedLegacy = JSON.parse(savedLegacy) as Partial<Trip>;
        if (parsedLegacy && Array.isArray(parsedLegacy.entries) && parsedLegacy.id) {
          const migrated = normalizeTrip(parsedLegacy);
          const extras = INITIAL_TRIPS.filter((sample) => sample.id !== migrated.id);
          setTrips([migrated, ...extras]);
          setActiveTripId(migrated.id);
        }
      }
    } catch {
      // Si el almacenamiento falla, conservamos los cuadernos de ejemplo iniciales
    } finally {
      setHydrated(true);
    }
  }, []);

  // Reloj cliente seguro tras hidratación y comprobación de permisos locales
  useEffect(() => {
    setNowMs(Date.now());
    setNotificationPermission(getDeviceNotificationPermission());

    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);

    return () => window.clearInterval(intervalId);
  }, []);

  // Persistencia local multi-viaje con aviso seguro si el almacenamiento móvil llena cuota
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedTripsState = {
        activeTripId,
        trips,
        seededChallengeSample: true,
        seededMeetupSample: true,
        seededMeetupExpenses: true,
        seededCharmPack: true,
      };
      window.localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(payload));
      setStorageQuotaWarning(false);
    } catch {
      setStorageQuotaWarning(true);
    }
  }, [trips, activeTripId, hydrated]);

  const trip = useMemo(
    () => trips.find((item) => item.id === activeTripId) ?? trips[0] ?? SAMPLE_TRIP,
    [trips, activeTripId],
  );

  const isClassicTrip = trip.kind === "clasico";
  const isBabyTrip = trip.kind === "baby_trip";
  const isChallengeTrip = trip.kind === "reto_personal";
  const isMeetupTrip = trip.kind === "quedada";
  const supportsSharedExpenses = isClassicTrip || isMeetupTrip;
  const usesStageLabels = isBabyTrip || isChallengeTrip || isMeetupTrip;
  const kindMeta = localizeTripKindMeta(getTripKindMeta(trip.kind), locale);

  const updateActiveTrip = (updater: (current: Trip) => Trip) => {
    setTrips((prev) =>
      prev.map((item) => (item.id === trip.id ? updater(item) : item)),
    );
  };

  // Disparo opcional de notificación local del navegador para avisos vencidos del viaje activo
  useEffect(() => {
    if (nowMs === null || notificationPermission !== "granted") return;

    for (const reminder of trip.reminders) {
      if (reminder.status !== "pendiente") continue;
      if (notifiedIdsRef.current.has(reminder.id)) continue;

      const timing = evaluateReminderTiming(reminder, nowMs);
      if (timing === "vencido") {
        const sent = triggerLocalBrowserNotification(reminder);
        if (sent) {
          notifiedIdsRef.current.add(reminder.id);
        }
      }
    }
  }, [trip.reminders, nowMs, notificationPermission]);

  const filteredEntries = useMemo(() => {
    if (activeFilter === "todas") {
      return trip.entries;
    }
    if (activeFilter === "primeras_veces") {
      return trip.entries.filter((entry) => Boolean(entry.isFirstTime));
    }
    if (activeFilter === "cartas_futuro") {
      return trip.entries.filter((entry) => Boolean(entry.isFutureLetter));
    }
    if (activeFilter === "completadas") {
      return trip.entries.filter((entry) => Boolean(entry.stageCompleted));
    }
    return trip.entries.filter((entry) => entry.category === activeFilter);
  }, [trip.entries, activeFilter]);

  const challengeProgress = useMemo(
    () => computeChallengeProgress(trip),
    [trip],
  );

  const babyStats = useMemo(() => {
    let firstTimes = 0;
    let letters = 0;
    for (const entry of trip.entries) {
      if (entry.isFirstTime) firstTimes += 1;
      if (entry.isFutureLetter) letters += 1;
    }
    return { firstTimes, letters };
  }, [trip.entries]);

  const dayGroups = useMemo(
    () => groupEntriesByDay(filteredEntries, trip.startDate, locale),
    [filteredEntries, trip.startDate, locale],
  );

  const allDayGroups = useMemo(
    () => groupEntriesByDay(trip.entries, trip.startDate, locale),
    [trip.entries, trip.startDate, locale],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<EntryCategory, number> = {
      vuelo: 0,
      alojamiento: 0,
      restaurante: 0,
      actividad: 0,
      foto: 0,
      nota: 0,
    };
    for (const entry of trip.entries) {
      counts[entry.category] += 1;
    }
    return counts;
  }, [trip.entries]);

  const passesByEntryId = useMemo(() => {
    const map = new Map<string, WalletPass[]>();
    for (const pass of trip.walletPasses) {
      if (!pass.linkedEntryId) continue;
      const list = map.get(pass.linkedEntryId);
      if (list) {
        list.push(pass);
      } else {
        map.set(pass.linkedEntryId, [pass]);
      }
    }
    return map;
  }, [trip.walletPasses]);

  const reminderAlertSummary = useMemo(() => {
    const pendingReminders = trip.reminders.filter(
      (item) => item.status === "pendiente",
    );
    const overdue: TravelReminder[] = [];
    const upcoming: TravelReminder[] = [];

    if (nowMs !== null) {
      for (const reminder of pendingReminders) {
        const state = evaluateReminderTiming(reminder, nowMs);
        if (state === "vencido") overdue.push(reminder);
        if (state === "proximo") upcoming.push(reminder);
      }
    }

    const sortByDate = (a: TravelReminder, b: TravelReminder) =>
      `${a.remindDate}T${a.remindTime}`.localeCompare(
        `${b.remindDate}T${b.remindTime}`,
      );
    overdue.sort(sortByDate);
    upcoming.sort(sortByDate);

    return {
      pendingCount: pendingReminders.length,
      overdue,
      upcoming,
      mostUrgent: overdue[0] ?? upcoming[0] ?? null,
    };
  }, [trip.reminders, nowMs]);

  const linkedEntryForViewer = useMemo(() => {
    if (!viewingPass?.linkedEntryId) return undefined;
    return trip.entries.find((item) => item.id === viewingPass.linkedEntryId);
  }, [viewingPass, trip.entries]);

  const pinnedPasses = useMemo(
    () => trip.walletPasses.filter((pass) => Boolean(pass.pinned)),
    [trip.walletPasses],
  );

  const pinnedPendingReminders = useMemo(
    () =>
      trip.reminders.filter(
        (rem) => Boolean(rem.pinned) && rem.status === "pendiente",
      ),
    [trip.reminders],
  );

  const handleSelectTrip = (tripId: string) => {
    const targetTrip = trips.find((item) => item.id === tripId);
    setActiveTripId(tripId);
    setActiveFilter("todas");
    setViewingPass(null);
    setDismissedAlertBanner(false);
    if (
      (activeView === "mapa" || activeView === "direcciones") &&
      targetTrip &&
      targetTrip.kind !== "clasico"
    ) {
      setActiveView("cronologia");
    }
    if (
      activeView === "gastos" &&
      targetTrip &&
      targetTrip.kind !== "clasico" &&
      targetTrip.kind !== "quedada"
    ) {
      setActiveView("cronologia");
    }
    if (
      activeView === "hitos_bebe" &&
      targetTrip &&
      targetTrip.kind !== "baby_trip"
    ) {
      setActiveView("cronologia");
    }
    if (
      activeView === "progreso_reto" &&
      targetTrip &&
      targetTrip.kind !== "reto_personal"
    ) {
      setActiveView("cronologia");
    }
    if (
      (activeView === "compras_quedada" || activeView === "cancionero") &&
      targetTrip &&
      targetTrip.kind !== "quedada"
    ) {
      setActiveView("cronologia");
    }
  };

  const handleSaveTripConfig = (input: TripFormInput) => {
    if (tripModalState.mode === "edit") {
      updateActiveTrip((prev) => ({
        ...prev,
        kind: input.kind,
        title: input.title,
        subtitle: input.subtitle,
        destination: input.destination,
        startDate: input.startDate,
        endDate: input.endDate,
        travelers: input.travelers,
        participants:
          prev.participants && prev.participants.length > 0
            ? prev.participants
            : input.kind === "quedada"
              ? parseParticipantsFromTravelersText(input.travelers, prev.id)
              : prev.participants,
      }));
      if (
        (activeView === "mapa" || activeView === "direcciones") &&
        input.kind !== "clasico"
      ) {
        setActiveView("cronologia");
      }
      if (
        activeView === "gastos" &&
        input.kind !== "clasico" &&
        input.kind !== "quedada"
      ) {
        setActiveView("cronologia");
      }
      if (activeView === "hitos_bebe" && input.kind !== "baby_trip") {
        setActiveView("cronologia");
      }
      if (activeView === "progreso_reto" && input.kind !== "reto_personal") {
        setActiveView("cronologia");
      }
      if (
        (activeView === "compras_quedada" || activeView === "cancionero") &&
        input.kind !== "quedada"
      ) {
        setActiveView("cronologia");
      }
      return;
    }

    const newId = `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const initialParticipants =
      input.kind === "clasico"
        ? [
            { id: `${newId}-p1`, name: "Viajero 1" },
            { id: `${newId}-p2`, name: "Viajero 2" },
          ]
        : input.kind === "quedada"
          ? parseParticipantsFromTravelersText(input.travelers, newId)
          : [];
    const starter = buildStarterTemplateForTrip(
      newId,
      input,
      initialParticipants,
    );
    const createdTrip: Trip = {
      id: newId,
      kind: input.kind,
      title: input.title,
      subtitle: input.subtitle,
      destination: input.destination,
      startDate: input.startDate,
      endDate: input.endDate,
      travelers: input.travelers,
      participants: initialParticipants,
      sharedExpenses: [],
      ...starter,
    };

    setTrips((prev) => [...prev, createdTrip]);
    setActiveTripId(newId);
    setActiveView("cronologia");
    setActiveFilter("todas");
    setDismissedAlertBanner(false);
  };

  const handleOpenAddEntryModal = (
    preferredDate?: string,
    preset: EntryModalPreset = "default",
  ) => {
    setEntryPrefillDraft(null);
    setModalDefaultDate(preferredDate ?? trip.startDate);
    setEntryModalPreset(preset);
    setIsEntryModalOpen(true);
  };

  const handleOpenTranscriptionModal = (
    preferredTarget?: TranscriptionTarget,
    preferredDate?: string,
  ) => {
    const resolvedTarget: TranscriptionTarget =
      preferredTarget ??
      (isMeetupTrip && activeView === "cancionero" ? "song" : "entry");
    setTranscriptionDefaultTarget(
      isMeetupTrip ? resolvedTarget : "entry",
    );
    setTranscriptionDefaultDate(preferredDate ?? trip.startDate);
    setIsTranscriptionModalOpen(true);
  };

  const handleToggleEntryFirstTime = (entryId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              isFirstTime: !entry.isFirstTime,
              firstTimeLabel: !entry.isFirstTime
                ? entry.firstTimeLabel || "Primera vez"
                : entry.firstTimeLabel,
            }
          : entry,
      ),
    }));
  };

  const handleToggleEntryFutureLetter = (entryId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === entryId
          ? { ...entry, isFutureLetter: !entry.isFutureLetter }
          : entry,
      ),
    }));
  };

  const handleToggleStageCompleted = (entryId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === entryId
          ? { ...entry, stageCompleted: !entry.stageCompleted }
          : entry,
      ),
    }));
  };

  const handleUpdateChallengeGoal = (nextGoal: ChallengeGoalConfig) => {
    updateActiveTrip((prev) => ({
      ...prev,
      challengeGoal: nextGoal,
    }));
  };

  const handleUpdateEntryDirectionsUrl = (
    entryId: string,
    nextUrl?: string,
  ) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === entryId ? { ...entry, directionsUrl: nextUrl } : entry,
      ),
    }));
  };

  const handleAddEntry = (input: NewEntryInput) => {
    const newEntry: TravelEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...input,
      createdAt: new Date().toISOString(),
    };

    updateActiveTrip((prev) => ({
      ...prev,
      entries: [...prev.entries, newEntry],
    }));

    if (
      activeFilter !== "todas" &&
      activeFilter !== input.category &&
      !(activeFilter === "primeras_veces" && input.isFirstTime) &&
      !(activeFilter === "cartas_futuro" && input.isFutureLetter) &&
      !(activeFilter === "completadas" && input.stageCompleted)
    ) {
      setActiveFilter("todas");
    }
  };

  const handleDeleteEntry = (entryId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.filter((entry) => entry.id !== entryId),
      walletPasses: prev.walletPasses.map((pass) =>
        pass.linkedEntryId === entryId
          ? { ...pass, linkedEntryId: undefined }
          : pass,
      ),
      reminders: prev.reminders.map((rem) =>
        rem.linkedEntryId === entryId ? { ...rem, linkedEntryId: undefined } : rem,
      ),
      essentials: (prev.essentials ?? []).map((ess) =>
        ess.linkedEntryId === entryId ? { ...ess, linkedEntryId: undefined } : ess,
      ),
    }));
  };

  const handleOpenAddWalletModal = (prefill?: TravelEntry) => {
    setWalletPrefillEntry(prefill ?? null);
    setModalDefaultDate(prefill?.date ?? trip.startDate);
    setIsWalletModalOpen(true);
  };

  const handleAddWalletPass = (input: NewWalletPassInput) => {
    const newPass: WalletPass = {
      id: `pass-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...input,
      createdAt: new Date().toISOString(),
    };

    updateActiveTrip((prev) => ({
      ...prev,
      walletPasses: [...prev.walletPasses, newPass],
    }));
  };

  const handleDeleteWalletPass = (passId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      walletPasses: prev.walletPasses.filter((pass) => pass.id !== passId),
      reminders: prev.reminders.map((rem) =>
        rem.linkedWalletPassId === passId
          ? { ...rem, linkedWalletPassId: undefined }
          : rem,
      ),
    }));
    if (viewingPass?.id === passId) {
      setViewingPass(null);
    }
  };

  const handleTogglePinPass = (passId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      walletPasses: prev.walletPasses.map((pass) =>
        pass.id === passId ? { ...pass, pinned: !pass.pinned } : pass,
      ),
    }));
    setViewingPass((prev) =>
      prev && prev.id === passId ? { ...prev, pinned: !prev.pinned } : prev,
    );
  };

  const handleTogglePinReminder = (reminderId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      reminders: prev.reminders.map((rem) =>
        rem.id === reminderId ? { ...rem, pinned: !rem.pinned } : rem,
      ),
    }));
  };

  const handleSaveEpilogue = (nextEpilogue?: TripEpilogue) => {
    updateActiveTrip((prev) => ({
      ...prev,
      epilogue: nextEpilogue,
    }));
  };

  const handleSaveDayCapsule = (date: string, nextCapsule?: DayCapsule) => {
    updateActiveTrip((prev) => {
      const nextMap: Record<string, DayCapsule> = { ...(prev.dayCapsules ?? {}) };
      if (nextCapsule) {
        nextMap[date] = nextCapsule;
      } else {
        delete nextMap[date];
      }
      return {
        ...prev,
        dayCapsules: Object.keys(nextMap).length > 0 ? nextMap : undefined,
      };
    });
  };

  const handleToggleEntryAtmosphereTag = (
    entryId: string,
    tag: AtmosphereTag,
  ) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) => {
        if (entry.id !== entryId) return entry;
        const current = entry.atmosphereTags ?? [];
        const next = current.includes(tag)
          ? current.filter((item) => item !== tag)
          : [...current, tag];
        return {
          ...entry,
          atmosphereTags: next.length > 0 ? next : undefined,
        };
      }),
    }));
  };

  const handleAddNextTimeIdea = (input: NewNextTimeIdeaInput) => {
    const newIdea: NextTimeIdea = {
      id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: input.text,
      category: input.category,
      note: input.note,
      done: false,
      createdAt: new Date().toISOString(),
    };
    updateActiveTrip((prev) => ({
      ...prev,
      nextTimeIdeas: [newIdea, ...(prev.nextTimeIdeas ?? [])],
    }));
  };

  const handleToggleNextTimeIdea = (ideaId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      nextTimeIdeas: (prev.nextTimeIdeas ?? []).map((item) =>
        item.id === ideaId ? { ...item, done: !item.done } : item,
      ),
    }));
  };

  const handleDeleteNextTimeIdea = (ideaId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      nextTimeIdeas: (prev.nextTimeIdeas ?? []).filter(
        (item) => item.id !== ideaId,
      ),
    }));
  };

  const handleImportTrips = (
    rawTrips: Partial<Trip>[],
    mode: "merge" | "replace",
    preferredActiveId?: string,
  ) => {
    const normalizedImported = rawTrips.map((item) => normalizeTrip(item));
    if (normalizedImported.length === 0) return;

    if (mode === "replace") {
      setTrips(normalizedImported);
      const nextActive =
        preferredActiveId &&
        normalizedImported.some((item) => item.id === preferredActiveId)
          ? preferredActiveId
          : normalizedImported[0].id;
      setActiveTripId(nextActive);
      setActiveView("cronologia");
      setActiveFilter("todas");
      setViewingPass(null);
      return;
    }

    setTrips((prev) => {
      const byId = new Map<string, Trip>();
      for (const existing of prev) {
        byId.set(existing.id, existing);
      }
      for (const incoming of normalizedImported) {
        byId.set(incoming.id, incoming);
      }
      return Array.from(byId.values());
    });

    const targetId =
      preferredActiveId &&
      normalizedImported.some((item) => item.id === preferredActiveId)
        ? preferredActiveId
        : normalizedImported[0].id;
    setActiveTripId(targetId);
    setActiveView("cronologia");
    setActiveFilter("todas");
    setViewingPass(null);
  };

  const handleOpenCreateReminderModal = (prefillPass?: WalletPass) => {
    setEditingReminder(null);
    setReminderPrefillPass(prefillPass ?? null);
    setModalDefaultDate(prefillPass?.date ?? trip.startDate);
    setIsReminderModalOpen(true);
  };

  const handleOpenEditReminderModal = (reminder: TravelReminder) => {
    setReminderPrefillPass(null);
    setEditingReminder(reminder);
    setModalDefaultDate(reminder.remindDate);
    setIsReminderModalOpen(true);
  };

  const handleSaveReminder = (input: NewReminderInput, editingId?: string) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        reminders: prev.reminders.map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
      notifiedIdsRef.current.delete(editingId);
    } else {
      const newReminder: TravelReminder = {
        id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...input,
        status: "pendiente",
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        reminders: [...prev.reminders, newReminder],
      }));
    }
    setDismissedAlertBanner(false);
  };

  const handleToggleReminderStatus = (reminderId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      reminders: prev.reminders.map((item) => {
        if (item.id !== reminderId) return item;
        const nextStatus = item.status === "hecho" ? "pendiente" : "hecho";
        return {
          ...item,
          status: nextStatus,
          completedAt:
            nextStatus === "hecho" ? new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleDeleteReminder = (reminderId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((item) => item.id !== reminderId),
    }));
  };

  const handleRequestNotifications = async () => {
    const result = await requestDeviceNotificationPermission();
    setNotificationPermission(result);
  };

  const handleJumpToTimeline = (date: string, entryId?: string) => {
    setActiveView("cronologia");
    setActiveFilter("todas");

    if (entryId) {
      setHighlightedEntryId(entryId);
      window.setTimeout(() => {
        setHighlightedEntryId((current) => (current === entryId ? null : current));
      }, 2800);
    }

    window.setTimeout(() => {
      const targetId = entryId ? `entry-${entryId}` : `dia-${date}`;
      const element =
        document.getElementById(targetId) ??
        document.getElementById(`dia-${date}`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  const handleResetSample = () => {
    setTrips([...INITIAL_TRIPS]);
    setActiveTripId(SAMPLE_TRIP.id);
    setActiveFilter("todas");
    setViewingPass(null);
    setDismissedAlertBanner(false);
    notifiedIdsRef.current.clear();
    try {
      window.localStorage.removeItem(STORAGE_TRIPS_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Sin acción necesaria
    }
  };

  const handleOpenCreateEssentialModal = () => {
    setEditingEssential(null);
    setIsEssentialModalOpen(true);
  };

  const handleOpenEditEssentialModal = (essential: TravelEssential) => {
    setEditingEssential(essential);
    setIsEssentialModalOpen(true);
  };

  const handleSaveEssential = (
    input: NewEssentialInput,
    editingId?: string,
  ) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        essentials: (prev.essentials ?? []).map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
    } else {
      const newEssential: TravelEssential = {
        id: `ess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        essentials: [...(prev.essentials ?? []), newEssential],
      }));
    }
  };

  const handleToggleEssentialRepeat = (essentialId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      essentials: (prev.essentials ?? []).map((item) =>
        item.id === essentialId
          ? { ...item, wouldRepeat: !item.wouldRepeat }
          : item,
      ),
    }));
  };

  const handleDeleteEssential = (essentialId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      essentials: (prev.essentials ?? []).filter(
        (item) => item.id !== essentialId,
      ),
    }));
  };

  const activeParticipants: TripParticipant[] =
    trip.participants && trip.participants.length > 0
      ? trip.participants
      : [
          { id: "part-01", name: "Viajero 1" },
          { id: "part-02", name: "Viajero 2" },
        ];

  const handleAddParticipant = (name: string) => {
    const newParticipant: TripParticipant = {
      id: `part-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: name.trim(),
    };
    updateActiveTrip((prev) => ({
      ...prev,
      participants: [
        ...(prev.participants && prev.participants.length > 0
          ? prev.participants
          : activeParticipants),
        newParticipant,
      ],
    }));
  };

  const handleRenameParticipant = (participantId: string, nextName: string) => {
    const cleaned = nextName.trim();
    if (!cleaned) return;
    updateActiveTrip((prev) => ({
      ...prev,
      participants: (prev.participants && prev.participants.length > 0
        ? prev.participants
        : activeParticipants
      ).map((item) =>
        item.id === participantId ? { ...item, name: cleaned } : item,
      ),
    }));
  };

  const expenseLockedParticipantIds = useMemo(() => {
    const ids = new Set<string>();
    for (const exp of trip.sharedExpenses ?? []) {
      ids.add(exp.paidById);
      for (const pid of exp.splitBetweenIds) {
        ids.add(pid);
      }
    }
    return ids;
  }, [trip.sharedExpenses]);

  const handleRemoveParticipant = (participantId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      participants: (prev.participants ?? activeParticipants).filter(
        (item) => item.id !== participantId,
      ),
      meetupContributions: (prev.meetupContributions ?? []).map((contrib) =>
        contrib.assigneeId === participantId
          ? { ...contrib, assigneeId: undefined }
          : contrib,
      ),
    }));
  };

  const handleOpenCreateExpenseModal = () => {
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  };

  const handleOpenEditExpenseModal = (expense: SharedExpense) => {
    setEditingExpense(expense);
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = (
    input: NewSharedExpenseInput,
    editingId?: string,
  ) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        sharedExpenses: (prev.sharedExpenses ?? []).map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
    } else {
      const newExpense: SharedExpense = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        participants:
          prev.participants && prev.participants.length > 0
            ? prev.participants
            : activeParticipants,
        sharedExpenses: [...(prev.sharedExpenses ?? []), newExpense],
      }));
    }
  };

  const handleDeleteExpense = (expenseId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      sharedExpenses: (prev.sharedExpenses ?? []).filter(
        (item) => item.id !== expenseId,
      ),
    }));
  };

  const handleOpenCreateContribution = () => {
    setEditingContribution(null);
    setIsContributionModalOpen(true);
  };

  const handleOpenEditContribution = (contribution: MeetupContribution) => {
    setEditingContribution(contribution);
    setIsContributionModalOpen(true);
  };

  const handleSaveContribution = (
    input: NewMeetupContributionInput,
    editingId?: string,
  ) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        meetupContributions: (prev.meetupContributions ?? []).map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...input,
                status: input.status ?? item.status,
              }
            : item,
        ),
      }));
    } else {
      const newContrib: MeetupContribution = {
        id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        item: input.item,
        category: input.category,
        assigneeId: input.assigneeId,
        quantity: input.quantity,
        estimatedCost: input.estimatedCost,
        status: input.status ?? "pendiente",
        notes: input.notes,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        participants:
          prev.participants && prev.participants.length > 0
            ? prev.participants
            : activeParticipants,
        meetupContributions: [...(prev.meetupContributions ?? []), newContrib],
      }));
    }
  };

  const handleToggleContributionStatus = (contributionId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      meetupContributions: (prev.meetupContributions ?? []).map((item) =>
        item.id === contributionId
          ? {
              ...item,
              status: item.status === "listo" ? "pendiente" : "listo",
            }
          : item,
      ),
    }));
  };

  const handleDeleteContribution = (contributionId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      meetupContributions: (prev.meetupContributions ?? []).filter(
        (item) => item.id !== contributionId,
      ),
    }));
  };

  const handleOpenCreateSong = () => {
    setEditingSong(null);
    setSongPrefillDraft(null);
    setIsSongModalOpen(true);
  };

  const handleOpenEditSong = (song: GuitarSong) => {
    setSongPrefillDraft(null);
    setEditingSong(song);
    setIsSongModalOpen(true);
  };

  const handleSaveSong = (input: NewGuitarSongInput, editingId?: string) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        guitarSongs: (prev.guitarSongs ?? []).map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
    } else {
      const newSong: GuitarSong = {
        id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        guitarSongs: [...(prev.guitarSongs ?? []), newSong],
      }));
    }
  };

  const handleDeleteSong = (songId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      guitarSongs: (prev.guitarSongs ?? []).filter(
        (item) => item.id !== songId,
      ),
    }));
  };

  const handleOpenCreateBabyVaccine = () => {
    setEditingBabyVaccine(null);
    setIsBabyVaccineModalOpen(true);
  };

  const handleOpenEditBabyVaccine = (vaccine: BabyVaccineRecord) => {
    setEditingBabyVaccine(vaccine);
    setIsBabyVaccineModalOpen(true);
  };

  const handleSaveBabyVaccine = (
    input: NewBabyVaccineInput,
    editingId?: string,
  ) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        babyVaccines: (prev.babyVaccines ?? []).map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
    } else {
      const newVaccine: BabyVaccineRecord = {
        id: `vac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        babyVaccines: [...(prev.babyVaccines ?? []), newVaccine],
      }));
    }
  };

  const handleToggleBabyVaccineStatus = (vaccineId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      babyVaccines: (prev.babyVaccines ?? []).map((item) =>
        item.id === vaccineId
          ? {
              ...item,
              status: item.status === "aplicada" ? "pendiente" : "aplicada",
            }
          : item,
      ),
    }));
  };

  const handleDeleteBabyVaccine = (vaccineId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      babyVaccines: (prev.babyVaccines ?? []).filter(
        (item) => item.id !== vaccineId,
      ),
    }));
  };

  const handleOpenCreateBabyIllness = () => {
    setEditingBabyIllness(null);
    setIsBabyIllnessModalOpen(true);
  };

  const handleOpenEditBabyIllness = (illness: BabyIllnessRecord) => {
    setEditingBabyIllness(illness);
    setIsBabyIllnessModalOpen(true);
  };

  const handleSaveBabyIllness = (
    input: NewBabyIllnessInput,
    editingId?: string,
  ) => {
    if (editingId) {
      updateActiveTrip((prev) => ({
        ...prev,
        babyIllnesses: (prev.babyIllnesses ?? []).map((item) =>
          item.id === editingId ? { ...item, ...input } : item,
        ),
      }));
    } else {
      const newIllness: BabyIllnessRecord = {
        id: `ill-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        createdAt: new Date().toISOString(),
      };
      updateActiveTrip((prev) => ({
        ...prev,
        babyIllnesses: [...(prev.babyIllnesses ?? []), newIllness],
      }));
    }
  };

  const handleToggleBabyIllnessStatus = (illnessId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      babyIllnesses: (prev.babyIllnesses ?? []).map((item) =>
        item.id === illnessId
          ? {
              ...item,
              status: item.status === "en_curso" ? "recuperado" : "en_curso",
            }
          : item,
      ),
    }));
  };

  const handleDeleteBabyIllness = (illnessId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      babyIllnesses: (prev.babyIllnesses ?? []).filter(
        (item) => item.id !== illnessId,
      ),
    }));
  };

  const handleToggleFeaturedStop = (entryId: string) => {
    updateActiveTrip((prev) => ({
      ...prev,
      entries: prev.entries.map((entry) =>
        entry.id === entryId
          ? { ...entry, featuredOnRoute: !entry.featuredOnRoute }
          : entry,
      ),
    }));
  };

  const handleUpdatePrintConfig = (nextConfig: PrintableAlbumConfig) => {
    updateActiveTrip((prev) => ({
      ...prev,
      printConfig: nextConfig,
    }));
  };

  const handlePrintAlbum = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handlePrimaryAction = () => {
    if (activeView === "wallet") {
      handleOpenAddWalletModal();
    } else if (activeView === "recordatorios") {
      handleOpenCreateReminderModal();
    } else if (activeView === "direcciones") {
      handleOpenCreateEssentialModal();
    } else if (activeView === "gastos") {
      handleOpenCreateExpenseModal();
    } else if (activeView === "compras_quedada") {
      handleOpenCreateContribution();
    } else if (activeView === "cancionero") {
      handleOpenCreateSong();
    } else if (activeView === "hitos_bebe") {
      handleOpenAddEntryModal(undefined, "first_time");
    } else if (activeView === "imprimible") {
      handlePrintAlbum();
    } else {
      handleOpenAddEntryModal();
    }
  };

  const primaryActionLabel =
    activeView === "wallet"
      ? t("Guardar pase", "Save pass")
      : activeView === "recordatorios"
        ? t("Nuevo aviso", "New reminder")
        : activeView === "direcciones"
          ? t("Añadir dirección", "Add spot")
          : activeView === "gastos"
            ? t("Añadir gasto", "Add expense")
            : activeView === "compras_quedada"
              ? t("Añadir compra", "Add item")
              : activeView === "cancionero"
                ? t("Añadir canción", "Add song")
                : activeView === "hitos_bebe"
                  ? t("Añadir 1.ª vez", "Add 1st time")
                  : activeView === "imprimible"
                    ? t("Imprimir / PDF", "Print / PDF")
                    : isBabyTrip
                      ? t("Añadir hito", "Add milestone")
                      : isChallengeTrip
                        ? t("Añadir etapa", "Add stage")
                        : isMeetupTrip
                          ? t("Añadir momento", "Add moment")
                          : t("Pegar recuerdo", "Add memory");

  const primaryActionClasses =
    activeView === "wallet"
      ? "border-[#1E4760] bg-[#2B5B78] hover:bg-[#224A63]"
      : activeView === "recordatorios"
        ? "border-[#945415] bg-[#B4691E] hover:bg-[#9C5917]"
        : activeView === "direcciones"
          ? "border-[#7E4716] bg-[#9B5B24] hover:bg-[#824B1C]"
          : activeView === "gastos"
            ? "border-[#2C573E] bg-[#3C6C50] hover:bg-[#2E563F]"
            : activeView === "compras_quedada" || activeView === "cancionero"
              ? "border-[#8E3C20] bg-[#A64B2A] hover:bg-[#8E3C20]"
              : activeView === "imprimible"
                ? "border-[#1E1713] bg-[#2B211B] hover:bg-[#3F3128]"
                : isBabyTrip
                  ? "border-[#5D3248] bg-[#73425B] hover:bg-[#5F354B]"
                  : isChallengeTrip
                    ? "border-[#254B35] bg-[#2F5E43] hover:bg-[#244A34]"
                    : isMeetupTrip
                      ? "border-[#8E3C20] bg-[#A64B2A] hover:bg-[#8E3C20]"
                      : "border-[#9B4125] bg-[#B85334] hover:bg-[#A1462A]";

  const brandIconBoxClass = isBabyTrip
    ? "border-[#5D3248] bg-[#73425B]"
    : isChallengeTrip
      ? "border-[#254B35] bg-[#2F5E43]"
      : isMeetupTrip
        ? "border-[#8E3C20] bg-[#A64B2A]"
        : "border-[#9E4326] bg-[#B85334]";

  const coverClasses = isBabyTrip
    ? "border-[#5E3C4C] bg-gradient-to-br from-[#5B3B4C] via-[#6D5550] to-[#8C5B44]"
    : isChallengeTrip
      ? "border-[#2D4D3A] bg-gradient-to-br from-[#244335] via-[#3A5A46] to-[#7D5732]"
      : isMeetupTrip
        ? "border-[#5A2D1E] bg-gradient-to-br from-[#6A352C] via-[#8B4A2B] to-[#B06C28]"
        : "border-[#4E3B30] bg-gradient-to-br from-[#273E4B] via-[#3A4D48] to-[#774534]";

  const activeTimelineTabClass = isBabyTrip
    ? "bg-[#73425B] text-[#FFFDF8] shadow-sm"
    : isChallengeTrip
      ? "bg-[#2F5E43] text-[#FFFDF8] shadow-sm"
      : isMeetupTrip
        ? "bg-[#A64B2A] text-[#FFFDF8] shadow-sm"
        : "bg-[#B85334] text-[#FFFDF8] shadow-sm";

  const showInAppAlertBanner =
    nowMs !== null &&
    !dismissedAlertBanner &&
    (reminderAlertSummary.overdue.length > 0 ||
      reminderAlertSummary.upcoming.length > 0);

  return (
    <div className="min-h-dvh text-[#2B211B]">
      {/* Barra superior estilo lomo / cinta de cuaderno con safe-area */}
      <header className="no-print safe-top sticky top-0 z-30 border-b border-dashed border-[#CBB9A1] bg-[#F4ECDF]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span
              className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#F5ECE0] p-0.5 shadow-sm ${brandIconBoxClass}`}
            >
              <img
                src="/images/memories-logo.jpg"
                alt="Memories Journal"
                className="aspect-square h-full w-full rounded-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <p className="font-editorial truncate text-base font-bold tracking-tight text-[#2B211B] sm:text-lg">
                Memories
              </p>
              <p className="font-stamp truncate text-[10px] uppercase tracking-[0.14em] text-[#746253]">
                {isBabyTrip
                  ? t("Baby trip · Wallet · Avisos", "Baby trip · Wallet · Alerts")
                  : isChallengeTrip
                    ? t("Reto personal · Wallet · Avisos", "Challenge · Wallet · Alerts")
                    : isMeetupTrip
                      ? t("Quedada · Compras · Cancionero", "Meetup · Shopping · Songbook")
                      : t("Álbum · Wallet · Avisos", "Album · Wallet · Alerts")}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Acceso local y bloqueo rápido */}
            <button
              type="button"
              onClick={() => setIsAccountModalOpen(true)}
              aria-label={
                isProtected && profile
                  ? t(
                      `Cuenta local (${profile.username}) · Bloquear o gestionar acceso`,
                      `Local account (${profile.username}) · Lock or manage access`,
                    )
                  : t(
                      "Activar acceso con usuario y contraseña",
                      "Enable username & password lock",
                    )
              }
              title={
                isProtected && profile
                  ? t(
                      `Acceso protegido (${profile.username}) · Toca para bloquear o cambiar clave`,
                      `Protected access (${profile.username}) · Tap to lock or change password`,
                    )
                  : t(
                      "Proteger cuaderno con usuario y contraseña local",
                      "Protect notebook with local username & password",
                    )
              }
              className={`inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold shadow-xs transition-colors sm:px-3 ${
                isProtected
                  ? "border-[#A5C6AE] bg-[#EDF6EE] text-[#224A33] hover:bg-[#DCEEE0]"
                  : "border-[#D4C3AC] bg-[#FFFDF8] text-[#5C4B3E] hover:bg-[#EFE5D5]"
              }`}
            >
              {isProtected ? (
                <ShieldCheck className="h-4 w-4 text-[#3C6C50]" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4 text-[#8E5322]" aria-hidden="true" />
              )}
              <span className="hidden xl:inline">
                {isProtected && profile
                  ? profile.username
                  : t("Acceso", "Lock")}
              </span>
            </button>
            {/* Selector táctil persistente de idioma (ES / EN) */}
            <div
              role="group"
              aria-label={t("Selector de idioma", "Language switcher")}
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] p-0.5 shadow-xs"
            >
              <button
                type="button"
                onClick={() => setLocale("es")}
                aria-pressed={locale === "es"}
                aria-label="Español"
                className={`inline-flex min-h-[36px] min-w-[34px] items-center justify-center rounded-lg px-2 text-[11px] font-bold transition-colors ${
                  locale === "es"
                    ? "bg-[#2B211B] text-[#FFFDF8] shadow-2xs"
                    : "text-[#635244] hover:bg-[#EFE5D5]"
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                aria-label="English"
                className={`inline-flex min-h-[36px] min-w-[34px] items-center justify-center rounded-lg px-2 text-[11px] font-bold transition-colors ${
                  locale === "en"
                    ? "bg-[#2B211B] text-[#FFFDF8] shadow-2xs"
                    : "text-[#635244] hover:bg-[#EFE5D5]"
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsReadingModeOpen(true)}
              title={t(
                "Abrir modo lectura / álbum abierto sin distracciones",
                "Open distraction-free reading / open-album mode",
              )}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#C7B08E] bg-[#FAF2E2] px-2.5 text-xs font-semibold text-[#4B3524] shadow-xs transition-colors hover:bg-[#EFE2C8] sm:px-3"
            >
              <BookMarked className="h-4 w-4 text-[#8E5322]" aria-hidden="true" />
              <span className="hidden xl:inline">
                {t("Leer álbum", "Read album")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenTranscriptionModal()}
              title={t(
                "Transcribir desde imagen/captura o PDF (100 % local)",
                "Transcribe from image/screenshot or PDF (100% local)",
              )}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#D9A789] bg-[#FDF4EC] px-2.5 text-xs font-semibold text-[#8E3C20] shadow-xs transition-colors hover:bg-[#FBEAE0] sm:px-3"
            >
              <ScanText className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">
                {t("Transcribir", "Transcribe")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              title={t(
                "Copia de seguridad y restauración local (JSON)",
                "Local backup & restore (JSON)",
              )}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-2.5 text-xs font-semibold text-[#4A3B30] shadow-xs transition-colors hover:bg-[#EFE5D5] sm:px-3"
            >
              <HardDrive className="h-4 w-4 text-[#2B5B78]" aria-hidden="true" />
              <span className="hidden lg:inline">
                {t("Copia local", "Backup")}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetSample}
              title={t("Restaurar ejemplos iniciales", "Reset sample notebooks")}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-2.5 text-xs font-semibold text-[#5C4B3E] shadow-xs transition-colors hover:bg-[#EFE5D5] sm:px-3"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">
                {t("Restaurar ejemplos", "Reset samples")}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrimaryAction}
              className={`hidden min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors sm:inline-flex ${primaryActionClasses}`}
            >
              {activeView === "imprimible" ? (
                <Printer className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{primaryActionLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="print-container safe-x mx-auto max-w-6xl px-4 pb-36 pt-4 sm:px-6 sm:pb-14 sm:pt-6">
        {storageQuotaWarning && (
          <div
            role="alert"
            className="no-print mb-4 flex flex-col gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 shadow-xs sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                El almacenamiento local del dispositivo está cerca de su límite (frecuente en móvil al adjuntar varios PDFs o fotos grandes). Exporta una copia local o aligera algún adjunto.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#2B211B] px-3.5 text-xs font-semibold text-white hover:bg-[#3F3128]"
            >
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exportar copia</span>
            </button>
          </div>
        )}
        {/* Selector táctil de cuadernos (Viaje clásico / Baby trip / Reto personal / Quedada + Nuevo cuaderno) */}
        <section aria-label="Selector de cuadernos de viaje" className="no-print mb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
            {trips.map((item) => {
              const isCurrent = item.id === trip.id;
              const itemIsBaby = item.kind === "baby_trip";
              const itemIsChallenge = item.kind === "reto_personal";
              const itemIsMeetup = item.kind === "quedada";

              const activeChipStyle = itemIsBaby
                ? "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-sm"
                : itemIsChallenge
                  ? "border-[#254B35] bg-[#2F5E43] text-[#FFFDF8] shadow-sm"
                  : itemIsMeetup
                    ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8] shadow-sm"
                    : "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8] shadow-sm";

              const pillStyle = isCurrent
                ? "bg-white/20 text-[#FFFDF8]"
                : itemIsBaby
                  ? "bg-[#F8EFF3] text-[#73425B]"
                  : itemIsChallenge
                    ? "bg-[#EDF6EE] text-[#2F5E43]"
                    : itemIsMeetup
                      ? "bg-[#FBEAE0] text-[#8E3C20]"
                      : "bg-[#EFE6D7] text-[#665447]";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTrip(item.id)}
                  aria-pressed={isCurrent}
                  className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2 text-left text-xs font-semibold transition-all sm:text-sm ${
                    isCurrent
                      ? activeChipStyle
                      : "border-[#D4C3AC] bg-[#FFFDF8] text-[#4B3D32] hover:bg-[#EFE5D6]"
                  }`}
                >
                  {itemIsBaby ? (
                    <Baby
                      className={`h-4 w-4 shrink-0 ${
                        isCurrent ? "text-[#F7D7E5]" : "text-[#73425B]"
                      }`}
                      aria-hidden="true"
                    />
                  ) : itemIsChallenge ? (
                    <Mountain
                      className={`h-4 w-4 shrink-0 ${
                        isCurrent ? "text-[#CFEAD6]" : "text-[#2F5E43]"
                      }`}
                      aria-hidden="true"
                    />
                  ) : itemIsMeetup ? (
                    <Users
                      className={`h-4 w-4 shrink-0 ${
                        isCurrent ? "text-[#FAD9BE]" : "text-[#A64B2A]"
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Compass
                      className={`h-4 w-4 shrink-0 ${
                        isCurrent ? "text-[#F0BE73]" : "text-[#B85334]"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="max-w-[175px] truncate sm:max-w-[225px]">
                    {item.title}
                  </span>
                  <span
                    className={`font-stamp rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${pillStyle}`}
                  >
                    {itemIsBaby
                      ? "Baby trip"
                      : itemIsChallenge
                        ? t("Reto", "Challenge")
                        : itemIsMeetup
                          ? t("Quedada", "Meetup")
                          : t("Clásico", "Classic")}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setTripModalState({ open: true, mode: "create" })}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-dashed border-[#BFA88E] bg-[#FAF4E8] px-3.5 text-xs font-semibold text-[#5B483A] transition-colors hover:border-[#B85334] hover:bg-[#FFFDF8] hover:text-[#9E4326] sm:text-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t("Nuevo cuaderno", "New notebook")}</span>
            </button>
          </div>
        </section>

        {/* Portada tipo cubierta de álbum artesanal (adaptada a los 3 tipos de viaje) */}
        <section
          className={`no-print relative overflow-hidden rounded-3xl border p-5 text-[#FBF6EC] shadow-[0_14px_30px_-18px_rgba(43,33,27,0.75)] sm:p-8 ${coverClasses}`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-dashed border-[#F7E8D0]/28"
          />
          <span
            aria-hidden="true"
            className={`washi-tape pointer-events-none absolute right-10 top-0 h-5 w-24 rotate-2 ${
              isBabyTrip
                ? "bg-[#F3C8B8]/55"
                : isChallengeTrip
                  ? "bg-[#C7DEC6]/50"
                  : isMeetupTrip
                    ? "bg-[#F5C69A]/55"
                    : "bg-[#E3C188]/55"
            }`}
          />
          <CoverPassportStamp className="absolute -right-4 -top-4 h-36 w-36 rotate-12 opacity-65 sm:right-6 sm:top-2 sm:h-40 sm:w-40" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-stamp inline-flex items-center gap-1.5 rounded-md border border-[#D8C19C]/60 bg-[#F7E9CF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4E3B2B] shadow-xs">
                  {isBabyTrip ? (
                    <Baby className="h-3.5 w-3.5 text-[#73425B]" aria-hidden="true" />
                  ) : isChallengeTrip ? (
                    <Mountain className="h-3.5 w-3.5 text-[#2F5E43]" aria-hidden="true" />
                  ) : isMeetupTrip ? (
                    <Guitar className="h-3.5 w-3.5 text-[#A64B2A]" aria-hidden="true" />
                  ) : (
                    <Compass className="h-3.5 w-3.5 text-[#B85334]" aria-hidden="true" />
                  )}
                  {kindMeta.coverBadge}
                </span>

                <button
                  type="button"
                  onClick={() => setTripModalState({ open: true, mode: "edit" })}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-2.5 text-xs font-semibold text-[#FFFDF8] backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("Configurar tipo", "Notebook settings")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsReadingModeOpen(true)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#F3D8A8]/45 bg-[#FFFDF8]/15 px-3 text-xs font-semibold text-[#FFFDF8] backdrop-blur-xs transition-colors hover:bg-[#FFFDF8]/25"
                >
                  <BookMarked className="h-3.5 w-3.5 text-[#F4D7A2]" aria-hidden="true" />
                  <span>{t("Modo lectura", "Reading mode")}</span>
                </button>
              </div>

              <h1 className="font-editorial mt-3.5 text-2xl font-bold tracking-tight text-[#FFFDF8] sm:text-4xl">
                {trip.title}
              </h1>
              <p className="font-journal mt-2 text-sm leading-relaxed text-[#F2E7D7] sm:text-base">
                {trip.subtitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#F7ECE0] sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="h-4 w-4 text-[#F0BE73]" aria-hidden="true" />
                  {trip.destination}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CalendarDays className="h-4 w-4 text-[#F0BE73]" aria-hidden="true" />
                  {formatDateRange(trip.startDate, trip.endDate, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users className="h-4 w-4 text-[#F0BE73]" aria-hidden="true" />
                  {trip.travelers}
                </span>
              </div>
            </div>

            {/* Sellos de pasaporte interactivos */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[290px]">
              <button
                type="button"
                onClick={() => setActiveView("cronologia")}
                className="vintage-stamp rounded-xl bg-black/20 p-3 text-center transition-colors hover:bg-black/30"
              >
                <p className="font-stamp text-xl font-bold text-[#FFF9EE] sm:text-2xl">
                  {trip.entries.length}
                </p>
                <p className="font-stamp text-[10px] uppercase tracking-widest text-[#E8D8C0]">
                  {isBabyTrip
                    ? t("Hitos", "Milestones")
                    : isChallengeTrip
                      ? t("Etapas", "Stages")
                      : isMeetupTrip
                        ? t("Momentos", "Moments")
                        : t("Recuerdos", "Memories")}
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveView("wallet")}
                className="vintage-stamp rounded-xl bg-black/20 p-3 text-center transition-colors hover:bg-black/30"
              >
                <p className="font-stamp text-xl font-bold text-[#FFF9EE] sm:text-2xl">
                  {trip.walletPasses.length}
                </p>
                <p className="font-stamp text-[10px] uppercase tracking-widest text-[#E8D8C0]">
                  Wallet
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveView("recordatorios")}
                className="vintage-stamp rounded-xl bg-black/25 p-3 text-center transition-colors hover:bg-black/35"
              >
                <p className="font-stamp text-xl font-bold text-[#FFF9EE] sm:text-2xl">
                  {reminderAlertSummary.pendingCount}
                </p>
                <p className="font-stamp text-[10px] uppercase tracking-widest text-[#F4D9B0]">
                  {t("Avisos", "Alerts")}
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Aviso visual dentro de la app (solo post-hidratación cuando hay avisos vencidos o próximos) */}
        {showInAppAlertBanner && reminderAlertSummary.mostUrgent && (
          <div
            role="status"
            className={`no-print mt-4 flex flex-col gap-3 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between ${
              reminderAlertSummary.overdue.length > 0
                ? "border-[#D98A7A] bg-[#FDECE8] text-[#5B2115]"
                : "border-[#DEB35F] bg-[#FEF6DF] text-[#5C360B]"
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${
                  reminderAlertSummary.overdue.length > 0
                    ? "bg-[#C45943]"
                    : "bg-[#B4691E]"
                }`}
              >
                {reminderAlertSummary.overdue.length > 0 ? (
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <BellRing className="h-4 w-4" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0">
                <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] opacity-85">
                  {reminderAlertSummary.overdue.length > 0
                    ? `${reminderAlertSummary.overdue.length} ${
                        reminderAlertSummary.overdue.length === 1
                          ? "aviso vencido"
                          : "avisos vencidos"
                      }`
                    : `${reminderAlertSummary.upcoming.length} ${
                        reminderAlertSummary.upcoming.length === 1
                          ? "aviso próximo"
                          : "avisos próximos"
                      }`}
                  {reminderAlertSummary.overdue.length > 0 &&
                  reminderAlertSummary.upcoming.length > 0
                    ? ` · ${reminderAlertSummary.upcoming.length} próximo${
                        reminderAlertSummary.upcoming.length === 1 ? "" : "s"
                      }`
                    : ""}
                </p>
                <p className="font-editorial text-sm font-bold leading-snug sm:text-base">
                  {reminderAlertSummary.mostUrgent.title}
                </p>
                <p className="text-xs opacity-90">
                  {formatShortDate(reminderAlertSummary.mostUrgent.remindDate)} ·{" "}
                  {reminderAlertSummary.mostUrgent.remindTime}
                  {reminderAlertSummary.mostUrgent.amountOrRef
                    ? ` · ${reminderAlertSummary.mostUrgent.amountOrRef}`
                    : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  handleToggleReminderStatus(
                    reminderAlertSummary.mostUrgent!.id,
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-current/25 bg-white/85 px-3 text-xs font-semibold text-[#2B211B] transition-colors hover:bg-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3C6C50]" aria-hidden="true" />
                <span>Marcar hecho</span>
              </button>

              {activeView !== "recordatorios" && (
                <button
                  type="button"
                  onClick={() => setActiveView("recordatorios")}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2B211B] px-3.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#3F3128]"
                >
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ver recordatorios</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setDismissedAlertBanner(true)}
                aria-label="Ocultar aviso temporalmente"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-current/70 transition-colors hover:bg-black/5"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Acceso rápido de pases o avisos urgentes anclados */}
        {(pinnedPasses.length > 0 || pinnedPendingReminders.length > 0) && (
          <section
            aria-label="Pases y avisos urgentes anclados"
            className="no-print mt-4 rounded-2xl border border-[#C6D8E4] bg-[#F3F8FB] p-3.5 shadow-xs sm:p-4"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="font-stamp inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E445D]">
                <Pin className="h-3.5 w-3.5 text-[#2B5B78]" aria-hidden="true" />
                <span>{t("Acceso rápido · Anclados", "Quick access · Pinned")}</span>
              </span>
              <span className="text-[11px] text-[#526B7C]">
                {t(
                  "Toca para abrir o pulsa × para desanclar",
                  "Tap to open or press × to unpin",
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pinnedPasses.map((pass) => (
                <div
                  key={pass.id}
                  className="inline-flex max-w-full min-h-[44px] items-center overflow-hidden rounded-xl border border-[#9EBED2] bg-white shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setViewingPass(pass)}
                    className="inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-2 px-3 text-left text-xs font-semibold text-[#1E445D] transition-colors hover:bg-[#EDF5F9]"
                  >
                    <Wallet className="h-4 w-4 shrink-0 text-[#2B5B78]" aria-hidden="true" />
                    <span className="max-w-[180px] truncate">{pass.title}</span>
                    {pass.bookingCode && (
                      <span className="font-stamp hidden rounded bg-[#EDF5F9] px-1.5 py-0.5 text-[10px] font-bold text-[#2B5B78] sm:inline">
                        {pass.bookingCode}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePinPass(pass.id)}
                    aria-label={`Desanclar pase ${pass.title}`}
                    title="Desanclar pase"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-l border-[#DCE8F0] text-[#6E8594] hover:bg-rose-50 hover:text-rose-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {pinnedPendingReminders.map((rem) => (
                <div
                  key={rem.id}
                  className="inline-flex max-w-full min-h-[44px] items-center overflow-hidden rounded-xl border border-[#DEB35F] bg-[#FEF9EB] shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setActiveView("recordatorios")}
                    className="inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-2 px-3 text-left text-xs font-semibold text-[#6E3F10] transition-colors hover:bg-[#FBEEC8]"
                  >
                    <BellRing className="h-4 w-4 shrink-0 text-[#B4691E]" aria-hidden="true" />
                    <span className="max-w-[165px] truncate">{rem.title}</span>
                    <span className="font-stamp hidden text-[10px] font-bold opacity-80 sm:inline">
                      {formatShortDate(rem.remindDate)} · {rem.remindTime}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleReminderStatus(rem.id)}
                    aria-label={`Marcar aviso ${rem.title} como hecho`}
                    title="Marcar hecho"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-l border-[#ECD39E] text-[#3C6C50] hover:bg-[#E4F1E7]"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePinReminder(rem.id)}
                    aria-label={`Desanclar aviso ${rem.title}`}
                    title="Desanclar aviso"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center border-l border-[#ECD39E] text-[#8E6A3A] hover:bg-rose-50 hover:text-rose-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Selector principal táctil de secciones (Mapa/Direcciones/Gastos en clásico; Hitos en Baby trip; Progreso en Reto; Compras/Gastos/Cancionero en Quedada) */}
        <div
          role="tablist"
          aria-label="Secciones del cuaderno"
          className={`no-print mt-5 grid grid-cols-2 gap-2 rounded-2xl border border-[#D4C2AA] bg-[#EFE5D5] p-1.5 shadow-xs ${
            isClassicTrip || isMeetupTrip
              ? "sm:grid-cols-4 lg:inline-grid lg:min-w-[920px] lg:grid-cols-7"
              : "sm:grid-cols-3 lg:inline-grid lg:min-w-[740px] lg:grid-cols-5"
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "cronologia"}
            onClick={() => setActiveView("cronologia")}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeView === "cronologia"
                ? activeTimelineTabClass
                : "text-[#544437] hover:bg-[#FFFDF8]/70"
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isBabyTrip
                ? t("Álbum", "Album")
                : isChallengeTrip
                  ? t("Bitácora", "Logbook")
                  : isMeetupTrip
                    ? t("Encuentro", "Meetup")
                    : t("Diario", "Diary")}
            </span>
            <span
              className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                activeView === "cronologia"
                  ? "bg-white/20 text-white"
                  : "bg-[#E2D3BC] text-[#5B4A3C]"
              }`}
            >
              {trip.entries.length}
            </span>
          </button>

          {isClassicTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "mapa"}
              onClick={() => setActiveView("mapa")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "mapa"
                  ? "bg-[#3C6C50] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <MapIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Mapa", "Map")}</span>
            </button>
          )}

          {isClassicTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "direcciones"}
              onClick={() => setActiveView("direcciones")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "direcciones"
                  ? "bg-[#9B5B24] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Direcciones", "Spots")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "direcciones"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {(trip.essentials ?? []).length}
              </span>
            </button>
          )}

          {supportsSharedExpenses && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "gastos"}
              onClick={() => setActiveView("gastos")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3 sm:text-sm ${
                activeView === "gastos"
                  ? "bg-[#3C6C50] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <Coins className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Gastos", "Expenses")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "gastos"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {(trip.sharedExpenses ?? []).length}
              </span>
            </button>
          )}

          {isBabyTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "hitos_bebe"}
              onClick={() => setActiveView("hitos_bebe")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "hitos_bebe"
                  ? "bg-[#73425B] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <Star className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Hitos y salud", "Milestones")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "hitos_bebe"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {babyStats.firstTimes +
                  babyStats.letters +
                  (trip.babyVaccines?.length ?? 0) +
                  (trip.babyIllnesses?.length ?? 0)}
              </span>
            </button>
          )}

          {isChallengeTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "progreso_reto"}
              onClick={() => setActiveView("progreso_reto")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "progreso_reto"
                  ? "bg-[#2F5E43] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Progreso", "Progress")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "progreso_reto"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {challengeProgress.percent}%
              </span>
            </button>
          )}

          {isMeetupTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "compras_quedada"}
              onClick={() => setActiveView("compras_quedada")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "compras_quedada"
                  ? "bg-[#A64B2A] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <ShoppingBasket className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Compras", "Shopping")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "compras_quedada"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {(trip.meetupContributions ?? []).filter((c) => c.status === "listo").length}/
                {(trip.meetupContributions ?? []).length}
              </span>
            </button>
          )}

          {isMeetupTrip && (
            <button
              type="button"
              role="tab"
              aria-selected={activeView === "cancionero"}
              onClick={() => setActiveView("cancionero")}
              className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                activeView === "cancionero"
                  ? "bg-[#73425B] text-[#FFFDF8] shadow-sm"
                  : "text-[#544437] hover:bg-[#FFFDF8]/70"
              }`}
            >
              <Guitar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Cancionero", "Songbook")}</span>
              <span
                className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                  activeView === "cancionero"
                    ? "bg-white/20 text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
                }`}
              >
                {(trip.guitarSongs ?? []).length}
              </span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeView === "wallet"}
            onClick={() => setActiveView("wallet")}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeView === "wallet"
                ? "bg-[#2B5B78] text-[#FFFDF8] shadow-sm"
                : "text-[#544437] hover:bg-[#FFFDF8]/70"
            }`}
          >
            <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Wallet</span>
            <span
              className={`font-stamp hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline ${
                activeView === "wallet"
                  ? "bg-white/20 text-white"
                  : "bg-[#E2D3BC] text-[#5B4A3C]"
              }`}
            >
              {trip.walletPasses.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === "recordatorios"}
            onClick={() => setActiveView("recordatorios")}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeView === "recordatorios"
                ? "bg-[#B4691E] text-[#FFFDF8] shadow-sm"
                : "text-[#544437] hover:bg-[#FFFDF8]/70"
            }`}
          >
            <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t("Avisos", "Reminders")}</span>
            <span
              className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:px-2 sm:text-[11px] ${
                activeView === "recordatorios"
                  ? "bg-white/20 text-white"
                  : nowMs !== null && reminderAlertSummary.overdue.length > 0
                    ? "bg-[#C45943] text-white"
                    : "bg-[#E2D3BC] text-[#5B4A3C]"
              }`}
            >
              {reminderAlertSummary.pendingCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === "imprimible"}
            onClick={() => setActiveView("imprimible")}
            className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
              activeView === "imprimible"
                ? "bg-[#2B211B] text-[#FFFDF8] shadow-sm"
                : "text-[#544437] hover:bg-[#FFFDF8]/70"
            }`}
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t("Álbum PDF", "PDF Album")}</span>
          </button>
        </div>

        {activeView === "mapa" && isClassicTrip && (
          <div className="mt-6">
            <ClassicRouteMapView
              trip={trip}
              onToggleFeaturedStop={handleToggleFeaturedStop}
              onJumpToTimeline={handleJumpToTimeline}
              onOpenPrintable={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "direcciones" && isClassicTrip && (
          <div className="mt-6">
            <EssentialsView
              essentials={trip.essentials ?? []}
              entries={trip.entries}
              tripStartDate={trip.startDate}
              tripDestination={trip.destination}
              onAddEssential={handleOpenCreateEssentialModal}
              onEditEssential={handleOpenEditEssentialModal}
              onToggleRepeat={handleToggleEssentialRepeat}
              onDeleteEssential={handleDeleteEssential}
              onJumpToTimeline={handleJumpToTimeline}
              onOpenPrintable={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "gastos" && supportsSharedExpenses && (
          <div className="mt-6">
            <ExpensesView
              tripTitle={trip.title}
              tripStartDate={trip.startDate}
              tripKind={trip.kind}
              participants={activeParticipants}
              expenses={trip.sharedExpenses ?? []}
              onAddParticipant={handleAddParticipant}
              onRenameParticipant={handleRenameParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onAddExpense={handleOpenCreateExpenseModal}
              onEditExpense={handleOpenEditExpenseModal}
              onDeleteExpense={handleDeleteExpense}
              onOpenPrintable={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "hitos_bebe" && isBabyTrip && (
          <div className="mt-6">
            <BabyMilestonesView
              trip={trip}
              onAddFirstTime={() => handleOpenAddEntryModal(undefined, "first_time")}
              onAddFutureLetter={() =>
                handleOpenAddEntryModal(undefined, "future_letter")
              }
              onAddVaccine={handleOpenCreateBabyVaccine}
              onEditVaccine={handleOpenEditBabyVaccine}
              onToggleVaccineStatus={handleToggleBabyVaccineStatus}
              onDeleteVaccine={handleDeleteBabyVaccine}
              onAddIllness={handleOpenCreateBabyIllness}
              onEditIllness={handleOpenEditBabyIllness}
              onToggleIllnessStatus={handleToggleBabyIllnessStatus}
              onDeleteIllness={handleDeleteBabyIllness}
              onJumpToTimeline={handleJumpToTimeline}
              onOpenPrintable={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "progreso_reto" && isChallengeTrip && (
          <div className="mt-6">
            <ChallengeProgressView
              trip={trip}
              onUpdateGoal={handleUpdateChallengeGoal}
              onToggleStageCompleted={handleToggleStageCompleted}
              onAddStage={() => handleOpenAddEntryModal()}
              onJumpToTimeline={handleJumpToTimeline}
              onOpenPrintable={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "compras_quedada" && isMeetupTrip && (
          <div className="mt-6">
            <MeetupChecklistView
              tripTitle={trip.title}
              participants={activeParticipants}
              lockedParticipantIds={expenseLockedParticipantIds}
              contributions={trip.meetupContributions ?? []}
              onAddParticipant={handleAddParticipant}
              onRenameParticipant={handleRenameParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onOpenAddContribution={handleOpenCreateContribution}
              onEditContribution={handleOpenEditContribution}
              onToggleContributionStatus={handleToggleContributionStatus}
              onDeleteContribution={handleDeleteContribution}
              onOpenPrintAlbum={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "cancionero" && isMeetupTrip && (
          <div className="mt-6">
            <GuitarSongbookView
              tripTitle={trip.title}
              songs={trip.guitarSongs ?? []}
              onOpenAddSong={handleOpenCreateSong}
              onOpenTranscribeSong={() => handleOpenTranscriptionModal("song")}
              onEditSong={handleOpenEditSong}
              onDeleteSong={handleDeleteSong}
              onOpenPrintAlbum={() => setActiveView("imprimible")}
            />
          </div>
        )}

        {activeView === "imprimible" && (
          <div className="mt-6 print:mt-0">
            <PrintableAlbumView
              trip={trip}
              onChangeConfig={handleUpdatePrintConfig}
              onPrint={handlePrintAlbum}
            />
          </div>
        )}

        {activeView === "wallet" && (
          <div className="mt-6">
            <WalletView
              passes={trip.walletPasses}
              entries={trip.entries}
              reminders={trip.reminders}
              tripStartDate={trip.startDate}
              tripKind={trip.kind}
              onAddPass={() => handleOpenAddWalletModal()}
              onViewPass={(pass) => setViewingPass(pass)}
              onTogglePinPass={handleTogglePinPass}
              onDeletePass={handleDeleteWalletPass}
              onCreateReminderFromPass={(pass) =>
                handleOpenCreateReminderModal(pass)
              }
              onOpenReminders={() => setActiveView("recordatorios")}
              onJumpToTimeline={handleJumpToTimeline}
            />
          </div>
        )}

        {activeView === "recordatorios" && (
          <div className="mt-6">
            <RemindersView
              reminders={trip.reminders}
              walletPasses={trip.walletPasses}
              entries={trip.entries}
              tripStartDate={trip.startDate}
              nowMs={nowMs}
              notificationPermission={notificationPermission}
              onRequestNotifications={handleRequestNotifications}
              onCreateReminder={() => handleOpenCreateReminderModal()}
              onEditReminder={handleOpenEditReminderModal}
              onToggleStatus={handleToggleReminderStatus}
              onTogglePinReminder={handleTogglePinReminder}
              onDeleteReminder={handleDeleteReminder}
              onOpenWalletPass={(pass) => setViewingPass(pass)}
              onJumpToTimeline={handleJumpToTimeline}
            />
          </div>
        )}

        {activeView === "cronologia" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[276px_minmax(0,1fr)] lg:items-start">
            <aside className="space-y-4 lg:sticky lg:top-24">
              <nav
                aria-label={
                  usesStageLabels
                    ? "Pestañas por etapa y fecha"
                    : "Pestañas de álbum por día"
                }
                className="paper-kraft relative rounded-2xl border border-[#D4C1A8] p-4 shadow-sm"
              >
                <span
                  aria-hidden="true"
                  className={`washi-tape pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 -rotate-1 ${
                    isBabyTrip
                      ? "bg-[#73425B]/55"
                      : isChallengeTrip
                        ? "bg-[#2F5E43]/55"
                        : "bg-[#B85334]/55"
                  }`}
                />

                <div className="mb-3 flex items-center justify-between border-b border-dashed border-[#C7B398] pb-2">
                  <h2 className="font-editorial text-sm font-bold text-[#3C2E24]">
                    {isBabyTrip
                      ? t("Etapas del álbum", "Album stages")
                      : isChallengeTrip
                        ? t("Etapas del reto", "Challenge stages")
                        : t("Pestañas del álbum", "Album tabs")}
                  </h2>
                  <span className="font-stamp text-[11px] font-semibold text-[#746151]">
                    {dayGroups.length}{" "}
                    {isChallengeTrip
                      ? dayGroups.length === 1
                        ? t("etapa", "stage")
                        : t("etapas", "stages")
                      : isBabyTrip
                        ? dayGroups.length === 1
                          ? t("fecha", "date")
                          : t("fechas", "dates")
                        : dayGroups.length === 1
                          ? t("jornada", "day")
                          : t("jornadas", "days")}
                  </span>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                  {dayGroups.map((group, idx) => {
                    const palette = DAY_TAB_PALETTES[idx % DAY_TAB_PALETTES.length];
                    const firstStage = usesStageLabels
                      ? group.entries.find((e) => e.stageLabel)?.stageLabel
                      : undefined;
                    const navLabel = firstStage
                      ? `${firstStage} · ${formatShortDate(group.date, locale)}`
                      : group.shortLabel;

                    return (
                      <a
                        key={group.date}
                        href={`#dia-${group.date}`}
                        className={`group flex min-h-[44px] shrink-0 items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs font-semibold text-[#33271F] shadow-2xs transition-all hover:-translate-y-0.5 ${palette.navCard}`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#8E7764]/60 bg-[#F3EADC]"
                          />
                          <span className="font-editorial text-[13px] font-bold">
                            {navLabel}
                          </span>
                        </span>
                        <span
                          className={`font-stamp rounded-full px-2 py-0.5 text-[11px] font-bold ${palette.badge}`}
                        >
                          {group.entries.length}
                        </span>
                      </a>
                    );
                  })}
                  {dayGroups.length === 0 && (
                    <p className="text-xs text-[#6B5A4C]">
                      No hay elementos para este filtro.
                    </p>
                  )}
                </div>
              </nav>

              {/* Accesos rápidos de escritorio a Mapa (clásico), Wallet y Recordatorios */}
              <div className="hidden space-y-3 lg:block">
                {isClassicTrip && (
                  <>
                    <div className="rounded-2xl border border-[#A5C6AE] bg-[#EDF6EE] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#224A33]">
                          {t("Mapa de ruta", "Route map")}
                        </h2>
                        <span className="font-stamp rounded-full bg-[#3C6C50] px-2 py-0.5 text-[11px] font-bold text-white">
                          {trip.entries.length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#365944]">
                        {t(
                          "Itinerario ilustrado de tus paradas conectado por días, listo sin conexión.",
                          "Illustrated offline itinerary of your stops connected day by day.",
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("mapa")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#3C6C50] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#2F5840]"
                      >
                        <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("Ver ruta ilustrada", "View route map")}</span>
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#D4AD7A] bg-[#FAF0E1] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#6E3E14]">
                          {t("Imprescindibles", "Must-visit spots")}
                        </h2>
                        <span className="font-stamp rounded-full bg-[#9B5B24] px-2 py-0.5 text-[11px] font-bold text-white">
                          {(trip.essentials ?? []).length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6E4A29]">
                        {t(
                          "Cafés, miradores, tiendas y direcciones para repetir o recomendar.",
                          "Cafés, viewpoints, shops, and addresses worth revisiting or recommending.",
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("direcciones")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#9B5B24] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#824B1C]"
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("Abrir direcciones", "Open spots")}</span>
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#A5C6AE] bg-[#F1F8F3] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#224A33]">
                          {t("Gastos compartidos", "Shared expenses")}
                        </h2>
                        <span className="font-stamp rounded-full bg-[#3C6C50] px-2 py-0.5 text-[11px] font-bold text-white">
                          {(trip.sharedExpenses ?? []).length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#385B46]">
                        {t(
                          "Reparto tipo Tricount entre participantes y liquidación al instante.",
                          "Tricount-style split among participants and instant settlement.",
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("gastos")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#3C6C50] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#2E563F]"
                      >
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("Abrir cuentas", "Open expenses")}</span>
                      </button>
                    </div>
                  </>
                )}

                {isBabyTrip && (
                  <div className="rounded-2xl border border-[#D4B4C3] bg-[#FAF2F6] p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-editorial text-sm font-bold text-[#5B2E45]">
                        Hitos y salud
                      </h2>
                      <span className="font-stamp rounded-full bg-[#73425B] px-2 py-0.5 text-[11px] font-bold text-white">
                        {babyStats.firstTimes +
                          babyStats.letters +
                          (trip.babyVaccines?.length ?? 0) +
                          (trip.babyIllnesses?.length ?? 0)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#6B4E59]">
                      Primeras veces, medidas orientativas, vacunas, seguimiento de salud y cartas para el futuro.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveView("hitos_bebe")}
                      className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#73425B] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#5E344A]"
                    >
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver hitos y salud</span>
                    </button>
                  </div>
                )}

                {isChallengeTrip && (
                  <div className="rounded-2xl border border-[#A5C6AE] bg-[#EFF7F1] p-4 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-editorial text-sm font-bold text-[#224A33]">
                        Progreso del reto
                      </h2>
                      <span className="font-stamp rounded-full bg-[#2F5E43] px-2 py-0.5 text-[11px] font-bold text-white">
                        {challengeProgress.percent}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#385B46]">
                      {challengeProgress.completedCount} de{" "}
                      {challengeProgress.targetCount} etapas completadas y diario de sensaciones antes/después.
                    </p>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#D3E6D8]">
                      <div
                        className="h-full rounded-full bg-[#2F5E43] transition-all duration-300"
                        style={{ width: `${challengeProgress.percent}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView("progreso_reto")}
                      className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2F5E43] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#234833]"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Abrir progreso</span>
                    </button>
                  </div>
                )}

                {isMeetupTrip && (
                  <>
                    <div className="rounded-2xl border border-[#D9A789] bg-[#FDF4EC] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#6E2F16]">
                          Quién compra qué
                        </h2>
                        <span className="font-stamp rounded-full bg-[#A64B2A] px-2 py-0.5 text-[11px] font-bold text-white">
                          {(trip.meetupContributions ?? []).filter((c) => c.status === "listo").length}/
                          {(trip.meetupContributions ?? []).length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6E442F]">
                        Reparto de comidas, bebidas, hielo y extras entre los asistentes.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("compras_quedada")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#A64B2A] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#8E3C20]"
                      >
                        <ShoppingBasket className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Abrir lista de compras</span>
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#A5C6AE] bg-[#F1F8F3] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#224A33]">
                          Gastos compartidos
                        </h2>
                        <span className="font-stamp rounded-full bg-[#3C6C50] px-2 py-0.5 text-[11px] font-bold text-white">
                          {(trip.sharedExpenses ?? []).length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#385B46]">
                        Reparto tipo Tricount entre los amigos del encuentro y liquidación sencilla.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("gastos")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#3C6C50] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#2E563F]"
                      >
                        <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Abrir cuentas</span>
                      </button>
                    </div>

                    <div className="rounded-2xl border border-[#D4B4C3] bg-[#FAF2F6] p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-editorial text-sm font-bold text-[#5B2E45]">
                          Cancionero guitarra
                        </h2>
                        <span className="font-stamp rounded-full bg-[#73425B] px-2 py-0.5 text-[11px] font-bold text-white">
                          {(trip.guitarSongs ?? []).length}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6B4E59]">
                        Letras, acordes y tablaturas de 6 cuerdas listas para tocar sin conexión.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveView("cancionero")}
                        className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#73425B] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#5E344A]"
                      >
                        <Guitar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Abrir cancionero</span>
                      </button>
                    </div>
                  </>
                )}

                <div className="rounded-2xl border border-[#A2C1D4] bg-[#EDF5F9] p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial text-sm font-bold text-[#1E445D]">
                      {isBabyTrip
                        ? t("Wallet de citas", "Checkup Wallet")
                        : isChallengeTrip
                          ? t("Wallet de dorsales", "Bib & Hut Wallet")
                          : t("Wallet del viaje", "Trip Wallet")}
                    </h2>
                    <span className="font-stamp rounded-full bg-[#2B5B78] px-2 py-0.5 text-[11px] font-bold text-white">
                      {trip.walletPasses.length}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#3B576A]">
                    {isBabyTrip
                      ? t(
                          "Volantes médicos, citas de ecografía y reservas accesibles sin conexión.",
                          "Medical slips, ultrasound appointments, and bookings available offline.",
                        )
                      : isChallengeTrip
                        ? t(
                            "Dorsales, credenciales y reservas de refugio listos incluso sin cobertura.",
                            "Race bibs, credentials, and mountain hut bookings ready offline.",
                          )
                        : t(
                            "Tarjetas de embarque, entradas y reservas accesibles sin conexión.",
                            "Boarding passes, tickets, and bookings accessible offline.",
                          )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveView("wallet")}
                    className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#2B5B78] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#224A63]"
                  >
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("Abrir Wallet", "Open Wallet")}</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#E1BD7A] bg-[#FEF6E3] p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-editorial text-sm font-bold text-[#6E3F10]">
                      {t("Recordatorios", "Reminders")}
                    </h2>
                    <span className="font-stamp rounded-full bg-[#B4691E] px-2 py-0.5 text-[11px] font-bold text-white">
                      {reminderAlertSummary.pendingCount}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#704A1F]">
                    {isChallengeTrip
                      ? t(
                          "Inscripciones, pagos de refugio y preparativos con fecha y hora.",
                          "Registrations, hut payments, and prep reminders with date & time.",
                        )
                      : t(
                          "Pagos previos y reservas o citas pendientes con fecha y hora exacta.",
                          "Advance payments and pending bookings with exact date & time.",
                        )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveView("recordatorios")}
                    className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#B4691E] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#9C5917]"
                  >
                    <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("Ver recordatorios", "View reminders")}</span>
                  </button>
                </div>
              </div>

              {/* Ficha resumen de recortes */}
              <div className="paper-sheet hidden rounded-2xl border border-[#D9CBB6] p-4 lg:block">
                <h2 className="font-editorial mb-3 border-b border-dashed border-[#DFD2BE] pb-2 text-sm font-bold text-[#3C2E24]">
                  {isChallengeTrip
                    ? t("Registros del reto", "Challenge entries")
                    : t("Recortes guardados", "Saved clippings")}
                </h2>
                <ul className="space-y-2.5">
                  {ENTRY_CATEGORIES.map((rawCat) => {
                    const cat = localizeCategoryMeta(
                      getCategoryMeta(rawCat.id, trip.kind),
                      trip.kind,
                      locale,
                    );
                    return (
                      <li
                        key={cat.id}
                        className="flex items-center justify-between text-sm text-[#43362C]"
                      >
                        <span className="inline-flex items-center gap-2 font-medium">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${cat.dotClasses}`}
                            aria-hidden="true"
                          />
                          {cat.pluralLabel}
                        </span>
                        <span className="font-stamp rounded bg-[#F3EADC] px-2 py-0.5 text-xs font-bold text-[#3B2E24]">
                          {categoryCounts[cat.id]}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            <section aria-label="Cronología del cuaderno" className="min-w-0">
              {/* Medidor compacto de progreso visible en la bitácora (solo Retos personales) */}
              {isChallengeTrip && (
                <div className="mb-4 rounded-2xl border border-[#A5C6AE] bg-[#EFF7F1] p-3.5 shadow-2xs sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] text-[#3C6C50]">
                        Medidor de progreso del reto
                      </p>
                      <p className="font-editorial text-sm font-bold text-[#223B2C] sm:text-base">
                        {challengeProgress.completedCount} de{" "}
                        {challengeProgress.targetCount}{" "}
                        {challengeProgress.targetCount === 1
                          ? "etapa completada"
                          : "etapas completadas"}{" "}
                        <span className="font-stamp text-xs text-[#2F5E43]">
                          ({challengeProgress.percent}%)
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveView("progreso_reto")}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#A5C6AE] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#E2F0E5]"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Ver progreso y meta</span>
                    </button>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={challengeProgress.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Avance de etapas completadas"
                    className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border border-[#B8D2BF] bg-[#DDECE1]"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2F5E43] to-[#B4691E] transition-all duration-300"
                      style={{ width: `${challengeProgress.percent}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveFilter("todas")}
                  aria-pressed={activeFilter === "todas"}
                  className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                    activeFilter === "todas"
                      ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8] shadow-xs"
                      : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                  }`}
                >
                  {t("Todas", "All")} ({trip.entries.length})
                </button>

                {isChallengeTrip && (
                  <button
                    type="button"
                    onClick={() => setActiveFilter("completadas")}
                    aria-pressed={activeFilter === "completadas"}
                    className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                      activeFilter === "completadas"
                        ? "border-[#254B35] bg-[#2F5E43] text-[#FFFDF8] shadow-xs"
                        : "border-[#A5C6AE] bg-[#EDF6EE] text-[#224A33] hover:bg-[#D9ECDD]"
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("Completadas", "Completed")}</span>
                    <span
                      className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        activeFilter === "completadas"
                          ? "bg-white/20 text-white"
                          : "bg-[#CFE5D5] text-[#224A33]"
                      }`}
                    >
                      {challengeProgress.completedCount}
                    </span>
                  </button>
                )}

                {isBabyTrip && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveFilter("primeras_veces")}
                      aria-pressed={activeFilter === "primeras_veces"}
                      className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                        activeFilter === "primeras_veces"
                          ? "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs"
                          : "border-[#DFB974] bg-[#FEF6E3] text-[#6E3F10] hover:bg-[#F9E6BC]"
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          activeFilter === "primeras_veces" ? "fill-current" : ""
                        }`}
                        aria-hidden="true"
                      />
                      <span>{t("Primeras veces", "First times")}</span>
                      <span
                        className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          activeFilter === "primeras_veces"
                            ? "bg-white/20 text-white"
                            : "bg-[#F3DCA7] text-[#6E3F10]"
                        }`}
                      >
                        {babyStats.firstTimes}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveFilter("cartas_futuro")}
                      aria-pressed={activeFilter === "cartas_futuro"}
                      className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                        activeFilter === "cartas_futuro"
                          ? "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs"
                          : "border-[#CFA39A] bg-[#FCF4EC] text-[#5B2E45] hover:bg-[#F3E2DF]"
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t("Cartas futuro", "Future letters")}</span>
                      <span
                        className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          activeFilter === "cartas_futuro"
                            ? "bg-white/20 text-white"
                            : "bg-[#ECD4D0] text-[#5B2E45]"
                        }`}
                      >
                        {babyStats.letters}
                      </span>
                    </button>
                  </>
                )}

                {ENTRY_CATEGORIES.map((rawCat) => {
                  const cat = localizeCategoryMeta(
                    getCategoryMeta(rawCat.id, trip.kind),
                    trip.kind,
                    locale,
                  );
                  const selected = activeFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveFilter(cat.id)}
                      aria-pressed={selected}
                      className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                        selected
                          ? cat.activeChipClasses
                          : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                      }`}
                    >
                      {!selected && (
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${cat.dotClasses}`}
                        />
                      )}
                      <CategoryIcon
                        category={cat.id}
                        tripKind={trip.kind}
                        className="h-3.5 w-3.5"
                      />
                      <span>{cat.label}</span>
                      <span
                        className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          selected
                            ? "bg-white/20 text-white"
                            : "bg-[#EFE6D7] text-[#665447]"
                        }`}
                      >
                        {categoryCounts[cat.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {dayGroups.length > 0 ? (
                <div className="space-y-10">
                  {dayGroups.map((group, idx) => {
                    const palette = DAY_TAB_PALETTES[idx % DAY_TAB_PALETTES.length];
                    const stageHeading = usesStageLabels
                      ? group.entries.find((e) => e.stageLabel)?.stageLabel
                      : undefined;
                    const tabBadgeLabel = stageHeading
                      ? stageHeading
                      : group.dayNumber > 0
                        ? `${t("Día", "Day")} ${group.dayNumber}`
                        : t("Fecha", "Date");

                    return (
                      <section
                        key={group.date}
                        id={`dia-${group.date}`}
                        className="scroll-mt-24"
                      >
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                          <div
                            className={`album-day-tab inline-flex items-center gap-2.5 px-3.5 py-2 ${palette.tabBg}`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#F3EADC] ring-2 ring-white/30"
                            />
                            <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                              {tabBadgeLabel}
                            </span>
                          </div>

                          <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                            {group.heading}
                          </h2>

                          <div
                            aria-hidden="true"
                            className="hidden h-px flex-1 border-t-2 border-dashed border-[#CDBBA3] sm:block"
                          />

                          <button
                            type="button"
                            onClick={() => handleOpenAddEntryModal(group.date)}
                            className="ml-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-dashed border-[#C7A68C] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#9E4326] transition-colors hover:border-[#B85334] hover:bg-[#FBF1E9] sm:ml-0"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {isChallengeTrip
                                ? t("Añadir avance", "Add progress")
                                : isBabyTrip
                                  ? t("Añadir a esta fecha", "Add to date")
                                  : t("Añadir a este día", "Add to this day")}
                            </span>
                          </button>
                        </div>

                        <DayCapsuleCard
                          date={group.date}
                          capsule={trip.dayCapsules?.[group.date]}
                          onSave={handleSaveDayCapsule}
                        />

                        <div className="relative space-y-5 before:absolute before:bottom-6 before:left-[6px] before:top-6 before:border-l-2 before:border-dashed before:border-[#C9B79F]">
                          {group.entries.map((entry) => (
                            <EntryCard
                              key={entry.id}
                              entry={entry}
                              tripKind={trip.kind}
                              tripDestination={trip.destination}
                              linkedPasses={passesByEntryId.get(entry.id) ?? []}
                              isHighlighted={highlightedEntryId === entry.id}
                              onDelete={handleDeleteEntry}
                              onOpenPass={(pass) => setViewingPass(pass)}
                              onCreatePassFromEntry={(targetEntry) =>
                                handleOpenAddWalletModal(targetEntry)
                              }
                              onToggleFirstTime={
                                isBabyTrip ? handleToggleEntryFirstTime : undefined
                              }
                              onToggleFutureLetter={
                                isBabyTrip ? handleToggleEntryFutureLetter : undefined
                              }
                              onToggleStageCompleted={
                                isChallengeTrip
                                  ? handleToggleStageCompleted
                                  : undefined
                              }
                              onUpdateDirectionsUrl={
                                isClassicTrip
                                  ? handleUpdateEntryDirectionsUrl
                                  : undefined
                              }
                              onToggleAtmosphereTag={
                                handleToggleEntryAtmosphereTag
                              }
                            />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              ) : (
                <div className="paper-sheet rounded-3xl border border-dashed border-[#C9B79F] p-8 text-center">
                  <p className="font-editorial text-lg font-bold text-[#3A2D24]">
                    {t(
                      "Esta página del cuaderno aún está en blanco",
                      "This notebook page is still blank",
                    )}
                  </p>
                  <p className="mt-1 text-sm text-[#68574A]">
                    {isBabyTrip
                      ? t(
                          "Pulsa el botón para añadir la primera ecografía, cita, hito del bebé, foto o carta.",
                          "Tap the button to add the first ultrasound, checkup, baby milestone, photo, or letter.",
                        )
                      : isChallengeTrip
                        ? t(
                            "Pulsa el botón para registrar la primera etapa, dorsal, refugio, foto de cumbre o nota de bitácora.",
                            "Tap the button to log the first stage, race bib, mountain hut, summit photo, or log note.",
                          )
                        : isMeetupTrip
                          ? t(
                              "Pulsa el botón para guardar la llegada, una barbacoa, fotos del grupo o anécdotas del encuentro.",
                              "Tap the button to save arrivals, a BBQ, group photos, or fun stories from the meetup.",
                            )
                          : t(
                              "Pulsa el botón para añadir un vuelo, alojamiento, restaurante, actividad, foto o nota.",
                              "Tap the button to add a flight, stay, restaurant, activity, photo, or note.",
                            )}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenAddEntryModal()}
                    className={`mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-semibold text-white shadow-xs ${primaryActionClasses}`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isBabyTrip
                        ? t("Guardar primer recuerdo del bebé", "Save first baby memory")
                        : isChallengeTrip
                          ? t("Registrar primera etapa", "Log first stage")
                          : isMeetupTrip
                            ? t("Guardar primer momento", "Save first moment")
                            : t("Pegar el primer recuerdo", "Add first memory")}
                    </span>
                  </button>
                </div>
              )}

              <NextTimeDrawerCard
                tripKind={trip.kind}
                ideas={trip.nextTimeIdeas ?? []}
                onAddIdea={handleAddNextTimeIdea}
                onToggleIdea={handleToggleNextTimeIdea}
                onDeleteIdea={handleDeleteNextTimeIdea}
              />

              <TripEpilogueCard
                key={trip.id}
                tripKind={trip.kind}
                epilogue={trip.epilogue}
                onSave={handleSaveEpilogue}
                onOpenPrintable={() => setActiveView("imprimible")}
              />
            </section>
          </div>
        )}
      </main>

      {/* Botón flotante táctil para móvil adaptado a la sección y tipo de viaje */}
      <div className="no-print safe-bottom-fab safe-x pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-end px-4 sm:hidden">
        <button
          type="button"
          onClick={handlePrimaryAction}
          className={`pointer-events-auto inline-flex min-h-[54px] items-center gap-2 rounded-full border px-5 text-sm font-semibold text-[#FFFDF8] shadow-lg transition-transform active:scale-95 ${primaryActionClasses}`}
        >
          {activeView === "imprimible" ? (
            <Printer className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Plus className="h-5 w-5" aria-hidden="true" />
          )}
          <span>{primaryActionLabel}</span>
        </button>
      </div>

      <TripConfigModal
        isOpen={tripModalState.open}
        mode={tripModalState.mode}
        initialTrip={tripModalState.mode === "edit" ? trip : null}
        onClose={() => setTripModalState((prev) => ({ ...prev, open: false }))}
        onSubmit={handleSaveTripConfig}
      />

      <AddEntryModal
        isOpen={isEntryModalOpen}
        defaultDate={modalDefaultDate}
        tripKind={trip.kind}
        initialPreset={entryModalPreset}
        prefillDraft={entryPrefillDraft}
        onOpenTranscribe={() => {
          setIsEntryModalOpen(false);
          handleOpenTranscriptionModal("entry", modalDefaultDate);
        }}
        onClose={() => {
          setIsEntryModalOpen(false);
          setEntryModalPreset("default");
          setEntryPrefillDraft(null);
        }}
        onSubmit={(input) => {
          handleAddEntry(input);
          setEntryPrefillDraft(null);
        }}
      />

      <AddWalletPassModal
        isOpen={isWalletModalOpen}
        defaultDate={modalDefaultDate}
        tripKind={trip.kind}
        entries={trip.entries}
        prefillEntry={walletPrefillEntry}
        onClose={() => {
          setIsWalletModalOpen(false);
          setWalletPrefillEntry(null);
        }}
        onSubmit={handleAddWalletPass}
      />

      <WalletPassViewerModal
        pass={viewingPass}
        tripStartDate={trip.startDate}
        tripKind={trip.kind}
        linkedEntry={linkedEntryForViewer}
        onClose={() => setViewingPass(null)}
        onTogglePinPass={handleTogglePinPass}
        onCreateReminderFromPass={(pass) => handleOpenCreateReminderModal(pass)}
        onJumpToTimeline={handleJumpToTimeline}
      />

      <AddReminderModal
        isOpen={isReminderModalOpen}
        defaultDate={modalDefaultDate}
        entries={trip.entries}
        walletPasses={trip.walletPasses}
        dayGroups={allDayGroups}
        editingReminder={editingReminder}
        prefillPass={reminderPrefillPass}
        onClose={() => {
          setIsReminderModalOpen(false);
          setEditingReminder(null);
          setReminderPrefillPass(null);
        }}
        onSubmit={handleSaveReminder}
      />

      <AddEssentialModal
        isOpen={isEssentialModalOpen}
        entries={trip.entries}
        dayGroups={allDayGroups}
        editingEssential={editingEssential}
        onClose={() => {
          setIsEssentialModalOpen(false);
          setEditingEssential(null);
        }}
        onSubmit={handleSaveEssential}
      />

      <AddExpenseModal
        isOpen={isExpenseModalOpen}
        defaultDate={trip.startDate}
        participants={activeParticipants}
        dayGroups={allDayGroups}
        editingExpense={editingExpense}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSaveExpense}
      />

      <AddBabyVaccineModal
        isOpen={isBabyVaccineModalOpen}
        defaultDate={trip.endDate || trip.startDate}
        editingVaccine={editingBabyVaccine}
        onClose={() => {
          setIsBabyVaccineModalOpen(false);
          setEditingBabyVaccine(null);
        }}
        onSubmit={handleSaveBabyVaccine}
      />

      <AddBabyIllnessModal
        isOpen={isBabyIllnessModalOpen}
        defaultDate={trip.endDate || trip.startDate}
        editingIllness={editingBabyIllness}
        onClose={() => {
          setIsBabyIllnessModalOpen(false);
          setEditingBabyIllness(null);
        }}
        onSubmit={handleSaveBabyIllness}
      />

      <AddContributionModal
        isOpen={isContributionModalOpen}
        participants={activeParticipants}
        editingContribution={editingContribution}
        onClose={() => {
          setIsContributionModalOpen(false);
          setEditingContribution(null);
        }}
        onSubmit={handleSaveContribution}
      />

      <AddSongModal
        isOpen={isSongModalOpen}
        editingSong={editingSong}
        prefillDraft={songPrefillDraft}
        onOpenTranscribe={() => {
          setIsSongModalOpen(false);
          handleOpenTranscriptionModal("song");
        }}
        onClose={() => {
          setIsSongModalOpen(false);
          setEditingSong(null);
          setSongPrefillDraft(null);
        }}
        onSubmit={(input, editingId) => {
          handleSaveSong(input, editingId);
          setSongPrefillDraft(null);
        }}
      />

      <TranscriptionModal
        isOpen={isTranscriptionModalOpen}
        tripKind={trip.kind}
        defaultTarget={transcriptionDefaultTarget}
        defaultDate={transcriptionDefaultDate}
        dayGroups={allDayGroups}
        onClose={() => setIsTranscriptionModalOpen(false)}
        onSendToSongForm={(draft) => {
          setEditingSong(null);
          setSongPrefillDraft(draft);
          setActiveView("cancionero");
          setIsSongModalOpen(true);
        }}
        onSaveSongDirectly={(draft) => {
          handleSaveSong(draft);
          setActiveView("cancionero");
        }}
        onSendToEntryForm={(draft) => {
          setEntryPrefillDraft(draft);
          setModalDefaultDate(draft.date ?? trip.startDate);
          setEntryModalPreset("default");
          setIsEntryModalOpen(true);
        }}
        onSaveEntryDirectly={(draft) => {
          handleAddEntry(draft);
          setActiveView("cronologia");
        }}
      />

      <BackupModal
        isOpen={isBackupModalOpen}
        trips={trips}
        activeTrip={trip}
        onClose={() => setIsBackupModalOpen(false)}
        onImportTrips={handleImportTrips}
      />

      <ReadingModeModal
        isOpen={isReadingModeOpen}
        trip={trip}
        onClose={() => setIsReadingModeOpen(false)}
      />

      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onOpenBackup={() => setIsBackupModalOpen(true)}
      />
    </div>
  );
}
