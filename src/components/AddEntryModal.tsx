"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ImagePlus,
  Mail,
  Ruler,
  ScanText,
  Star,
  X,
} from "lucide-react";
import { AtmosphereIcon } from "@/components/AtmosphereStamp";
import { CategoryIcon } from "@/components/CategoryBadge";
import {
  localizeAtmosphereTagMeta,
  localizeCategoryMeta,
  useLocale,
} from "@/lib/i18n";
import { sanitizeCustomDirectionsUrl } from "@/lib/mapLinks";
import {
  ATMOSPHERE_TAGS,
  BABY_FIRST_TIME_SUGGESTIONS,
  BABY_LETTER_OPEN_WHEN_SUGGESTIONS,
  BABY_STAGE_SUGGESTIONS,
  CHALLENGE_AFTER_MOOD_SUGGESTIONS,
  CHALLENGE_BEFORE_MOOD_SUGGESTIONS,
  CHALLENGE_ENERGY_SUGGESTIONS,
  CHALLENGE_FATIGUE_SUGGESTIONS,
  CHALLENGE_STAGE_SUGGESTIONS,
  ENTRY_CATEGORIES,
  MEETUP_STAGE_SUGGESTIONS,
  getCategoryMeta,
  hasBabyGrowthMetrics,
  hasChallengeFeelings,
  type AtmosphereTag,
  type BabyGrowthMetrics,
  type ChallengeFeelings,
  type EntryCategory,
  type NewEntryInput,
  type TripKind,
} from "@/types/travel";

export type EntryModalPreset = "default" | "first_time" | "future_letter";

interface AddEntryModalProps {
  isOpen: boolean;
  defaultDate: string;
  tripKind?: TripKind;
  initialPreset?: EntryModalPreset;
  prefillDraft?: Partial<NewEntryInput> | null;
  onOpenTranscribe?: () => void;
  onClose: () => void;
  onSubmit: (input: NewEntryInput) => void;
}

export function AddEntryModal({
  isOpen,
  defaultDate,
  tripKind = "clasico",
  initialPreset = "default",
  prefillDraft = null,
  onOpenTranscribe,
  onClose,
  onSubmit,
}: AddEntryModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [category, setCategory] = useState<EntryCategory>("nota");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [directionsUrl, setDirectionsUrl] = useState("");
  const [stageLabel, setStageLabel] = useState("");
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [firstTimeLabel, setFirstTimeLabel] = useState("");
  const [isFutureLetter, setIsFutureLetter] = useState(false);
  const [letterOpenWhen, setLetterOpenWhen] = useState("");
  const [showBabyMetrics, setShowBabyMetrics] = useState(false);
  const [metricAgeOrWeek, setMetricAgeOrWeek] = useState("");
  const [metricWeight, setMetricWeight] = useState("");
  const [metricHeight, setMetricHeight] = useState("");
  const [metricEvolutionNote, setMetricEvolutionNote] = useState("");
  const [stageCompleted, setStageCompleted] = useState(false);
  const [showChallengeFeelings, setShowChallengeFeelings] = useState(false);
  const [beforeMood, setBeforeMood] = useState("");
  const [beforeEnergy, setBeforeEnergy] = useState("");
  const [afterMood, setAfterMood] = useState("");
  const [afterFatigue, setAfterFatigue] = useState("");
  const [takeaway, setTakeaway] = useState("");
  const [atmosphereTags, setAtmosphereTags] = useState<AtmosphereTag[]>([]);
  const [bookingCode, setBookingCode] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);

    if (prefillDraft) {
      setCategory(prefillDraft.category ?? "nota");
      setTitle(prefillDraft.title ?? "");
      setDate(prefillDraft.date ?? defaultDate);
      setTime(prefillDraft.time ?? "");
      setLocation(prefillDraft.location ?? "");
      setBookingCode(prefillDraft.bookingCode ?? "");
      setPhotoUrl(prefillDraft.photoUrl ?? "");
      setNotes(prefillDraft.notes ?? "");
      setAtmosphereTags(prefillDraft.atmosphereTags ?? []);
    } else {
      setDate(defaultDate);
      setAtmosphereTags([]);
    }

    if (tripKind === "baby_trip") {
      if (initialPreset === "future_letter") {
        setCategory("nota");
        setIsFutureLetter(true);
        setIsFirstTime(false);
      } else if (initialPreset === "first_time") {
        setCategory("actividad");
        setIsFirstTime(true);
        setIsFutureLetter(false);
      } else {
        setIsFirstTime(false);
        setIsFutureLetter(false);
      }
    } else {
      setIsFirstTime(false);
      setIsFutureLetter(false);
      setShowBabyMetrics(false);
    }
  }, [isOpen, defaultDate, tripKind, initialPreset, prefillDraft]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isClassicTrip = tripKind === "clasico";
  const isBabyTrip = tripKind === "baby_trip";
  const isChallengeTrip = tripKind === "reto_personal";
  const isMeetupTrip = tripKind === "quedada";
  const showStagePicker = isBabyTrip || isChallengeTrip || isMeetupTrip;
  const stageSuggestions = isBabyTrip
    ? BABY_STAGE_SUGGESTIONS
    : isMeetupTrip
      ? MEETUP_STAGE_SUGGESTIONS
      : CHALLENGE_STAGE_SUGGESTIONS;
  const activeCategory = localizeCategoryMeta(
    getCategoryMeta(category, tripKind),
    tripKind,
    locale,
  );

  const resetForm = () => {
    setCategory("nota");
    setTitle("");
    setDate(defaultDate);
    setTime("");
    setLocation("");
    setDirectionsUrl("");
    setStageLabel("");
    setIsFirstTime(false);
    setFirstTimeLabel("");
    setIsFutureLetter(false);
    setLetterOpenWhen("");
    setShowBabyMetrics(false);
    setMetricAgeOrWeek("");
    setMetricWeight("");
    setMetricHeight("");
    setMetricEvolutionNote("");
    setStageCompleted(false);
    setShowChallengeFeelings(false);
    setBeforeMood("");
    setBeforeEnergy("");
    setAfterMood("");
    setAfterFatigue("");
    setTakeaway("");
    setAtmosphereTags([]);
    setBookingCode("");
    setPhotoUrl("");
    setNotes("");
    setErrorMessage(null);
  };

  const handlePhotoFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Selecciona un archivo de imagen válido.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoUrl(reader.result);
        setErrorMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage("Añade un título breve para guardar este recuerdo o avance.");
      return;
    }
    if (!date) {
      setErrorMessage("Indica una fecha para situarlo en la cronología.");
      return;
    }

    let cleanDirectionsUrl: string | undefined;
    if (isClassicTrip && directionsUrl.trim()) {
      const sanitized = sanitizeCustomDirectionsUrl(directionsUrl);
      if (!sanitized) {
        setErrorMessage(
          "El enlace de «Cómo llegar» debe ser una URL válida (por ejemplo, https://maps.google.com/...).",
        );
        return;
      }
      cleanDirectionsUrl = sanitized;
    }

    const rawMetrics: BabyGrowthMetrics | undefined = isBabyTrip
      ? {
          ageOrWeek: metricAgeOrWeek.trim() || undefined,
          weight: metricWeight.trim() || undefined,
          height: metricHeight.trim() || undefined,
          evolutionNote: metricEvolutionNote.trim() || undefined,
        }
      : undefined;
    const cleanMetrics = hasBabyGrowthMetrics(rawMetrics) ? rawMetrics : undefined;

    const rawFeelings: ChallengeFeelings | undefined = isChallengeTrip
      ? {
          beforeMood: beforeMood.trim() || undefined,
          beforeEnergy: beforeEnergy.trim() || undefined,
          afterMood: afterMood.trim() || undefined,
          afterFatigue: afterFatigue.trim() || undefined,
          takeaway: takeaway.trim() || undefined,
        }
      : undefined;
    const cleanFeelings = hasChallengeFeelings(rawFeelings)
      ? rawFeelings
      : undefined;

    onSubmit({
      category,
      title: cleanTitle,
      date,
      time: time.trim() || undefined,
      location: location.trim() || undefined,
      directionsUrl: cleanDirectionsUrl,
      stageLabel: stageLabel.trim() || undefined,
      isFirstTime: isBabyTrip && isFirstTime ? true : undefined,
      firstTimeLabel:
        isBabyTrip && isFirstTime && firstTimeLabel.trim()
          ? firstTimeLabel.trim()
          : undefined,
      isFutureLetter: isBabyTrip && isFutureLetter ? true : undefined,
      letterOpenWhen:
        isBabyTrip && isFutureLetter && letterOpenWhen.trim()
          ? letterOpenWhen.trim()
          : undefined,
      babyMetrics: cleanMetrics,
      stageCompleted: isChallengeTrip && stageCompleted ? true : undefined,
      challengeFeelings: cleanFeelings,
      atmosphereTags: atmosphereTags.length > 0 ? atmosphereTags : undefined,
      bookingCode:
        activeCategory.supportsBookingCode && bookingCode.trim()
          ? bookingCode.trim().toUpperCase()
          : undefined,
      photoUrl:
        activeCategory.supportsPhoto && photoUrl.trim()
          ? photoUrl.trim()
          : undefined,
      notes: notes.trim() || undefined,
    });

    resetForm();
    onClose();
  };

  const tapeClass = isBabyTrip
    ? "bg-[#9E6B84]/55"
    : isChallengeTrip
      ? "bg-[#4B7B5D]/55"
      : isMeetupTrip
        ? "bg-[#C97B3D]/60"
        : "bg-[#D8B26E]/65";

  const submitClass = isBabyTrip
    ? "border-[#5D3248] bg-[#73425B] hover:bg-[#5F354B]"
    : isChallengeTrip
      ? "border-[#254B35] bg-[#2F5E43] hover:bg-[#244A34]"
      : isMeetupTrip
        ? "border-[#8E3C20] bg-[#A64B2A] hover:bg-[#8E3C20]"
        : "border-[#9B4125] bg-[#B85334] hover:bg-[#A1462A]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#231912]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="safe-bottom paper-sheet relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className={`washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] ${tapeClass}`}
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div>
            <h2
              id={titleId}
              className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
            >
              {isBabyTrip
                ? t("Nuevo hito o recuerdo del bebé", "New baby milestone or memory")
                : isChallengeTrip
                  ? t("Registrar etapa, hito o avance", "Log stage, milestone, or progress")
                  : isMeetupTrip
                    ? t("Nuevo momento de la quedada", "New meetup moment")
                    : t("Nuevo recorte para el álbum", "New album memory")}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
              {isBabyTrip
                ? t(
                    "Guarda ecografías, citas, primeras veces o cartas ordenadas por fecha.",
                    "Save ultrasounds, checkups, first times, or letters sorted by date.",
                  )
                : isChallengeTrip
                  ? t(
                      "Anota distancias, refugios, controles, fotos de cumbre o sensaciones del reto.",
                      "Log distances, mountain huts, checkpoints, summit photos, or feelings.",
                    )
                  : isMeetupTrip
                    ? t(
                        "Guarda llegadas, comidas, sobremesas con guitarra, fotos de grupo y anécdotas.",
                        "Save arrivals, meals, guitar sing-alongs, group photos, and stories.",
                      )
                    : t(
                        "Se situará automáticamente en su jornada de la cronología.",
                        "It will be placed automatically in its day on the timeline.",
                      )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar modal", "Close modal")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {onOpenTranscribe && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CEB696] bg-[#FAF4E8] px-3.5 py-2.5 text-xs text-[#5E4D40]">
              <span>
                {t(
                  "¿Quieres rellenar desde una captura, nota o PDF?",
                  "Want to fill this in from a screenshot, note, or PDF?",
                )}
              </span>
              <button
                type="button"
                onClick={onOpenTranscribe}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C7A68C] bg-[#FFFDF8] px-3 font-semibold text-[#8E3C20] hover:bg-[#FBEAE0]"
              >
                <ScanText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("Transcribir imagen / PDF", "Transcribe image / PDF")}</span>
              </button>
            </div>
          )}

          {/* Selector táctil de categoría contextual */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {isBabyTrip
                ? t("Tipo de momento o cita", "Type of moment or checkup")
                : isChallengeTrip
                  ? t("Tipo de registro del reto", "Type of challenge entry")
                  : isMeetupTrip
                    ? t("Tipo de momento o plan", "Type of moment or plan")
                    : t("Tipo de recuerdo o reserva", "Type of memory or booking")}
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {ENTRY_CATEGORIES.map((rawItem) => {
                const item = localizeCategoryMeta(
                  getCategoryMeta(rawItem.id, tripKind),
                  tripKind,
                  locale,
                );
                const selected = item.id === category;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-all ${
                      selected
                        ? item.activeChipClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:border-[#BFA88E] hover:bg-[#F6EFE2]"
                    }`}
                  >
                    <CategoryIcon
                      category={item.id}
                      tripKind={tripKind}
                      className="h-4 w-4"
                    />
                    <span className="text-center leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Etapa / hito contextual para Baby trip o Retos personales */}
          {showStagePicker && (
            <div>
              <label
                htmlFor="entry-stage"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {isBabyTrip
                  ? "Etapa del embarazo o edad del bebé"
                  : isMeetupTrip
                    ? "Momento de la quedada (opcional)"
                    : "Etapa o hito del reto"}
              </label>
              <input
                id="entry-stage"
                type="text"
                value={stageLabel}
                onChange={(event) => setStageLabel(event.target.value)}
                placeholder={
                  isBabyTrip
                    ? "Ej. Semana 20 · Ecografía, Nacimiento, 3 meses..."
                    : isMeetupTrip
                      ? "Ej. Llegada, Aperitivo, Barbacoa, Sobremesa y guitarras..."
                      : "Ej. Etapa 1, Hito clave, Día de prueba, Meta superada..."
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {stageSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setStageLabel(suggestion)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      stageLabel === suggestion
                        ? isBabyTrip
                          ? "border-[#73425B] bg-[#73425B] text-white"
                          : "border-[#2F5E43] bg-[#2F5E43] text-white"
                        : isBabyTrip
                          ? "border-[#D8C5CF] bg-[#F8EFF3] text-[#5B2E45] hover:bg-[#EEDCE5]"
                          : "border-[#A5C6AE] bg-[#EDF6EE] text-[#224A33] hover:bg-[#D9ECDD]"
                    }`}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Opciones exclusivas de Baby trip: Primera vez, Carta para el futuro y Medidas opcionales */}
          {isBabyTrip && (
            <div className="space-y-3 rounded-2xl border border-[#DFC7D2] bg-[#FAF2F6] p-3.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIsFirstTime((prev) => !prev)}
                  aria-pressed={isFirstTime}
                  className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    isFirstTime
                      ? "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs"
                      : "border-[#D8C5CF] bg-[#FFFDF9] text-[#5B2E45] hover:bg-[#F3E5EC]"
                  }`}
                >
                  <Star
                    className={`h-4 w-4 shrink-0 ${isFirstTime ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                  <span>Marcar como «Primera vez»</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsFutureLetter((prev) => !prev)}
                  aria-pressed={isFutureLetter}
                  className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                    isFutureLetter
                      ? "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs"
                      : "border-[#D8C5CF] bg-[#FFFDF9] text-[#5B2E45] hover:bg-[#F3E5EC]"
                  }`}
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Carta para el futuro</span>
                </button>
              </div>

              {isFirstTime && (
                <div className="space-y-2 rounded-xl border border-dashed border-[#DFB974] bg-[#FFFDF7] p-3">
                  <label
                    htmlFor="entry-first-time-label"
                    className="block text-[11px] font-semibold uppercase tracking-wide text-[#6E3F10]"
                  >
                    Etiqueta del hito / primera vez (opcional)
                  </label>
                  <input
                    id="entry-first-time-label"
                    type="text"
                    value={firstTimeLabel}
                    onChange={(event) => setFirstTimeLabel(event.target.value)}
                    placeholder="Ej. Primera ecografía, Primera sonrisa, Primeros pasos..."
                    className="min-h-[40px] w-full rounded-lg border border-[#DEC493] bg-white px-3 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20 sm:text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {BABY_FIRST_TIME_SUGGESTIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setFirstTimeLabel(item)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          firstTimeLabel === item
                            ? "border-[#945415] bg-[#B4691E] text-white"
                            : "border-[#E3C996] bg-[#FEF6E3] text-[#6E3F10] hover:bg-[#F9E6BC]"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isFutureLetter && (
                <div className="space-y-2 rounded-xl border border-dashed border-[#CFA39A] bg-[#FCF4EC] p-3">
                  <label
                    htmlFor="entry-letter-open-when"
                    className="block text-[11px] font-semibold uppercase tracking-wide text-[#5D3248]"
                  >
                    Para abrir o leer cuando… (opcional)
                  </label>
                  <input
                    id="entry-letter-open-when"
                    type="text"
                    value={letterOpenWhen}
                    onChange={(event) => setLetterOpenWhen(event.target.value)}
                    placeholder="Ej. Cuando aprendas a leer, En tu 18.º cumpleaños..."
                    className="min-h-[40px] w-full rounded-lg border border-[#D4B4C3] bg-white px-3 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#73425B] focus:outline-none focus:ring-2 focus:ring-[#73425B]/20 sm:text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {BABY_LETTER_OPEN_WHEN_SUGGESTIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setLetterOpenWhen(item)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          letterOpenWhen === item
                            ? "border-[#5D3248] bg-[#73425B] text-white"
                            : "border-[#D8C5CF] bg-[#FFFDF9] text-[#5B2E45] hover:bg-[#F3E5EC]"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bloque discreto y desplegable para medidas / crecimiento orientativos (opcional) */}
              <div className="border-t border-dashed border-[#DFC7D2] pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowBabyMetrics((prev) => !prev)}
                  aria-expanded={showBabyMetrics}
                  className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-2 py-1 text-left text-xs font-semibold text-[#5B2E45] transition-colors hover:bg-[#F3E5EC]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Ruler className="h-3.5 w-3.5 text-[#73425B]" aria-hidden="true" />
                    <span>Medidas / crecimiento orientativos (opcional)</span>
                  </span>
                  {showBabyMetrics ? (
                    <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {showBabyMetrics && (
                  <div className="mt-2.5 space-y-2.5 rounded-xl border border-[#E2CED8] bg-[#FFFDF9] p-3">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="baby-metric-age"
                          className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                        >
                          Semana / edad
                        </label>
                        <input
                          id="baby-metric-age"
                          type="text"
                          value={metricAgeOrWeek}
                          onChange={(event) => setMetricAgeOrWeek(event.target.value)}
                          placeholder="Ej. Sem. 20 / 3 meses"
                          className="min-h-[40px] w-full rounded-lg border border-[#D4C3AC] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#73425B] focus:outline-none focus:ring-2 focus:ring-[#73425B]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="baby-metric-weight"
                          className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                        >
                          Peso orientativo
                        </label>
                        <input
                          id="baby-metric-weight"
                          type="text"
                          value={metricWeight}
                          onChange={(event) => setMetricWeight(event.target.value)}
                          placeholder="Ej. 3,380 kg"
                          className="min-h-[40px] w-full rounded-lg border border-[#D4C3AC] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#73425B] focus:outline-none focus:ring-2 focus:ring-[#73425B]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="baby-metric-height"
                          className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                        >
                          Talla orientativa
                        </label>
                        <input
                          id="baby-metric-height"
                          type="text"
                          value={metricHeight}
                          onChange={(event) => setMetricHeight(event.target.value)}
                          placeholder="Ej. 50 cm"
                          className="min-h-[40px] w-full rounded-lg border border-[#D4C3AC] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#73425B] focus:outline-none focus:ring-2 focus:ring-[#73425B]/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="baby-metric-note"
                        className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                      >
                        Nota breve de evolución (opcional)
                      </label>
                      <input
                        id="baby-metric-note"
                        type="text"
                        value={metricEvolutionNote}
                        onChange={(event) => setMetricEvolutionNote(event.target.value)}
                        placeholder="Ej. Sostiene la cabecita con firmeza, duerme del tirón..."
                        className="min-h-[40px] w-full rounded-lg border border-[#D4C3AC] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#73425B] focus:outline-none focus:ring-2 focus:ring-[#73425B]/20"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Opciones exclusivas de Retos personales: Etapa completada y Sensaciones antes/después */}
          {isChallengeTrip && (
            <div className="space-y-3 rounded-2xl border border-[#B2CEB9] bg-[#EFF7F1] p-3.5">
              <button
                type="button"
                onClick={() => setStageCompleted((prev) => !prev)}
                aria-pressed={stageCompleted}
                className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  stageCompleted
                    ? "border-[#254B35] bg-[#2F5E43] text-[#FFFDF8] shadow-xs"
                    : "border-[#A5C6AE] bg-[#FFFDF9] text-[#224A33] hover:bg-[#E2F0E5]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {stageCompleted
                    ? "Etapa / hito marcado como completado ✓"
                    : "Marcar esta etapa o hito como completado"}
                </span>
              </button>

              <div className="border-t border-dashed border-[#B8D2BF] pt-2.5">
                <button
                  type="button"
                  onClick={() => setShowChallengeFeelings((prev) => !prev)}
                  aria-expanded={showChallengeFeelings}
                  className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-2 py-1 text-left text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#E2F0E5]"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-[#2F5E43]" aria-hidden="true" />
                    <span>Sensaciones antes y después de la etapa (opcional)</span>
                  </span>
                  {showChallengeFeelings ? (
                    <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {showChallengeFeelings && (
                  <div className="mt-2.5 space-y-3 rounded-xl border border-[#C3DBC9] bg-[#FFFDF9] p-3">
                    {/* Antes de empezar */}
                    <div className="space-y-2">
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] text-[#2F5E43]">
                        Al empezar (antes)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="challenge-before-mood"
                            className="mb-1 block text-[11px] font-semibold text-[#4A5E51]"
                          >
                            Ánimo inicial
                          </label>
                          <input
                            id="challenge-before-mood"
                            type="text"
                            value={beforeMood}
                            onChange={(event) => setBeforeMood(event.target.value)}
                            placeholder="Ej. Con ganas, concentrado..."
                            className="min-h-[38px] w-full rounded-lg border border-[#C7D7CB] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
                          />
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {CHALLENGE_BEFORE_MOOD_SUGGESTIONS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setBeforeMood(item)}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                  beforeMood === item
                                    ? "border-[#254B35] bg-[#2F5E43] text-white"
                                    : "border-[#C3DBC9] bg-[#EFF7F1] text-[#224A33] hover:bg-[#D9ECDD]"
                                }`}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="challenge-before-energy"
                            className="mb-1 block text-[11px] font-semibold text-[#4A5E51]"
                          >
                            Energía al salir
                          </label>
                          <input
                            id="challenge-before-energy"
                            type="text"
                            value={beforeEnergy}
                            onChange={(event) => setBeforeEnergy(event.target.value)}
                            placeholder="Ej. Alta, buena, media..."
                            className="min-h-[38px] w-full rounded-lg border border-[#C7D7CB] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
                          />
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {CHALLENGE_ENERGY_SUGGESTIONS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setBeforeEnergy(item)}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                  beforeEnergy === item
                                    ? "border-[#254B35] bg-[#2F5E43] text-white"
                                    : "border-[#C3DBC9] bg-[#EFF7F1] text-[#224A33] hover:bg-[#D9ECDD]"
                                }`}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Al terminar */}
                    <div className="space-y-2 border-t border-dashed border-[#D3E3D7] pt-2.5">
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] text-[#8B531B]">
                        Al terminar (después)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="challenge-after-mood"
                            className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                          >
                            Sensación al acabar
                          </label>
                          <input
                            id="challenge-after-mood"
                            type="text"
                            value={afterMood}
                            onChange={(event) => setAfterMood(event.target.value)}
                            placeholder="Ej. Orgulloso, reto superado..."
                            className="min-h-[38px] w-full rounded-lg border border-[#DFC9A4] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
                          />
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {CHALLENGE_AFTER_MOOD_SUGGESTIONS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setAfterMood(item)}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                  afterMood === item
                                    ? "border-[#945415] bg-[#B4691E] text-white"
                                    : "border-[#E3C996] bg-[#FEF6E3] text-[#6E3F10] hover:bg-[#F9E6BC]"
                                }`}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="challenge-after-fatigue"
                            className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                          >
                            Cansancio / piernas
                          </label>
                          <input
                            id="challenge-after-fatigue"
                            type="text"
                            value={afterFatigue}
                            onChange={(event) => setAfterFatigue(event.target.value)}
                            placeholder="Ej. Moderado, piernas cargadas..."
                            className="min-h-[38px] w-full rounded-lg border border-[#DFC9A4] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
                          />
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {CHALLENGE_FATIGUE_SUGGESTIONS.map((item) => (
                              <button
                                key={item}
                                type="button"
                                onClick={() => setAfterFatigue(item)}
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                  afterFatigue === item
                                    ? "border-[#945415] bg-[#B4691E] text-white"
                                    : "border-[#E3C996] bg-[#FEF6E3] text-[#6E3F10] hover:bg-[#F9E6BC]"
                                }`}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="challenge-takeaway"
                          className="mb-1 block text-[11px] font-semibold text-[#5E4D40]"
                        >
                          Aprendizaje o nota breve al terminar (opcional)
                        </label>
                        <input
                          id="challenge-takeaway"
                          type="text"
                          value={takeaway}
                          onChange={(event) => setTakeaway(event.target.value)}
                          placeholder="Ej. Dosificar en la primera subida marcó la diferencia..."
                          className="min-h-[38px] w-full rounded-lg border border-[#D4C3AC] bg-white px-2.5 py-1.5 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Título */}
          <div>
            <label
              htmlFor="entry-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Título *
            </label>
            <input
              id="entry-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={activeCategory.placeholderTitle}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
            />
          </div>

          {/* Fecha y hora */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="entry-date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Fecha *
              </label>
              <input
                id="entry-date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>

            <div>
              <label
                htmlFor="entry-time"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Hora (opcional)
              </label>
              <input
                id="entry-time"
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>
          </div>

          {/* Lugar */}
          <div>
            <label
              htmlFor="entry-location"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {isBabyTrip
                ? "Lugar, consulta o entorno"
                : isChallengeTrip
                  ? "Tramo, punto de control o ubicación"
                  : "Lugar o dirección"}
            </label>
            <input
              id="entry-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder={
                isBabyTrip
                  ? "Ej. Consulta Obstetricia 4B, En casa, Parque..."
                  : isChallengeTrip
                    ? "Ej. Collado de la Vega, km 18, Refugio 1.680 m..."
                    : "Ej. Barrio Alto, Terminal 4, Mirador..."
              }
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
            />
          </div>

          {/* Enlace personalizado «Cómo llegar» (opcional, exclusivo de viaje clásico) */}
          {isClassicTrip && (
            <div>
              <label
                htmlFor="entry-directions-url"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Enlace «Cómo llegar» personalizado (opcional)
              </label>
              <input
                id="entry-directions-url"
                type="url"
                value={directionsUrl}
                onChange={(event) => setDirectionsUrl(event.target.value)}
                placeholder="https://maps.google.com/... (si se deja vacío, se genera desde el lugar)"
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
              />
            </div>
          )}

          {/* Código de reserva / dorsal / referencia */}
          {activeCategory.supportsBookingCode && (
            <div>
              <label
                htmlFor="entry-booking"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {isBabyTrip
                  ? "Referencia de cita / reserva (opcional)"
                  : isChallengeTrip
                    ? "Dorsal, refugio o código de inscripción (opcional)"
                    : "Código de reserva / localizador"}
              </label>
              <input
                id="entry-booking"
                type="text"
                value={bookingCode}
                onChange={(event) => setBookingCode(event.target.value)}
                placeholder={
                  isBabyTrip
                    ? "Ej. ECO-20S-LEO"
                    : isChallengeTrip
                      ? "Ej. PICOS-418 / REF-VEGA-206"
                      : "Ej. IB-3102-LX"
                }
                className="font-stamp min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm uppercase tracking-wider text-[#2B211B] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>
          )}

          {/* Foto local del dispositivo */}
          {activeCategory.supportsPhoto && (
            <div className="space-y-2.5">
              <label
                htmlFor="entry-photo-file"
                className="block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {isBabyTrip
                  ? "Foto o ecografía (desde el dispositivo)"
                  : isChallengeTrip
                    ? "Foto de etapa o cumbre (desde el dispositivo)"
                    : "Fotografía (desde el dispositivo)"}
              </label>
              <label
                htmlFor="entry-photo-file"
                className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C7B299] bg-[#FFFDF9] px-4 py-3 text-sm font-medium text-[#4F4035] transition-colors hover:border-[#B85334] hover:bg-[#FBF1E9]"
              >
                <ImagePlus className="h-4 w-4 text-[#B85334]" aria-hidden="true" />
                <span>
                  {photoUrl ? "Cambiar imagen" : "Elegir foto de galería o cámara"}
                </span>
                <input
                  id="entry-photo-file"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoFileChange}
                  className="sr-only"
                />
              </label>
              {photoUrl && (
                <div className="relative rounded-sm border border-[#DDD0BE] bg-[#FFFDF9] p-2 pb-3 shadow-sm">
                  <span className="photo-corner photo-corner-tl" aria-hidden="true" />
                  <span className="photo-corner photo-corner-tr" aria-hidden="true" />
                  <span className="photo-corner photo-corner-bl" aria-hidden="true" />
                  <span className="photo-corner photo-corner-br" aria-hidden="true" />
                  <div className="overflow-hidden border border-[#E7DCCB] bg-[#EFE6D7]">
                    <img
                      src={photoUrl}
                      alt="Vista previa de la imagen seleccionada"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sellos artesanales de ambiente o emoción (opcional, todos los modos) */}
          <fieldset>
            <legend className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]">
              {t(
                "Sellos de ambiente o emoción (opcional)",
                "Mood or atmosphere stamps (optional)",
              )}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {ATMOSPHERE_TAGS.map((rawTagMeta) => {
                const tagMeta = localizeAtmosphereTagMeta(rawTagMeta, locale);
                const selected = atmosphereTags.includes(tagMeta.id);
                return (
                  <button
                    key={tagMeta.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setAtmosphereTags((prev) =>
                        prev.includes(tagMeta.id)
                          ? prev.filter((item) => item !== tagMeta.id)
                          : [...prev, tagMeta.id],
                      )
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-dashed px-2.5 text-xs font-semibold transition ${
                      selected
                        ? tagMeta.activeClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#FAF2E2]"
                    }`}
                  >
                    <AtmosphereIcon tag={tagMeta.id} className="h-3.5 w-3.5" />
                    <span>{tagMeta.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Notas */}
          <div>
            <label
              htmlFor="entry-notes"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {isBabyTrip && isFutureLetter
                ? "Texto de la carta para el futuro"
                : isBabyTrip
                  ? "Recuerdo, sensaciones o datos del hito"
                  : isChallengeTrip
                    ? "Bitácora: distancia, desnivel, ritmo o sensaciones"
                    : "Notas o recuerdo"}
            </label>
            <textarea
              id="entry-notes"
              rows={isBabyTrip && isFutureLetter ? 5 : 3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={
                isBabyTrip && isFutureLetter
                  ? "Querido bebé,\n\nHoy queremos contarte cómo vivimos este momento para que puedas leerlo dentro de unos años..."
                  : isBabyTrip
                    ? "Cómo os sentisteis, anécdotas o detalles bonitos para recordar..."
                    : isChallengeTrip
                      ? "Km recorridos, tiempo empleado, clima, equipo utilizado o aprendizaje de la etapa..."
                      : "Detalles útiles, recomendaciones, anécdotas o sensaciones del momento..."
              }
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl border border-[#D2C1AA] bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold text-[#554539] transition-colors hover:bg-[#EFE5D6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`min-h-[46px] rounded-xl border px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors active:scale-[0.99] ${submitClass}`}
            >
              {isChallengeTrip ? "Guardar en la bitácora" : "Pegar en el diario"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
