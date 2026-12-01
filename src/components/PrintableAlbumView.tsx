"use client";

import { useMemo } from "react";
import {
  BookHeart,
  BookOpen,
  CalendarDays,
  CalendarHeart,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Feather,
  Flag,
  Gift,
  Guitar,
  Heart,
  Image as ImageIcon,
  Mail,
  MapPin,
  Mountain,
  Music,
  Navigation,
  Palette,
  Printer,
  Ruler,
  Scale,
  ShieldCheck,
  ShieldPlus,
  ShoppingBasket,
  Sparkles,
  Star,
  Sunrise,
  Thermometer,
  Ticket,
  Users,
} from "lucide-react";
import { AtmosphereStamp } from "@/components/AtmosphereStamp";
import { computeChallengeProgress } from "@/components/ChallengeProgressView";
import {
  RouteMapCanvas,
  buildChronologicalStops,
} from "@/components/ClassicRouteMapView";
import { CategoryStamp, CoverPassportStamp, EventDoodle } from "@/components/ScrapbookArt";
import { formatDateRange, formatShortDate, groupEntriesByDay } from "@/lib/dateUtils";
import {
  calculateCurrencySummaries,
  formatCents,
} from "@/lib/expenseCalculator";
import {
  localizeCategoryMeta,
  localizeEssentialCategoryMeta,
  localizeMeetupContributionCategoryMeta,
  localizeTripKindMeta,
  useLocale,
} from "@/lib/i18n";
import { buildDirectionsUrl } from "@/lib/mapLinks";
import {
  getCategoryMeta,
  getEssentialCategoryMeta,
  getMeetupContributionCategoryMeta,
  getTripKindMeta,
  hasBabyGrowthMetrics,
  hasChallengeFeelings,
  hasDayCapsule,
  hasTripEpilogue,
  type AlbumContentMode,
  type AlbumPrintStyle,
  type PrintableAlbumConfig,
  type Trip,
} from "@/types/travel";

interface PrintableAlbumViewProps {
  trip: Trip;
  onChangeConfig: (nextConfig: PrintableAlbumConfig) => void;
  onPrint: () => void;
}

const PRINT_STYLES: readonly {
  id: AlbumPrintStyle;
  label: string;
  labelEn: string;
  description: string;
  descriptionEn: string;
  swatchClasses: string;
}[] = [
  {
    id: "scrapbook",
    label: "Scrapbook vintage",
    labelEn: "Vintage scrapbook",
    description: "Papel cálido, cintas washi, esquineras, sellos y dibujos locales.",
    descriptionEn: "Warm paper, washi tapes, photo corners, stamps & local doodles.",
    swatchClasses: "border-[#D4B68C] bg-[#FAF2E3] text-[#4E3826]",
  },
  {
    id: "editorial",
    label: "Editorial / Clásico",
    labelEn: "Editorial / Classic",
    description: "Maquetación de libro de viaje en marfil con filetes y serif.",
    descriptionEn: "Ivory travel-book layout with clean rules and classic serif.",
    swatchClasses: "border-[#C9C2B6] bg-[#FFFDF8] text-[#2A2622]",
  },
  {
    id: "minimalista",
    label: "Minimalista limpio",
    labelEn: "Clean minimalist",
    description: "Blanco puro, líneas finas y protagonismo absoluto a las fotos.",
    descriptionEn: "Pure white, crisp lines, and full focus on your photos.",
    swatchClasses: "border-[#D6D6D6] bg-white text-[#1E1E1E]",
  },
] as const;

export function buildDefaultPrintConfig(trip: Trip): PrintableAlbumConfig {
  const firstPhoto = trip.entries.find((entry) => Boolean(entry.photoUrl))?.photoUrl;
  return {
    customTitle: trip.title,
    dedication: trip.subtitle,
    coverPhotoUrl: firstPhoto,
    contentMode: "todo",
    giftPrivacyMode: true,
    includeLocations: true,
    includeTimes: false,
    includeDayCapsules: true,
    includeRouteMap: trip.kind === "clasico",
    includeEssentials: trip.kind === "clasico",
    includeDirectionsLinks: false,
    includeExpensesSummary: false,
    includeFutureLetters: trip.kind === "baby_trip",
    highlightFutureLettersSection: trip.kind === "baby_trip",
    includeBabyMetrics: trip.kind === "baby_trip",
    includeBabyHealthRecords: false,
    includeChallengeProgress: trip.kind === "reto_personal",
    includeChallengeFeelings: trip.kind === "reto_personal",
    includeSongbook: trip.kind === "quedada",
    includeMeetupList: false,
    includeEpilogue: true,
    style: "scrapbook",
  };
}

export function PrintableAlbumView({
  trip,
  onChangeConfig,
  onPrint,
}: PrintableAlbumViewProps) {
  const { locale, t } = useLocale();
  const config: PrintableAlbumConfig = useMemo(() => {
    const fallback = buildDefaultPrintConfig(trip);
    if (!trip.printConfig) {
      return fallback;
    }
    return {
      ...fallback,
      ...trip.printConfig,
    };
  }, [trip]);

  const photoCandidates = useMemo(
    () =>
      trip.entries.filter(
        (entry): entry is typeof entry & { photoUrl: string } =>
          Boolean(entry.photoUrl),
      ),
    [trip.entries],
  );

  // Privacidad automática para regalo: en "Solo fotos y notas" siempre se ocultan códigos/reservas
  const hideSensitiveData =
    config.contentMode === "fotos_notas" || config.giftPrivacyMode;

  const isClassicTrip = trip.kind === "clasico";
  const isBabyTrip = trip.kind === "baby_trip";
  const isChallengeTrip = trip.kind === "reto_personal";
  const isMeetupTrip = trip.kind === "quedada";
  const challengeProgress = useMemo(
    () => (isChallengeTrip ? computeChallengeProgress(trip) : null),
    [isChallengeTrip, trip],
  );
  const showChallengeProgressInPrint =
    isChallengeTrip &&
    (config.includeChallengeProgress ?? true) &&
    challengeProgress !== null &&
    (challengeProgress.totalEntries > 0 || challengeProgress.hasCustomTarget);
  const includeChallengeFeelings =
    isChallengeTrip && (config.includeChallengeFeelings ?? true);
  const includeFutureLetters = isBabyTrip ? (config.includeFutureLetters ?? true) : false;
  const highlightFutureLettersSection =
    isBabyTrip &&
    includeFutureLetters &&
    (config.highlightFutureLettersSection ?? true);
  const includeBabyMetrics = isBabyTrip && (config.includeBabyMetrics ?? true);
  const babyVaccinesList = trip.babyVaccines ?? [];
  const babyIllnessesList = trip.babyIllnesses ?? [];
  const includeBabyHealthRecords =
    isBabyTrip && !hideSensitiveData && Boolean(config.includeBabyHealthRecords);
  const showBabyHealthInPrint =
    includeBabyHealthRecords &&
    (babyVaccinesList.length > 0 || babyIllnessesList.length > 0);

  const futureLettersList = useMemo(() => {
    if (!isBabyTrip || !includeFutureLetters) return [];
    return [...trip.entries]
      .filter((entry) => Boolean(entry.isFutureLetter))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [isBabyTrip, includeFutureLetters, trip.entries]);

  const selectedEntries = useMemo(() => {
    let base =
      config.contentMode === "fotos_notas"
        ? trip.entries.filter(
            (entry) =>
              entry.category === "foto" ||
              entry.category === "nota" ||
              Boolean(entry.photoUrl) ||
              (isBabyTrip && includeFutureLetters && Boolean(entry.isFutureLetter)),
          )
        : trip.entries;

    if (isBabyTrip && !includeFutureLetters) {
      base = base.filter((entry) => !entry.isFutureLetter);
    } else if (highlightFutureLettersSection) {
      // Si se destacan en capítulo propio, evitamos duplicarlas en la cronología
      base = base.filter((entry) => !entry.isFutureLetter);
    }

    return base;
  }, [
    trip.entries,
    config.contentMode,
    isBabyTrip,
    includeFutureLetters,
    highlightFutureLettersSection,
  ]);

  const dayGroups = useMemo(
    () => groupEntriesByDay(selectedEntries, trip.startDate, locale),
    [selectedEntries, trip.startDate, locale],
  );

  const routeStopsForPrint = useMemo(
    () => buildChronologicalStops(selectedEntries, trip.startDate, locale),
    [selectedEntries, trip.startDate, locale],
  );

  const essentialsList = trip.essentials ?? [];
  const showRouteMapInPrint =
    isClassicTrip &&
    (config.includeRouteMap ?? true) &&
    routeStopsForPrint.length > 0;
  const showEssentialsInPrint =
    isClassicTrip &&
    (config.includeEssentials ?? true) &&
    essentialsList.length > 0;
  const showDirectionsLinksInPrint =
    isClassicTrip && !hideSensitiveData && Boolean(config.includeDirectionsLinks);
  const sharedExpensesList = trip.sharedExpenses ?? [];
  const participantsList = trip.participants ?? [];
  const supportsSharedExpenses = isClassicTrip || isMeetupTrip;
  const expenseSummaries = useMemo(
    () =>
      supportsSharedExpenses && sharedExpensesList.length > 0
        ? calculateCurrencySummaries(participantsList, sharedExpensesList)
        : [],
    [supportsSharedExpenses, participantsList, sharedExpensesList],
  );
  const includeExpensesSummaryChecked =
    supportsSharedExpenses &&
    !hideSensitiveData &&
    Boolean(config.includeExpensesSummary);
  const showExpensesSummaryInPrint =
    includeExpensesSummaryChecked && sharedExpensesList.length > 0;
  const guitarSongsList = trip.guitarSongs ?? [];
  const meetupContributionsList = trip.meetupContributions ?? [];
  const showSongbookInPrint =
    isMeetupTrip &&
    (config.includeSongbook ?? true) &&
    guitarSongsList.length > 0;
  const includeMeetupListChecked =
    isMeetupTrip && !hideSensitiveData && Boolean(config.includeMeetupList);
  const showMeetupListInPrint =
    includeMeetupListChecked && meetupContributionsList.length > 0;
  const participantNameMap = useMemo(
    () => new Map(participantsList.map((p) => [p.id, p.name])),
    [participantsList],
  );
  const tripHasEpilogue = hasTripEpilogue(trip.epilogue);
  const showEpilogueInPrint =
    tripHasEpilogue && (config.includeEpilogue ?? true);
  const tripHasAnyDayCapsule = useMemo(
    () =>
      Object.values(trip.dayCapsules ?? {}).some((capsule) =>
        hasDayCapsule(capsule),
      ),
    [trip.dayCapsules],
  );
  const showDayCapsulesInPrint = config.includeDayCapsules ?? true;
  const showFutureLettersChapter =
    highlightFutureLettersSection && futureLettersList.length > 0;
  const totalPrintedCount =
    selectedEntries.length + (showFutureLettersChapter ? futureLettersList.length : 0);

  const kindMeta = localizeTripKindMeta(getTripKindMeta(trip.kind), locale);
  const usesStageLabels =
    trip.kind === "baby_trip" || trip.kind === "reto_personal";

  const updateField = <K extends keyof PrintableAlbumConfig>(
    key: K,
    value: PrintableAlbumConfig[K],
  ) => {
    onChangeConfig({
      ...config,
      [key]: value,
    });
  };

  const handleSelectContentMode = (mode: AlbumContentMode) => {
    onChangeConfig({
      ...config,
      contentMode: mode,
      giftPrivacyMode: mode === "fotos_notas" ? true : config.giftPrivacyMode,
      includeBabyHealthRecords:
        mode === "fotos_notas" ? false : config.includeBabyHealthRecords,
      includeDirectionsLinks:
        mode === "fotos_notas" ? false : config.includeDirectionsLinks,
      includeExpensesSummary:
        mode === "fotos_notas" ? false : config.includeExpensesSummary,
      includeMeetupList:
        mode === "fotos_notas" ? false : config.includeMeetupList,
    });
  };

  const sheetOuterClasses =
    config.style === "scrapbook"
      ? "border-[#D6C3A8] bg-[#FAF4E8] text-[#2B211B]"
      : config.style === "editorial"
        ? "border-[#D5CEC2] bg-[#FFFDF9] text-[#23201C]"
        : "border-[#E4E4E4] bg-white text-[#18181B]";

  return (
    <section
      aria-label="Álbum imprimible y exportación en PDF"
      className="space-y-6"
    >
      {/* Panel de personalización (se oculta automáticamente al imprimir o guardar PDF) */}
      <div className="no-print paper-kraft relative rounded-2xl border border-[#CEBA9E] p-4 shadow-sm sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#73425B]/50"
        />

        <div className="flex flex-col gap-3 border-b border-dashed border-[#C7B398] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2B211B] text-[#FFFDF8] shadow-xs">
              <Printer className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {t(
                  "Álbum personalizable para imprimir o guardar en PDF",
                  "Customizable printable & PDF album",
                )}
              </h2>
              <p className="text-xs text-[#5E4E41] sm:text-sm">
                {t(
                  "Personaliza la portada, elige privacidad para regalo y cambia el estilo visual antes de imprimir o guardar como PDF desde tu dispositivo.",
                  "Customize the cover, toggle gift privacy mode, and pick a visual style before printing or saving as PDF.",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl border border-[#1E1713] bg-[#2B211B] px-5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#3F3128] active:scale-[0.99]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t("Imprimir / Guardar PDF", "Print / Save PDF")}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Bloque 1: Portada y dedicatoria */}
          <div className="space-y-3.5 rounded-2xl border border-[#D8C9B4] bg-[#FFFDF8] p-4">
            <h3 className="font-editorial flex items-center gap-2 text-sm font-bold text-[#3C2E24]">
              <BookOpen className="h-4 w-4 text-[#B85334]" aria-hidden="true" />
              {t("1. Portada y toque personal", "1. Cover & personal touch")}
            </h3>

            <div>
              <label
                htmlFor="album-custom-title"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Título de la portada", "Cover title")}
              </label>
              <input
                id="album-custom-title"
                type="text"
                value={config.customTitle}
                onChange={(event) =>
                  updateField("customTitle", event.target.value)
                }
                placeholder={trip.title}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>

            <div>
              <label
                htmlFor="album-dedication"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t(
                  "Subtítulo o dedicatoria personal",
                  "Subtitle or personal dedication",
                )}
              </label>
              <textarea
                id="album-dedication"
                rows={2}
                value={config.dedication}
                onChange={(event) =>
                  updateField("dedication", event.target.value)
                }
                placeholder={t(
                  "Ej. Para revivir juntos estos días siempre que abramos estas páginas...",
                  "e.g. To relive these days together whenever we open these pages...",
                )}
                className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>

            {/* Selector visual de foto de portada */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]">
                {t("Foto de portada del álbum", "Album cover photo")}
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => updateField("coverPhotoUrl", undefined)}
                  aria-pressed={!config.coverPhotoUrl}
                  className={`flex h-20 w-24 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border text-[11px] font-semibold transition-all ${
                    !config.coverPhotoUrl
                      ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8]"
                      : "border-[#D4C3AC] bg-[#FAF4E8] text-[#5C4B3E] hover:bg-[#EFE5D5]"
                  }`}
                >
                  <ImageIcon className="h-4 w-4 opacity-80" aria-hidden="true" />
                  <span>{t("Sin foto", "No photo")}</span>
                </button>

                {photoCandidates.map((entry) => {
                  const selected = config.coverPhotoUrl === entry.photoUrl;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => updateField("coverPhotoUrl", entry.photoUrl)}
                      aria-pressed={selected}
                      title={`Usar "${entry.title}" como portada`}
                      className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                        selected
                          ? "border-[#B85334] ring-2 ring-[#B85334]/30"
                          : "border-[#D8C9B4] opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={entry.photoUrl}
                        alt={entry.title}
                        className="h-full w-full object-cover"
                      />
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B85334] text-white shadow-xs">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {photoCandidates.length === 0 && (
                <p className="mt-1 text-xs text-[#756355]">
                  Añade alguna foto en el diario para poder seleccionarla como portada.
                </p>
              )}
            </div>
          </div>

          {/* Bloque 2: Contenido, privacidad para regalo y estilo visual */}
          <div className="space-y-4 rounded-2xl border border-[#D8C9B4] bg-[#FFFDF8] p-4">
            <div>
              <h3 className="font-editorial flex items-center gap-2 text-sm font-bold text-[#3C2E24]">
                <Gift className="h-4 w-4 text-[#73425B]" aria-hidden="true" />
                {t(
                  "2. Contenido y privacidad para regalo",
                  "2. Content & gift privacy",
                )}
              </h3>

              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSelectContentMode("todo")}
                  aria-pressed={config.contentMode === "todo"}
                  className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    config.contentMode === "todo"
                      ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8] shadow-xs"
                      : "border-[#D4C3AC] bg-[#FAF5EC] text-[#4E3F34] hover:bg-[#EFE5D5]"
                  }`}
                >
                  <span className="text-xs font-bold sm:text-sm">
                    {t("Todo el cuaderno", "Full notebook")}
                  </span>
                  <span className="text-[11px] opacity-85">
                    {t(
                      `Incluye todas las categorías del diario (${trip.entries.length})`,
                      `Includes all diary categories (${trip.entries.length})`,
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectContentMode("fotos_notas")}
                  aria-pressed={config.contentMode === "fotos_notas"}
                  className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    config.contentMode === "fotos_notas"
                      ? "border-[#73425B] bg-[#73425B] text-[#FFFDF8] shadow-xs"
                      : "border-[#D4C3AC] bg-[#FAF5EC] text-[#4E3F34] hover:bg-[#EFE5D5]"
                  }`}
                >
                  <span className="text-xs font-bold sm:text-sm">
                    {t(
                      "Solo fotos y notas (Regalo)",
                      "Photos & notes only (Gift)",
                    )}
                  </span>
                  <span className="text-[11px] opacity-85">
                    {t(
                      "Recuerdos emocionales sin códigos ni datos sensibles",
                      "Emotional memories without booking codes or private data",
                    )}
                  </span>
                </button>
              </div>

              {/* Controles finos de privacidad y detalle */}
              <div className="mt-3 space-y-2 rounded-xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] p-3 text-xs text-[#4C3D31]">
                <label className="flex min-h-[32px] cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={hideSensitiveData}
                    disabled={config.contentMode === "fotos_notas"}
                    onChange={(event) =>
                      updateField("giftPrivacyMode", event.target.checked)
                    }
                    className="h-4 w-4 rounded accent-[#73425B]"
                  />
                  <span className="font-medium">
                    {t(
                      "Ocultar códigos de reserva, localizadores y pases de Wallet (modo regalo)",
                      "Hide booking codes, locators, and Wallet passes (gift mode)",
                    )}
                  </span>
                </label>

                <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-0.5">
                  <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.includeLocations}
                      onChange={(event) =>
                        updateField("includeLocations", event.target.checked)
                      }
                      className="h-4 w-4 rounded accent-[#2B211B]"
                    />
                    <span>{t("Mostrar lugares", "Show places")}</span>
                  </label>

                  <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.includeTimes}
                      onChange={(event) =>
                        updateField("includeTimes", event.target.checked)
                      }
                      className="h-4 w-4 rounded accent-[#2B211B]"
                    />
                    <span>{t("Mostrar horas exactas", "Show exact times")}</span>
                  </label>

                  {tripHasAnyDayCapsule && (
                    <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={config.includeDayCapsules ?? true}
                        onChange={(event) =>
                          updateField(
                            "includeDayCapsules",
                            event.target.checked,
                          )
                        }
                        className="h-4 w-4 rounded accent-[#B4691E]"
                      />
                      <span>
                        {t("Incluir cápsulas del día", "Include day capsules")}
                      </span>
                    </label>
                  )}

                  {tripHasEpilogue && (
                    <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={config.includeEpilogue ?? true}
                        onChange={(event) =>
                          updateField("includeEpilogue", event.target.checked)
                        }
                        className="h-4 w-4 rounded accent-[#9B5B24]"
                      />
                      <span>
                        {t(
                          "Incluir cierre o epílogo final",
                          "Include closing epilogue",
                        )}
                      </span>
                    </label>
                  )}

                  {isClassicTrip && (
                    <>
                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeRouteMap ?? true}
                          onChange={(event) =>
                            updateField("includeRouteMap", event.target.checked)
                          }
                          className="h-4 w-4 rounded accent-[#3C6C50]"
                        />
                        <span>
                          {t(
                            "Incluir mapa visual de la ruta",
                            "Include visual route map",
                          )}
                        </span>
                      </label>

                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeEssentials ?? true}
                          onChange={(event) =>
                            updateField("includeEssentials", event.target.checked)
                          }
                          className="h-4 w-4 rounded accent-[#9B5B24]"
                        />
                        <span>
                          {t(
                            "Incluir imprescindibles y direcciones",
                            "Include essentials & addresses",
                          )}
                        </span>
                      </label>

                      <label
                        className={`flex min-h-[30px] items-center gap-2 ${
                          hideSensitiveData
                            ? "cursor-not-allowed opacity-65"
                            : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={showDirectionsLinksInPrint}
                          disabled={hideSensitiveData}
                          onChange={(event) =>
                            updateField(
                              "includeDirectionsLinks",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#3C6C50]"
                        />
                        <span>
                          {t("Incluir enlaces «Cómo llegar»", "Include 'Directions' links")}{" "}
                          {hideSensitiveData
                            ? t("(oculto en modo regalo)", "(hidden in gift mode)")
                            : t("(PDF interactivo)", "(interactive PDF)")}
                        </span>
                      </label>

                      <label
                        className={`flex min-h-[30px] items-center gap-2 ${
                          hideSensitiveData
                            ? "cursor-not-allowed opacity-65"
                            : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeExpensesSummaryChecked}
                          disabled={hideSensitiveData}
                          onChange={(event) =>
                            updateField(
                              "includeExpensesSummary",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#3C6C50]"
                        />
                        <span>
                          {t("Incluir resumen de cuentas", "Include expense summary")}{" "}
                          {hideSensitiveData
                            ? t("(oculto en modo regalo)", "(hidden in gift mode)")
                            : t("(uso personal)", "(personal copy)")}
                        </span>
                      </label>
                    </>
                  )}

                  {isBabyTrip && (
                    <>
                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeFutureLetters ?? true}
                          onChange={(event) =>
                            updateField("includeFutureLetters", event.target.checked)
                          }
                          className="h-4 w-4 rounded accent-[#73425B]"
                        />
                        <span>
                          {t(
                            "Incluir cartas para el futuro",
                            "Include letters to the future",
                          )}
                        </span>
                      </label>

                      {(config.includeFutureLetters ?? true) && (
                        <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={config.highlightFutureLettersSection ?? true}
                            onChange={(event) =>
                              updateField(
                                "highlightFutureLettersSection",
                                event.target.checked,
                              )
                            }
                            className="h-4 w-4 rounded accent-[#73425B]"
                          />
                          <span>
                            {t(
                              "Destacar cartas en capítulo propio",
                              "Feature letters in their own chapter",
                            )}
                          </span>
                        </label>
                      )}

                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeBabyMetrics ?? true}
                          onChange={(event) =>
                            updateField("includeBabyMetrics", event.target.checked)
                          }
                          className="h-4 w-4 rounded accent-[#3C6C50]"
                        />
                        <span>
                          {t(
                            "Mostrar medidas de crecimiento",
                            "Show growth measurements",
                          )}
                        </span>
                      </label>

                      <label
                        className={`flex min-h-[30px] items-center gap-2 ${
                          hideSensitiveData
                            ? "cursor-not-allowed opacity-65"
                            : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeBabyHealthRecords}
                          disabled={hideSensitiveData}
                          onChange={(event) =>
                            updateField(
                              "includeBabyHealthRecords",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#2B5B78]"
                        />
                        <span>
                          {t(
                            "Incluir vacunas y enfermedades",
                            "Include vaccines & illnesses",
                          )}{" "}
                          {hideSensitiveData
                            ? t("(oculto en modo regalo)", "(hidden in gift mode)")
                            : t("(solo copia personal)", "(personal copy only)")}
                        </span>
                      </label>
                    </>
                  )}

                  {isChallengeTrip && (
                    <>
                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeChallengeProgress ?? true}
                          onChange={(event) =>
                            updateField(
                              "includeChallengeProgress",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#2F5E43]"
                        />
                        <span>
                          {t(
                            "Incluir medidor de progreso del reto",
                            "Include challenge progress meter",
                          )}
                        </span>
                      </label>

                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeChallengeFeelings ?? true}
                          onChange={(event) =>
                            updateField(
                              "includeChallengeFeelings",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#B4691E]"
                        />
                        <span>
                          {t(
                            "Mostrar sensaciones antes y después",
                            "Show before & after feelings",
                          )}
                        </span>
                      </label>
                    </>
                  )}

                  {isMeetupTrip && (
                    <>
                      <label className="flex min-h-[30px] cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={config.includeSongbook ?? true}
                          onChange={(event) =>
                            updateField("includeSongbook", event.target.checked)
                          }
                          className="h-4 w-4 rounded accent-[#A64B2A]"
                        />
                        <span>
                          {t(
                            "Incluir cancionero de guitarra",
                            "Include guitar songbook",
                          )}
                        </span>
                      </label>

                      <label
                        className={`flex min-h-[30px] items-center gap-2 ${
                          hideSensitiveData
                            ? "cursor-not-allowed opacity-65"
                            : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeMeetupListChecked}
                          disabled={hideSensitiveData}
                          onChange={(event) =>
                            updateField(
                              "includeMeetupList",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#A64B2A]"
                        />
                        <span>
                          {t(
                            "Incluir lista de compras y aportaciones",
                            "Include shopping & contribution list",
                          )}{" "}
                          {hideSensitiveData
                            ? t("(oculto en modo regalo)", "(hidden in gift mode)")
                            : t("(organización)", "(planning)")}
                        </span>
                      </label>

                      <label
                        className={`flex min-h-[30px] items-center gap-2 ${
                          hideSensitiveData
                            ? "cursor-not-allowed opacity-65"
                            : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={includeExpensesSummaryChecked}
                          disabled={hideSensitiveData}
                          onChange={(event) =>
                            updateField(
                              "includeExpensesSummary",
                              event.target.checked,
                            )
                          }
                          className="h-4 w-4 rounded accent-[#3C6C50]"
                        />
                        <span>
                          {t("Incluir resumen de cuentas", "Include expense summary")}{" "}
                          {hideSensitiveData
                            ? t("(oculto en modo regalo)", "(hidden in gift mode)")
                            : t("(uso personal)", "(personal copy)")}
                        </span>
                      </label>
                    </>
                  )}
                </div>

                <p className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-[#3C6C50]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {hideSensitiveData
                      ? t(
                          "Privacidad activa: pases de Wallet, recordatorios y códigos de reserva quedan excluidos.",
                          "Privacy active: Wallet passes, reminders, and booking codes are excluded.",
                        )
                      : t(
                          "Pases de Wallet y recordatorios de pago siempre quedan fuera del imprimible.",
                          "Wallet passes and payment reminders are always excluded from print.",
                        )}
                  </span>
                </p>
              </div>
            </div>

            {/* Bloque 3: Selector de estilo visual */}
            <div>
              <h3 className="font-editorial flex items-center gap-2 text-sm font-bold text-[#3C2E24]">
                <Palette className="h-4 w-4 text-[#B4691E]" aria-hidden="true" />
                {t("3. Estilo visual del álbum", "3. Album visual style")}
              </h3>

              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {PRINT_STYLES.map((item) => {
                  const selected = config.style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateField("style", item.id)}
                      aria-pressed={selected}
                      className={`flex min-h-[72px] flex-col items-start justify-between rounded-xl border p-2.5 text-left transition-all ${
                        item.swatchClasses
                      } ${
                        selected
                          ? "ring-2 ring-[#B85334] ring-offset-1"
                          : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <span className="text-xs font-bold">
                        {locale === "en" ? item.labelEn : item.label}
                      </span>
                      <span className="mt-1 text-[10px] leading-snug opacity-80">
                        {locale === "en" ? item.descriptionEn : item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3 text-[11px] text-[#6E5C4E]">
          {t(
            "Consejo para PDF: al pulsar Imprimir / Guardar PDF, selecciona «Guardar como PDF» y activa «Gráficos de fondo» en tu navegador para mantener el papel y los colores vintage.",
            "PDF tip: when clicking Print / Save PDF, choose 'Save as PDF' and enable 'Background graphics' in your browser to keep the vintage paper and colors.",
          )}
        </p>
      </div>

      {/* VISTA PREVIA IMPRIMIBLE DEL ÁLBUM */}
      <div
        id="printable-album-sheet"
        className={`print-sheet mx-auto max-w-4xl overflow-hidden rounded-3xl border shadow-lg ${sheetOuterClasses}`}
      >
        {/* PÁGINA 1: PORTADA DEL ÁLBUM */}
        <section
          className={`print-page-break relative px-6 py-10 sm:px-12 sm:py-14 ${
            config.style === "scrapbook"
              ? "border-b-2 border-dashed border-[#D5C1A5]"
              : config.style === "editorial"
                ? "border-b border-[#DDD6C8]"
                : "border-b border-[#EAEAEA]"
          }`}
        >
          {config.style === "scrapbook" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-2xl border border-dashed border-[#CBB69A]"
              />
              <CoverPassportStamp className="absolute right-6 top-6 h-28 w-28 rotate-12 opacity-45" />
            </>
          )}

          {config.style === "editorial" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-5 border border-[#D8D0C2]"
            />
          )}

          <div
            className={`relative mx-auto max-w-2xl ${
              config.style === "minimalista" ? "text-left" : "text-center"
            }`}
          >
            {/* Emblema / sello oficial Memories Journal en la portada del álbum */}
            <div
              className={`mb-4 flex ${
                config.style === "minimalista" ? "justify-start" : "justify-center"
              }`}
            >
              <img
                src="/images/memories-logo.jpg"
                alt="Memories Journal"
                className={`aspect-square rounded-full object-contain ${
                  config.style === "scrapbook"
                    ? "h-20 w-20 border border-[#D6C3A8] bg-[#F5ECE0] p-1 shadow-xs sm:h-24 sm:w-24"
                    : config.style === "editorial"
                      ? "h-16 w-16 border border-[#D8D0C2] bg-[#F5ECE0] p-0.5 sm:h-20 sm:w-20"
                      : "h-14 w-14 border border-zinc-200 bg-[#F5ECE0] p-0.5 sm:h-16 sm:w-16"
                }`}
              />
            </div>

            <p
              className={
                config.style === "scrapbook"
                  ? "font-stamp inline-flex items-center gap-1.5 rounded-md border border-dashed border-[#C7B093] bg-[#F1E4CE] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5B4634]"
                  : config.style === "editorial"
                    ? "font-editorial text-xs uppercase tracking-[0.26em] text-[#7A6F62]"
                    : "text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500"
              }
            >
              {kindMeta.shortLabel} · {t("Álbum de recuerdos", "Memory album")}
            </p>

            <h1
              className={`mt-4 font-bold leading-tight ${
                config.style === "minimalista"
                  ? "text-3xl tracking-tight text-zinc-900 sm:text-5xl"
                  : "font-editorial text-3xl text-[#241B15] sm:text-5xl"
              }`}
            >
              {config.customTitle.trim() || trip.title}
            </h1>

            {config.dedication.trim() && (
              <p
                className={`mt-4 leading-relaxed ${
                  config.style === "scrapbook"
                    ? "font-journal text-base text-[#564538] sm:text-lg"
                    : config.style === "editorial"
                      ? "font-editorial text-base italic text-[#524A40] sm:text-lg"
                      : "text-base text-zinc-600 sm:text-lg"
                }`}
              >
                {config.dedication}
              </p>
            )}

            {/* Foto de portada seleccionada */}
            {config.coverPhotoUrl && (
              <div className="mt-8">
                {config.style === "scrapbook" ? (
                  <div className="relative mx-auto max-w-lg -rotate-[0.6deg] rounded-sm border border-[#DACBB5] bg-[#FFFDF9] p-3 pb-6 shadow-md">
                    <span
                      aria-hidden="true"
                      className="washi-tape pointer-events-none absolute -top-3 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-1 bg-[#D8B26E]/75"
                    />
                    <span className="photo-corner photo-corner-tl" aria-hidden="true" />
                    <span className="photo-corner photo-corner-tr" aria-hidden="true" />
                    <span className="photo-corner photo-corner-bl" aria-hidden="true" />
                    <span className="photo-corner photo-corner-br" aria-hidden="true" />
                    <img
                      src={config.coverPhotoUrl}
                      alt={`Portada de ${config.customTitle || trip.title}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ) : config.style === "editorial" ? (
                  <div className="mx-auto max-w-lg border border-[#D4CCB9] bg-white p-2.5 shadow-xs">
                    <img
                      src={config.coverPhotoUrl}
                      alt={`Portada de ${config.customTitle || trip.title}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-2xl border border-zinc-200">
                    <img
                      src={config.coverPhotoUrl}
                      alt={`Portada de ${config.customTitle || trip.title}`}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Metadatos de portada */}
            <div
              className={`mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm ${
                config.style === "minimalista"
                  ? "justify-start text-zinc-600"
                  : "justify-center text-[#5D4C3E]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 font-medium">
                <MapPin className="h-4 w-4 opacity-75" aria-hidden="true" />
                {trip.destination}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <CalendarDays className="h-4 w-4 opacity-75" aria-hidden="true" />
                {formatDateRange(trip.startDate, trip.endDate, locale)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Users className="h-4 w-4 opacity-75" aria-hidden="true" />
                {trip.travelers}
              </span>
            </div>
          </div>
        </section>

        {/* PÁGINAS INTERIORES DEL ÁLBUM */}
        <div className="space-y-10 px-6 py-8 sm:px-12 sm:py-12">
          {/* Mapa visual ilustrado de la ruta (opcional, solo en viaje clásico) */}
          {showRouteMapInPrint && (
            <section className="print-avoid-break space-y-3">
              {config.style === "scrapbook" && (
                <div className="flex items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#3C6C50] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Mapa de ruta", "Route map")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Recorrido de etapas y paradas", "Stages & stops route")}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#CDBBA3]"
                  />
                </div>
              )}
              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Itinerario
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Mapa de etapas y paradas
                  </h2>
                </div>
              )}
              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Ruta del viaje
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {routeStopsForPrint.length} paradas
                  </span>
                </div>
              )}

              <RouteMapCanvas
                tripTitle={config.customTitle.trim() || trip.title}
                destination={trip.destination}
                stops={routeStopsForPrint}
                style={config.style}
                interactive={false}
              />
            </section>
          )}

          {/* Medidor de progreso del reto (opcional, solo en Retos personales) */}
          {showChallengeProgressInPrint && challengeProgress && (
            <section className="print-avoid-break space-y-3">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#2F5E43] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Bitácora · Progreso", "Logbook · Progress")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Avance por etapas del reto", "Challenge stage progress")}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#A5C6AE]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Seguimiento del reto
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Progreso por etapas
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Progreso del reto
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {challengeProgress.percent}% completado
                  </span>
                </div>
              )}

              <div
                className={`rounded-2xl border p-4 sm:p-5 ${
                  config.style === "minimalista"
                    ? "border-zinc-200 bg-zinc-50/60"
                    : config.style === "editorial"
                      ? "border-[#DDD5C7] bg-[#FCFBF8]"
                      : "border-[#B8D2BF] bg-[#F4FAF5]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p
                      className={`inline-flex items-center gap-1.5 font-bold ${
                        config.style === "minimalista"
                          ? "text-base text-zinc-900"
                          : "font-editorial text-lg text-[#223B2C]"
                      }`}
                    >
                      <Mountain className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {challengeProgress.completedCount} de{" "}
                        {challengeProgress.targetCount}{" "}
                        {challengeProgress.targetCount === 1
                          ? "etapa completada"
                          : "etapas completadas"}
                      </span>
                    </p>
                    {trip.challengeGoal?.targetSummary && (
                      <p className="mt-0.5 text-xs opacity-80">
                        Meta: {trip.challengeGoal.targetSummary}
                      </p>
                    )}
                  </div>
                  <span
                    className={
                      config.style === "minimalista"
                        ? "text-base font-semibold text-zinc-900"
                        : "font-stamp rounded-lg border border-dashed border-[#7AA787] bg-white px-2.5 py-1 text-sm font-bold text-[#224A33]"
                    }
                  >
                    {challengeProgress.percent}%
                  </span>
                </div>

                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    className={`h-full rounded-full ${
                      config.style === "minimalista"
                        ? "bg-zinc-900"
                        : "bg-gradient-to-r from-[#2F5E43] to-[#B4691E]"
                    }`}
                    style={{ width: `${challengeProgress.percent}%` }}
                  />
                </div>
              </div>
            </section>
          )}

          {dayGroups.length > 0 ? (
            dayGroups.map((group) => {
              const stageHeading = usesStageLabels
                ? group.entries.find((e) => e.stageLabel)?.stageLabel
                : undefined;
              const chapterLabel = stageHeading
                ? stageHeading
                : group.dayNumber > 0
                  ? t(`Día ${group.dayNumber}`, `Day ${group.dayNumber}`)
                  : t("Fecha", "Date");

              const dayCapsule = showDayCapsulesInPrint
                ? trip.dayCapsules?.[group.date]
                : undefined;
              const showThisDayCapsule = hasDayCapsule(dayCapsule);

              return (
                <section key={group.date} className="space-y-5">
                  {/* Encabezado de jornada según estilo visual */}
                  {config.style === "scrapbook" && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="album-day-tab inline-flex items-center gap-2 bg-[#B85334] px-3.5 py-1.5 text-[#FFFDF8]">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#F3EADC]"
                        />
                        <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                          {chapterLabel}
                        </span>
                      </span>
                      <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                        {group.heading}
                      </h2>
                      <div
                        aria-hidden="true"
                        className="h-px flex-1 border-t-2 border-dashed border-[#CDBBA3]"
                      />
                    </div>
                  )}

                  {config.style === "editorial" && (
                    <div className="border-b border-[#D5CEC2] pb-2.5">
                      <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                        {chapterLabel}
                      </p>
                      <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C] sm:text-2xl">
                        {group.heading}
                      </h2>
                    </div>
                  )}

                  {config.style === "minimalista" && (
                    <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
                        {group.heading}
                      </h2>
                      <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                        {chapterLabel}
                      </span>
                    </div>
                  )}

                  {/* Cápsula del día opcional */}
                  {showThisDayCapsule && dayCapsule && (
                    <div
                      className={`print-avoid-break rounded-2xl border px-4 py-3 text-xs ${
                        config.style === "minimalista"
                          ? "border-zinc-200 bg-zinc-50/70 text-zinc-700"
                          : config.style === "editorial"
                            ? "border-[#DDD5C7] bg-[#FCFBF8] text-[#4E453B]"
                            : "border-dashed border-[#D8B98B] bg-[#FCF6EA] text-[#5B4430]"
                      }`}
                    >
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] opacity-75">
                        {t("Cápsula del día", "Day capsule")}
                      </p>
                      {dayCapsule.highlight && (
                        <p className="font-editorial mt-0.5 text-sm font-bold text-current">
                          {dayCapsule.highlight}
                        </p>
                      )}
                      {(dayCapsule.quoteOrSong || dayCapsule.moodNote) && (
                        <p className="mt-1 opacity-85">
                          {[dayCapsule.quoteOrSong, dayCapsule.moodNote]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Recuerdos de la jornada */}
                  <div className="space-y-5">
                    {group.entries.map((entry) => {
                      const catMeta = localizeCategoryMeta(
                        getCategoryMeta(entry.category, trip.kind),
                        trip.kind,
                        locale,
                      );
                      const showCode = !hideSensitiveData && Boolean(entry.bookingCode);
                      const entryIsFirstTime = isBabyTrip && Boolean(entry.isFirstTime);
                      const entryIsLetter = isBabyTrip && Boolean(entry.isFutureLetter);
                      const showEntryMetrics =
                        includeBabyMetrics && hasBabyGrowthMetrics(entry.babyMetrics);
                      const entryStageCompleted =
                        isChallengeTrip && Boolean(entry.stageCompleted);
                      const showEntryFeelings =
                        includeChallengeFeelings &&
                        hasChallengeFeelings(entry.challengeFeelings);
                      const entryDirectionsHref = showDirectionsLinksInPrint
                        ? buildDirectionsUrl({
                            customUrl: entry.directionsUrl,
                            location: entry.location,
                            destination: trip.destination,
                          })
                        : null;

                      if (config.style === "scrapbook") {
                        return (
                          <article
                            key={entry.id}
                            className={`print-avoid-break relative rounded-2xl border p-4 shadow-xs sm:p-5 ${
                              entryIsLetter
                                ? "border-2 border-[#CFA39A] bg-[#FCF4EC]"
                                : "border-[#D8C7AE] bg-[#FFFDF8]"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {entryIsLetter ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#73425B] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFDF8]">
                                      <Mail className="h-3 w-3" aria-hidden="true" />
                                      Carta para el futuro
                                    </span>
                                  ) : (
                                    <span
                                      className={`inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClasses}`}
                                    >
                                      {catMeta.label}
                                    </span>
                                  )}
                                  {entryIsFirstTime && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#D9A958] bg-[#FBE6BD] px-2 py-0.5 text-[11px] font-bold text-[#6E3F10]">
                                      <Star
                                        className="h-3 w-3 fill-current"
                                        aria-hidden="true"
                                      />
                                      {entry.firstTimeLabel || "Primera vez"}
                                    </span>
                                  )}
                                  {entryStageCompleted && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#7FA88C] bg-[#D9ECDD] px-2 py-0.5 text-[11px] font-bold text-[#224A33]">
                                      <CheckCircle2
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                      Completada
                                    </span>
                                  )}
                                  {entry.stageLabel && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#D4C3AC] bg-[#FAF4E8] px-2 py-0.5 text-[11px] font-semibold text-[#5C493A]">
                                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                                      {entry.stageLabel}
                                    </span>
                                  )}
                                  {entryIsLetter && entry.letterOpenWhen && (
                                    <span className="font-journal inline-flex items-center gap-1 rounded-full border border-dashed border-[#CFA39A] bg-[#FFFDF9] px-2 py-0.5 text-[11px] text-[#6B3B4E]">
                                      <Feather className="h-3 w-3" aria-hidden="true" />
                                      Abrir: {entry.letterOpenWhen}
                                    </span>
                                  )}
                                  {config.includeTimes && entry.time && (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B5A4C]">
                                      <Clock className="h-3 w-3" aria-hidden="true" />
                                      {entry.time}
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-editorial mt-2 text-lg font-bold text-[#241B15]">
                                  {entry.title}
                                </h3>

                                {entry.atmosphereTags &&
                                  entry.atmosphereTags.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1.5">
                                      {entry.atmosphereTags.map((tag) => (
                                        <AtmosphereStamp
                                          key={tag}
                                          tag={tag}
                                          compact
                                        />
                                      ))}
                                    </div>
                                  )}

                                {((config.includeLocations && entry.location) ||
                                  showCode ||
                                  Boolean(entryDirectionsHref)) && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#594A3E]">
                                    {config.includeLocations && entry.location && (
                                      <span className="inline-flex items-center gap-1">
                                        <MapPin
                                          className="h-3.5 w-3.5 text-[#B85334]"
                                          aria-hidden="true"
                                        />
                                        {entry.location}
                                      </span>
                                    )}
                                    {entryDirectionsHref && (
                                      <a
                                        href={entryDirectionsHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-semibold text-[#224A33] underline decoration-dotted underline-offset-2"
                                      >
                                        <Navigation
                                          className="h-3 w-3"
                                          aria-hidden="true"
                                        />
                                        <span>Cómo llegar</span>
                                      </a>
                                    )}
                                    {showCode && (
                                      <span className="font-stamp inline-flex items-center gap-1 rounded border border-dashed border-[#C7B398] bg-[#F7EFE1] px-2 py-0.5 font-bold">
                                        <Ticket className="h-3 w-3" aria-hidden="true" />
                                        {entry.bookingCode}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="pointer-events-none flex shrink-0 items-center gap-2">
                                <CategoryStamp
                                  category={entry.category}
                                  tripKind={trip.kind}
                                  date={entry.date}
                                  className="hidden -rotate-6 sm:inline-flex"
                                />
                                <EventDoodle
                                  category={entry.category}
                                  tripKind={trip.kind}
                                  title={entry.title}
                                  location={entry.location}
                                  notes={entry.notes}
                                  className="h-11 w-11"
                                />
                              </div>
                            </div>

                            {showEntryMetrics && entry.babyMetrics && (
                              <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-[#DEC9D2] bg-[#FAF2F6]/80 px-3 py-1.5 text-[11px] text-[#543747]">
                                {entry.babyMetrics.ageOrWeek && (
                                  <span className="inline-flex items-center gap-1 font-semibold">
                                    <CalendarHeart className="h-3 w-3" aria-hidden="true" />
                                    {entry.babyMetrics.ageOrWeek}
                                  </span>
                                )}
                                {entry.babyMetrics.weight && (
                                  <span className="inline-flex items-center gap-1 font-semibold">
                                    <Scale className="h-3 w-3" aria-hidden="true" />
                                    {entry.babyMetrics.weight}
                                  </span>
                                )}
                                {entry.babyMetrics.height && (
                                  <span className="inline-flex items-center gap-1 font-semibold">
                                    <Ruler className="h-3 w-3" aria-hidden="true" />
                                    {entry.babyMetrics.height}
                                  </span>
                                )}
                                {entry.babyMetrics.evolutionNote && (
                                  <span className="italic">
                                    · {entry.babyMetrics.evolutionNote}
                                  </span>
                                )}
                              </div>
                            )}

                            {showEntryFeelings && entry.challengeFeelings && (
                              <div className="mt-3 space-y-1 rounded-xl border border-dashed border-[#B6CEBC] bg-[#F4FAF5] px-3 py-2 text-[11px] text-[#2D4737]">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                  {(entry.challengeFeelings.beforeMood ||
                                    entry.challengeFeelings.beforeEnergy) && (
                                    <span className="inline-flex items-center gap-1 font-semibold">
                                      <Sunrise className="h-3 w-3" aria-hidden="true" />
                                      Antes:{" "}
                                      {[
                                        entry.challengeFeelings.beforeMood,
                                        entry.challengeFeelings.beforeEnergy
                                          ? `Energía ${entry.challengeFeelings.beforeEnergy}`
                                          : undefined,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </span>
                                  )}
                                  {(entry.challengeFeelings.afterMood ||
                                    entry.challengeFeelings.afterFatigue) && (
                                    <span className="inline-flex items-center gap-1 font-semibold text-[#6E3F10]">
                                      <Flag className="h-3 w-3" aria-hidden="true" />
                                      Después:{" "}
                                      {[
                                        entry.challengeFeelings.afterMood,
                                        entry.challengeFeelings.afterFatigue,
                                      ]
                                        .filter(Boolean)
                                        .join(" · ")}
                                    </span>
                                  )}
                                </div>
                                {entry.challengeFeelings.takeaway && (
                                  <p className="font-journal italic">
                                    «{entry.challengeFeelings.takeaway}»
                                  </p>
                                )}
                              </div>
                            )}

                            {entry.photoUrl && (
                              <figure className="mt-3.5">
                                <div className="relative rounded-sm border border-[#DDD0BE] bg-[#FFFDF9] p-2.5 pb-4 shadow-sm">
                                  <span className="photo-corner photo-corner-tl" aria-hidden="true" />
                                  <span className="photo-corner photo-corner-tr" aria-hidden="true" />
                                  <span className="photo-corner photo-corner-bl" aria-hidden="true" />
                                  <span className="photo-corner photo-corner-br" aria-hidden="true" />
                                  <img
                                    src={entry.photoUrl}
                                    alt={entry.title}
                                    className="aspect-[16/10] w-full object-cover"
                                  />
                                </div>
                              </figure>
                            )}

                            {entry.notes && (
                              <p
                                className={`font-journal mt-3 whitespace-pre-line text-sm leading-relaxed text-[#463930] ${
                                  entryIsLetter
                                    ? "rounded-xl border border-dashed border-[#D8B4AC] bg-[#FFFDF9] px-3.5 py-3"
                                    : ""
                                }`}
                              >
                                {entry.notes}
                              </p>
                            )}
                          </article>
                        );
                      }

                      if (config.style === "editorial") {
                        return (
                          <article
                            key={entry.id}
                            className={`print-avoid-break pb-5 last:border-b-0 ${
                              entryIsLetter
                                ? "rounded-xl border border-[#D8C7BC] bg-[#FCF8F3] p-4"
                                : "border-b border-[#EAE3D7]"
                            }`}
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="font-editorial text-[11px] uppercase tracking-[0.18em] text-[#7A6F62]">
                                {entryIsLetter ? "Carta para el futuro" : catMeta.label}
                                {entryIsFirstTime
                                  ? ` · ${entry.firstTimeLabel || "Primera vez"}`
                                  : ""}
                                {entryStageCompleted ? " · Completada" : ""}
                                {entry.stageLabel ? ` · ${entry.stageLabel}` : ""}
                              </span>
                              {config.includeTimes && entry.time && (
                                <span className="font-editorial text-xs italic text-[#7A6F62]">
                                  {entry.time}
                                </span>
                              )}
                            </div>

                            <h3 className="font-editorial mt-1 text-xl font-bold text-[#23201C]">
                              {entry.title}
                            </h3>

                            {entry.atmosphereTags &&
                              entry.atmosphereTags.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {entry.atmosphereTags.map((tag) => (
                                    <AtmosphereStamp
                                      key={tag}
                                      tag={tag}
                                      compact
                                    />
                                  ))}
                                </div>
                              )}

                            {entryIsLetter && entry.letterOpenWhen && (
                              <p className="font-editorial mt-1 text-xs italic text-[#6B4E59]">
                                Para abrir: {entry.letterOpenWhen}
                              </p>
                            )}

                            {((config.includeLocations && entry.location) ||
                              showCode ||
                              Boolean(entryDirectionsHref)) && (
                              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#645B50]">
                                {config.includeLocations && entry.location && (
                                  <span>{entry.location}</span>
                                )}
                                {entryDirectionsHref && (
                                  <a
                                    href={entryDirectionsHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-medium text-[#224A33] underline underline-offset-2"
                                  >
                                    <Navigation
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>Cómo llegar</span>
                                  </a>
                                )}
                                {showCode && (
                                  <span className="font-stamp font-semibold">
                                    Ref. {entry.bookingCode}
                                  </span>
                                )}
                              </div>
                            )}

                            {showEntryMetrics && entry.babyMetrics && (
                              <p className="font-editorial mt-2 text-xs italic text-[#5B5248]">
                                {[
                                  entry.babyMetrics.ageOrWeek,
                                  entry.babyMetrics.weight,
                                  entry.babyMetrics.height,
                                  entry.babyMetrics.evolutionNote,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            )}

                            {showEntryFeelings && entry.challengeFeelings && (
                              <p className="font-editorial mt-2 text-xs italic text-[#4E5A51]">
                                {[
                                  entry.challengeFeelings.beforeMood ||
                                  entry.challengeFeelings.beforeEnergy
                                    ? `Antes: ${[
                                        entry.challengeFeelings.beforeMood,
                                        entry.challengeFeelings.beforeEnergy,
                                      ]
                                        .filter(Boolean)
                                        .join(", ")}`
                                    : undefined,
                                  entry.challengeFeelings.afterMood ||
                                  entry.challengeFeelings.afterFatigue
                                    ? `Después: ${[
                                        entry.challengeFeelings.afterMood,
                                        entry.challengeFeelings.afterFatigue,
                                      ]
                                        .filter(Boolean)
                                        .join(", ")}`
                                    : undefined,
                                  entry.challengeFeelings.takeaway,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            )}

                            {entry.photoUrl && (
                              <figure className="mt-3.5 border border-[#DDD5C7] bg-white p-2">
                                <img
                                  src={entry.photoUrl}
                                  alt={entry.title}
                                  className="aspect-[16/10] w-full object-cover"
                                />
                              </figure>
                            )}

                            {entry.notes && (
                              <p className="font-editorial mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#3A352E]">
                                {entry.notes}
                              </p>
                            )}
                          </article>
                        );
                      }

                      // Estilo Minimalista limpio
                      return (
                        <article
                          key={entry.id}
                          className={`print-avoid-break rounded-2xl border p-4 sm:p-5 ${
                            entryIsLetter
                              ? "border-zinc-300 bg-zinc-50/70"
                              : "border-zinc-200 bg-white"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                            <span className="font-medium uppercase tracking-wider">
                              {entryIsLetter ? "Carta para el futuro" : catMeta.label}
                              {entryIsFirstTime
                                ? ` · ${entry.firstTimeLabel || "Primera vez"}`
                                : ""}
                              {entry.stageLabel ? ` · ${entry.stageLabel}` : ""}
                            </span>
                            {config.includeTimes && entry.time && (
                              <span>{entry.time}</span>
                            )}
                          </div>

                          <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">
                            {entry.title}
                          </h3>

                          {entry.atmosphereTags &&
                            entry.atmosphereTags.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {entry.atmosphereTags.map((tag) => (
                                  <AtmosphereStamp
                                    key={tag}
                                    tag={tag}
                                    compact
                                    minimal
                                  />
                                ))}
                              </div>
                            )}

                          {entryIsLetter && entry.letterOpenWhen && (
                            <p className="mt-0.5 text-xs italic text-zinc-500">
                              Para abrir: {entry.letterOpenWhen}
                            </p>
                          )}

                          {((config.includeLocations && entry.location) ||
                            showCode ||
                            Boolean(entryDirectionsHref)) && (
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                              {config.includeLocations && entry.location && (
                                <span>{entry.location}</span>
                              )}
                              {entryDirectionsHref && (
                                <a
                                  href={entryDirectionsHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-zinc-800 underline underline-offset-2"
                                >
                                  <Navigation
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  <span>Cómo llegar</span>
                                </a>
                              )}
                              {showCode && (
                                <span className="font-mono font-medium text-zinc-700">
                                  {entry.bookingCode}
                                </span>
                              )}
                            </div>
                          )}

                          {showEntryMetrics && entry.babyMetrics && (
                            <p className="mt-2 text-xs text-zinc-500">
                              {[
                                entry.babyMetrics.ageOrWeek,
                                entry.babyMetrics.weight,
                                entry.babyMetrics.height,
                                entry.babyMetrics.evolutionNote,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}

                          {showEntryFeelings && entry.challengeFeelings && (
                            <p className="mt-2 text-xs text-zinc-500">
                              {[
                                entry.challengeFeelings.beforeMood ||
                                entry.challengeFeelings.beforeEnergy
                                  ? `Antes: ${[
                                      entry.challengeFeelings.beforeMood,
                                      entry.challengeFeelings.beforeEnergy,
                                    ]
                                      .filter(Boolean)
                                      .join(", ")}`
                                  : undefined,
                                entry.challengeFeelings.afterMood ||
                                entry.challengeFeelings.afterFatigue
                                  ? `Después: ${[
                                      entry.challengeFeelings.afterMood,
                                      entry.challengeFeelings.afterFatigue,
                                    ]
                                      .filter(Boolean)
                                      .join(", ")}`
                                  : undefined,
                                entry.challengeFeelings.takeaway,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}

                          {entry.photoUrl && (
                            <figure className="mt-3.5 overflow-hidden rounded-xl">
                              <img
                                src={entry.photoUrl}
                                alt={entry.title}
                                className="aspect-[16/10] w-full object-cover"
                              />
                            </figure>
                          )}

                          {entry.notes && (
                            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                              {entry.notes}
                            </p>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })
          ) : !showFutureLettersChapter ? (
            <div className="rounded-2xl border border-dashed border-[#CDBBA3] p-8 text-center">
              <p className="font-editorial text-lg font-bold">
                No hay elementos con el filtro de contenido actual
              </p>
              <p className="mt-1 text-sm opacity-75">
                Cambia a «Todo el cuaderno» o añade alguna foto o nota en el diario para generar tu álbum.
              </p>
            </div>
          ) : null}

          {/* Capítulo destacado opcional «Cartas para el futuro» (solo Baby trip) */}
          {showFutureLettersChapter && (
            <section className="print-avoid-break space-y-5">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#73425B] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      Sobre sellado
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    Cartas para el futuro
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#D4B4C3]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2.5">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Epistolario familiar
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C] sm:text-2xl">
                    Cartas para el futuro
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
                    Cartas para el futuro
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {futureLettersList.length}{" "}
                    {futureLettersList.length === 1 ? "carta" : "cartas"}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {futureLettersList.map((letter) => (
                  <article
                    key={letter.id}
                    className={`print-avoid-break rounded-2xl border p-5 ${
                      config.style === "scrapbook"
                        ? "border-2 border-[#CFA39A] bg-[#FCF4EC]"
                        : config.style === "editorial"
                          ? "border-[#D8CEC0] bg-[#FCF9F4]"
                          : "border-zinc-200 bg-zinc-50/60"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={
                          config.style === "minimalista"
                            ? "text-xs font-medium uppercase tracking-wider text-zinc-500"
                            : "font-stamp inline-flex items-center gap-1.5 rounded-full bg-[#F5E8EE] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5E3249]"
                        }
                      >
                        {config.style !== "minimalista" && (
                          <Mail className="h-3 w-3" aria-hidden="true" />
                        )}
                        {formatShortDate(letter.date)}
                        {letter.stageLabel ? ` · ${letter.stageLabel}` : ""}
                      </span>

                      {letter.letterOpenWhen && (
                        <span
                          className={
                            config.style === "minimalista"
                              ? "text-xs italic text-zinc-500"
                              : "font-journal inline-flex items-center gap-1 rounded-full border border-dashed border-[#CFA39A] bg-[#FFFDF9] px-2.5 py-0.5 text-xs text-[#6B3B4E]"
                          }
                        >
                          <Feather className="h-3 w-3" aria-hidden="true" />
                          Para abrir: {letter.letterOpenWhen}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`mt-2.5 font-bold ${
                        config.style === "minimalista"
                          ? "text-lg text-zinc-900"
                          : "font-editorial text-xl text-[#241B15]"
                      }`}
                    >
                      {letter.title}
                    </h3>

                    {letter.notes && (
                      <p
                        className={`mt-3 whitespace-pre-line leading-relaxed ${
                          config.style === "scrapbook"
                            ? "font-journal rounded-xl border border-dashed border-[#D8B4AC] bg-[#FFFDF9] px-4 py-3.5 text-sm text-[#3E2C28]"
                            : config.style === "editorial"
                              ? "font-editorial text-[15px] text-[#3A352E]"
                              : "text-sm text-zinc-700"
                        }`}
                      >
                        {letter.notes}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Apartado opcional de Imprescindibles y direcciones (solo en viaje clásico) */}
          {showEssentialsInPrint && (
            <section className="print-avoid-break space-y-4">
              {config.style === "scrapbook" && (
                <div className="flex items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#9B5B24] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Libreta", "Address book")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Imprescindibles y direcciones", "Essentials & addresses")}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#CDBBA3]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Guía personal
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Imprescindibles y direcciones
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Imprescindibles y direcciones
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {essentialsList.length} sitios
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {essentialsList.map((item) => {
                  const catMeta = localizeEssentialCategoryMeta(
                    getEssentialCategoryMeta(item.category),
                    locale,
                  );
                  const essDirectionsHref = showDirectionsLinksInPrint
                    ? buildDirectionsUrl({
                        customUrl: item.directionsUrl,
                        location: item.address,
                        destination: trip.destination,
                      })
                    : null;
                  return (
                    <article
                      key={item.id}
                      className={`print-avoid-break rounded-2xl border p-4 ${
                        config.style === "minimalista"
                          ? "border-zinc-200 bg-white"
                          : config.style === "editorial"
                            ? "border-[#DDD5C7] bg-[#FFFDF9]"
                            : "border-[#D8C7AE] bg-[#FFFDF8]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={
                            config.style === "minimalista"
                              ? "text-[11px] font-semibold uppercase tracking-wider text-zinc-500"
                              : `inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClasses}`
                          }
                        >
                          {catMeta.label}
                        </span>
                        {item.wouldRepeat && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9B4125]">
                            <Heart
                              className="h-3 w-3 fill-current"
                              aria-hidden="true"
                            />
                            Para repetir
                          </span>
                        )}
                      </div>

                      <h3
                        className={`mt-2 font-bold ${
                          config.style === "minimalista"
                            ? "text-base text-zinc-900"
                            : "font-editorial text-base text-[#241B15]"
                        }`}
                      >
                        {item.name}
                      </h3>

                      {(config.includeLocations || Boolean(essDirectionsHref)) && (
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#645549]">
                          {config.includeLocations && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{item.address}</span>
                            </span>
                          )}
                          {essDirectionsHref && (
                            <a
                              href={essDirectionsHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#224A33] underline decoration-dotted underline-offset-2"
                            >
                              <Navigation className="h-3 w-3" aria-hidden="true" />
                              <span>Cómo llegar</span>
                            </a>
                          )}
                        </div>
                      )}

                      <p
                        className={`mt-2 text-xs leading-relaxed sm:text-sm ${
                          config.style === "scrapbook"
                            ? "font-journal text-[#463930]"
                            : config.style === "editorial"
                              ? "font-editorial text-[#3A352E]"
                              : "text-zinc-600"
                        }`}
                      >
                        {item.recommendation}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Anexo opcional de vacunación y enfermedades (solo Baby trip, excluido por defecto y oculto en modo regalo) */}
          {showBabyHealthInPrint && (
            <section className="print-avoid-break space-y-5">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#2B5B78] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      Anexo personal
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    Seguimiento de vacunación y salud
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#B2CDDD]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Registro personal
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Vacunación y seguimiento de salud
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Vacunación y salud
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    Uso personal
                  </span>
                </div>
              )}

              {babyVaccinesList.length > 0 && (
                <div className="space-y-2.5">
                  <h3
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                      config.style === "minimalista"
                        ? "text-zinc-800"
                        : "font-editorial text-[#1E445D]"
                    }`}
                  >
                    <ShieldPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Registro de vacunación ({babyVaccinesList.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {babyVaccinesList.map((vac) => (
                      <article
                        key={vac.id}
                        className={`print-avoid-break rounded-xl border p-3.5 text-xs ${
                          config.style === "minimalista"
                            ? "border-zinc-200 bg-white text-zinc-700"
                            : "border-[#C4DAE7] bg-[#FFFDF9] text-[#3B3028]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-semibold">
                            {vac.status === "aplicada" ? "Aplicada" : "Pendiente"}
                            {vac.stageOrAge ? ` · ${vac.stageOrAge}` : ""}
                          </span>
                          <span className="font-stamp text-[11px] opacity-75">
                            {formatShortDate(vac.date)}
                          </span>
                        </div>
                        <p className="font-editorial mt-1 text-sm font-bold text-[#241B15]">
                          {vac.name}
                        </p>
                        {vac.center && (
                          <p className="mt-0.5 opacity-80">{vac.center}</p>
                        )}
                        {vac.notes && <p className="mt-1 opacity-85">{vac.notes}</p>}
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {babyIllnessesList.length > 0 && (
                <div className="space-y-2.5">
                  <h3
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                      config.style === "minimalista"
                        ? "text-zinc-800"
                        : "font-editorial text-[#7D311E]"
                    }`}
                  >
                    <Thermometer className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Episodios y enfermedades ({babyIllnessesList.length})
                    </span>
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {babyIllnessesList.map((ep) => (
                      <article
                        key={ep.id}
                        className={`print-avoid-break rounded-xl border p-3.5 text-xs ${
                          config.style === "minimalista"
                            ? "border-zinc-200 bg-white text-zinc-700"
                            : "border-[#DFC0B7] bg-[#FFFDF9] text-[#3B3028]"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-semibold">
                            {ep.status === "en_curso" ? "En curso" : "Recuperado"}
                            {ep.temperature ? ` · ${ep.temperature}` : ""}
                          </span>
                          <span className="font-stamp text-[11px] opacity-75">
                            {formatShortDate(ep.startDate)}
                            {ep.endDate ? ` → ${formatShortDate(ep.endDate)}` : ""}
                          </span>
                        </div>
                        <p className="font-editorial mt-1 text-sm font-bold text-[#241B15]">
                          {ep.title}
                        </p>
                        {ep.symptoms && (
                          <p className="mt-0.5 opacity-85">
                            Síntomas: {ep.symptoms}
                          </p>
                        )}
                        {ep.careNotes && (
                          <p className="mt-1 opacity-85">{ep.careNotes}</p>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Resumen opcional de cuentas compartidas (solo viaje clásico, excluido por defecto y oculto en modo regalo) */}
          {showExpensesSummaryInPrint && expenseSummaries.length > 0 && (
            <section className="print-avoid-break space-y-4">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#3C6C50] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Cuentas · Uso personal", "Split · Personal copy")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Resumen de gastos compartidos", "Shared expenses summary")}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#B2CEB9]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Anexo personal
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Resumen de cuentas compartidas
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Resumen de cuentas
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {sharedExpensesList.length} gastos
                  </span>
                </div>
              )}

              {expenseSummaries.map((summary) => (
                <div
                  key={summary.currency}
                  className={`rounded-2xl border p-4 text-xs ${
                    config.style === "minimalista"
                      ? "border-zinc-200 bg-zinc-50/50 text-zinc-700"
                      : config.style === "editorial"
                        ? "border-[#DDD5C7] bg-[#FCFBF8] text-[#3A352E]"
                        : "border-[#B8D2BF] bg-[#F4FAF5] text-[#2B3D32]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-current/20 pb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-bold">
                      <Coins className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Total compartido ({summary.expenseCount}{" "}
                        {summary.expenseCount === 1 ? "gasto" : "gastos"})
                      </span>
                    </span>
                    <span className="font-stamp text-sm font-bold">
                      {formatCents(summary.totalCents, summary.currency)}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <p className="font-semibold uppercase tracking-wider opacity-75">
                        Balance por participante
                      </p>
                      {summary.balances.map((b) => (
                        <div
                          key={b.participantId}
                          className="flex items-center justify-between gap-2"
                        >
                          <span>
                            {b.name} (pagó{" "}
                            {formatCents(b.paidCents, summary.currency)})
                          </span>
                          <span className="font-stamp font-bold">
                            {b.netCents > 0 ? "+" : ""}
                            {formatCents(b.netCents, summary.currency)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <p className="font-semibold uppercase tracking-wider opacity-75">
                        Liquidación sugerida
                      </p>
                      {summary.transfers.length > 0 ? (
                        summary.transfers.map((transfer, idx) => (
                          <div
                            key={`${transfer.fromId}-${transfer.toId}-${idx}`}
                            className="flex items-center justify-between gap-2"
                          >
                            <span>
                              {transfer.fromName} → {transfer.toName}
                            </span>
                            <span className="font-stamp font-bold">
                              {formatCents(transfer.amountCents, summary.currency)}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="italic opacity-80">
                          {t(
                            "Cuentas equilibradas sin transferencias pendientes.",
                            "All settled up — no transfers needed.",
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Cancionero de guitarra opcional (solo Quedadas o encuentros) */}
          {showSongbookInPrint && (
            <section className="space-y-5">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#A64B2A] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Cancionero", "Songbook")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Cancionero para guitarra", "Guitar songbook")} ({guitarSongsList.length})
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#D8BE9A]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Repertorio acústico
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Cancionero para guitarra ({guitarSongsList.length})
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Cancionero para guitarra ({guitarSongsList.length})
                  </h2>
                  <Guitar className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
              )}

              <div className="space-y-4">
                {guitarSongsList.map((song, idx) => (
                  <article
                    key={song.id}
                    className={`print-avoid-break rounded-2xl border p-4 sm:p-5 ${
                      config.style === "minimalista"
                        ? "border-zinc-200 bg-white text-zinc-800"
                        : config.style === "editorial"
                          ? "border-[#DDD5C7] bg-[#FCFBF8] text-[#2A241E]"
                          : "border-[#D8BE9A] bg-[#FFFDF8] text-[#352214]"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h3 className="font-editorial text-lg font-bold">
                          {idx + 1}. {song.title}
                        </h3>
                        {song.artist && (
                          <p className="text-xs opacity-75">{song.artist}</p>
                        )}
                      </div>
                      {song.keyOrCapo && (
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            config.style === "minimalista"
                              ? "border-zinc-300 bg-zinc-50 text-zinc-700"
                              : "border-[#D9A789] bg-[#FBEAE0] text-[#8E3C20]"
                          }`}
                        >
                          {song.keyOrCapo}
                        </span>
                      )}
                    </div>

                    {song.rhythmNote && (
                      <p className="mt-1.5 text-xs italic opacity-80">
                        Ritmo: {song.rhythmNote}
                      </p>
                    )}

                    {song.chordsOrTab?.trim() && (
                      <pre
                        className={`mt-3 overflow-x-auto rounded-xl border p-3 font-mono text-[11px] leading-relaxed ${
                          config.style === "minimalista"
                            ? "border-zinc-200 bg-zinc-50 text-zinc-800"
                            : "border-[#DFCCA8] bg-[#FAF2E1] text-[#352214]"
                        }`}
                      >
                        {song.chordsOrTab}
                      </pre>
                    )}

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
                      {song.lyrics}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* Lista de compras y aportaciones opcional (solo Quedadas, excluida en modo regalo) */}
          {showMeetupListInPrint && (
            <section className="print-avoid-break space-y-4">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#73425B] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Aportaciones", "Shopping list")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Quién compra qué", "Who brings what")} ({meetupContributionsList.length})
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#D8BE9A]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Organización del encuentro
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Lista de compras y aportaciones
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Lista de compras y aportaciones
                  </h2>
                  <ShoppingBasket
                    className="h-4 w-4 text-zinc-400"
                    aria-hidden="true"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {meetupContributionsList.map((contrib) => {
                  const catMeta = localizeMeetupContributionCategoryMeta(
                    getMeetupContributionCategoryMeta(contrib.category),
                    locale,
                  );
                  const responsible = contrib.assigneeId
                    ? participantNameMap.get(contrib.assigneeId)
                    : undefined;
                  return (
                    <div
                      key={contrib.id}
                      className={`print-avoid-break rounded-xl border p-3 text-xs ${
                        config.style === "minimalista"
                          ? "border-zinc-200 bg-white text-zinc-700"
                          : "border-[#DFCCA8] bg-[#FFFDF8] text-[#4B3524]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold uppercase tracking-wide opacity-75">
                          {catMeta.shortLabel}
                        </span>
                        <span className="font-semibold">
                          {contrib.status === "listo" ? "✓ Listo" : "○ Pendiente"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold">{contrib.item}</p>
                      <p className="mt-1 opacity-80">
                        Responsable: <strong>{responsible ?? "Sin asignar"}</strong>
                        {contrib.quantity ? ` · ${contrib.quantity}` : ""}
                        {contrib.estimatedCost ? ` · ${contrib.estimatedCost}` : ""}
                      </p>
                      {contrib.notes && (
                        <p className="mt-1 italic opacity-75">{contrib.notes}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Cierre o epílogo del cuaderno (opcional para todos los tipos de viaje) */}
          {showEpilogueInPrint && trip.epilogue && (
            <section className="print-avoid-break space-y-4">
              {config.style === "scrapbook" && (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="album-day-tab inline-flex items-center gap-2 bg-[#9B5B24] px-3.5 py-1.5 text-[#FFFDF8]">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#F3EADC]"
                    />
                    <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                      {t("Epílogo", "Epilogue")}
                    </span>
                  </span>
                  <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                    {t("Cierre del cuaderno", "Closing epilogue")}
                  </h2>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 border-t-2 border-dashed border-[#CDBBA3]"
                  />
                </div>
              )}

              {config.style === "editorial" && (
                <div className="border-b border-[#D5CEC2] pb-2">
                  <p className="font-editorial text-xs uppercase tracking-[0.22em] text-[#7A6F62]">
                    Última página
                  </p>
                  <h2 className="font-editorial mt-0.5 text-xl font-bold text-[#23201C]">
                    Epílogo y cierre
                  </h2>
                </div>
              )}

              {config.style === "minimalista" && (
                <div className="flex items-baseline justify-between border-b border-zinc-200 pb-2">
                  <h2 className="text-lg font-semibold tracking-tight text-zinc-900">
                    Epílogo
                  </h2>
                  <BookHeart className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                </div>
              )}

              <div
                className={`space-y-3 rounded-2xl border p-5 ${
                  config.style === "minimalista"
                    ? "border-zinc-200 bg-zinc-50/50 text-zinc-700"
                    : config.style === "editorial"
                      ? "border-[#DDD5C7] bg-[#FCFBF8] text-[#3A352E]"
                      : "border-2 border-dashed border-[#D4BE9E] bg-[#FAF3E6] text-[#3B2E26]"
                }`}
              >
                {trip.epilogue.summary && (
                  <p
                    className={`whitespace-pre-line leading-relaxed ${
                      config.style === "scrapbook"
                        ? "font-journal text-sm sm:text-[15px]"
                        : config.style === "editorial"
                          ? "font-editorial text-[15px]"
                          : "text-sm"
                    }`}
                  >
                    {trip.epilogue.summary}
                  </p>
                )}

                {trip.epilogue.closingSongOrPhrase && (
                  <p
                    className={`inline-flex items-center gap-2 text-xs font-semibold ${
                      config.style === "minimalista"
                        ? "text-zinc-600"
                        : "rounded-xl border border-dashed border-[#D6C3A8] bg-[#FFFDF9] px-3 py-1.5 text-[#554132]"
                    }`}
                  >
                    <Music className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{trip.epilogue.closingSongOrPhrase}</span>
                  </p>
                )}

                {trip.epilogue.farewell && (
                  <p
                    className={`border-t border-dashed border-current/20 pt-3 text-sm italic ${
                      config.style === "minimalista"
                        ? "text-zinc-600"
                        : "font-editorial text-[#59473A]"
                    }`}
                  >
                    — {trip.epilogue.farewell}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Pie de álbum */}
          <footer
            className={`border-t pt-5 text-center text-xs ${
              config.style === "minimalista"
                ? "border-zinc-200 text-zinc-400"
                : "border-dashed border-[#D2C1AA] text-[#7D6B5C]"
            }`}
          >
            {config.customTitle.trim() || trip.title} · {totalPrintedCount}{" "}
            {totalPrintedCount === 1
              ? t("recuerdo", "memory")
              : t("recuerdos", "memories")}
            {hideSensitiveData
              ? ` · ${t("Edición limpia para regalar", "Clean gift edition")}`
              : ""}
          </footer>
        </div>
      </div>
    </section>
  );
}
