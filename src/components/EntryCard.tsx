"use client";

import { useState, type FormEvent } from "react";
import {
  CalendarHeart,
  CheckCircle2,
  Clock,
  Feather,
  Flag,
  Link2,
  Mail,
  MapPin,
  Navigation,
  Plus,
  Ruler,
  Scale,
  Sparkles,
  Stamp,
  Star,
  Sunrise,
  Ticket,
  Trash2,
  Wallet,
} from "lucide-react";
import { AtmosphereIcon, AtmosphereStamp } from "@/components/AtmosphereStamp";
import { CategoryBadge } from "@/components/CategoryBadge";
import { CategoryStamp, EventDoodle } from "@/components/ScrapbookArt";
import {
  localizeAtmosphereTagMeta,
  localizeCategoryMeta,
  useLocale,
} from "@/lib/i18n";
import {
  buildDirectionsUrl,
  sanitizeCustomDirectionsUrl,
} from "@/lib/mapLinks";
import {
  ATMOSPHERE_TAGS,
  getCategoryMeta,
  getWalletPassMeta,
  hasBabyGrowthMetrics,
  hasChallengeFeelings,
  type AtmosphereTag,
  type EntryCategory,
  type TravelEntry,
  type TripKind,
  type WalletPass,
} from "@/types/travel";

interface EntryCardProps {
  entry: TravelEntry;
  tripKind?: TripKind;
  tripDestination?: string;
  linkedPasses: WalletPass[];
  isHighlighted?: boolean;
  onDelete: (id: string) => void;
  onOpenPass: (pass: WalletPass) => void;
  onCreatePassFromEntry: (entry: TravelEntry) => void;
  onToggleFirstTime?: (entryId: string) => void;
  onToggleFutureLetter?: (entryId: string) => void;
  onToggleStageCompleted?: (entryId: string) => void;
  onUpdateDirectionsUrl?: (entryId: string, nextUrl?: string) => void;
  onToggleAtmosphereTag?: (entryId: string, tag: AtmosphereTag) => void;
}

interface ScrapbookVisualPreset {
  wrapperClasses: string;
  tapeClasses?: string;
  tapePosition?: string;
  topStripClass?: string;
  isTicket?: boolean;
  isPhoto?: boolean;
  isNote?: boolean;
  hasLuggageHole?: boolean;
  accentBorderClasses?: string;
  timePillClasses: string;
  bookingClasses: string;
  noteBoxClasses?: string;
}

function getScrapbookPreset(category: EntryCategory): ScrapbookVisualPreset {
  switch (category) {
    case "vuelo":
      return {
        wrapperClasses:
          "ticket-notches rounded-2xl border border-[#9EBED2] bg-[#EDF5F9] shadow-[0_4px_12px_rgba(32,68,94,0.11)] sm:rotate-[0.25deg] hover:rotate-0",
        topStripClass: "airmail-bar",
        isTicket: true,
        accentBorderClasses: "border-l-[6px] border-l-[#2B5B78]",
        timePillClasses: "bg-[#DCEBF3] text-[#1D425A]",
        bookingClasses: "border-[#6F9BB8] bg-[#FFFDF9] text-[#1C425B]",
      };
    case "alojamiento":
      return {
        wrapperClasses:
          "rounded-2xl border border-[#CFAAB9] bg-[#F8EFF3] shadow-[0_4px_12px_rgba(95,52,74,0.10)] sm:-rotate-[0.25deg] hover:rotate-0",
        tapeClasses: "bg-[#9E6B84]/55",
        tapePosition: "right-8 -top-2.5 rotate-2",
        hasLuggageHole: true,
        accentBorderClasses: "border-t-[5px] border-t-[#73425B]",
        timePillClasses: "bg-[#EEDCE5] text-[#562B41]",
        bookingClasses: "border-[#B98EA3] bg-[#FFFDF9] text-[#552A40]",
      };
    case "restaurante":
      return {
        wrapperClasses:
          "rounded-2xl border border-[#DEB467] bg-[#FEF6E3] shadow-[0_4px_12px_rgba(130,82,24,0.11)] sm:rotate-[0.3deg] hover:rotate-0",
        topStripClass: "bistro-bar",
        tapeClasses: "bg-[#D97852]/65",
        tapePosition: "right-7 -top-2.5 rotate-2",
        timePillClasses: "bg-[#F9E6BC] text-[#6A3D0E]",
        bookingClasses: "border-[#CF9D4B] bg-[#FFFDF8] text-[#663B10]",
        noteBoxClasses:
          "rounded-xl border border-dashed border-[#DFB974] bg-[#FFFDF7] px-3 py-2.5",
      };
    case "actividad":
      return {
        wrapperClasses:
          "rounded-2xl border border-[#9BC0A4] bg-[#EDF6EE] shadow-[0_4px_12px_rgba(44,82,58,0.10)] sm:-rotate-[0.3deg] hover:rotate-0",
        tapeClasses: "bg-[#608F6E]/60",
        tapePosition: "left-7 -top-2.5 -rotate-2",
        accentBorderClasses: "border-l-[6px] border-l-[#3C6C50]",
        timePillClasses: "bg-[#D9ECDD] text-[#224A33]",
        bookingClasses: "border-[#7AA787] bg-[#FFFDF9] text-[#214832]",
      };
    case "foto":
      return {
        wrapperClasses:
          "rounded-2xl border border-[#DFAD9B] bg-[#FCEEE8] shadow-[0_4px_12px_rgba(136,64,44,0.11)] sm:-rotate-[0.55deg] hover:rotate-0",
        tapeClasses: "bg-[#D9A74F]/70",
        tapePosition: "left-1/2 -top-3 -translate-x-1/2 -rotate-1",
        isPhoto: true,
        timePillClasses: "bg-[#F6DCD2] text-[#7A301D]",
        bookingClasses: "border-[#D49782] bg-[#FFFDF9] text-[#7A301D]",
      };
    case "nota":
      return {
        wrapperClasses:
          "paper-lined rounded-2xl border border-[#D4BC8B] shadow-[0_4px_12px_rgba(104,78,38,0.11)] sm:rotate-[0.45deg] hover:rotate-0",
        tapeClasses: "bg-[#C86E4E]/60",
        tapePosition: "left-6 -top-2.5 -rotate-3",
        isNote: true,
        timePillClasses: "bg-[#F3E4BE] text-[#5B411E]",
        bookingClasses: "border-[#C7AC74] bg-[#FFFDF8] text-[#5B411E]",
      };
  }
}

export function EntryCard({
  entry,
  tripKind = "clasico",
  tripDestination,
  linkedPasses = [],
  isHighlighted = false,
  onDelete,
  onOpenPass,
  onCreatePassFromEntry,
  onToggleFirstTime,
  onToggleFutureLetter,
  onToggleStageCompleted,
  onUpdateDirectionsUrl,
  onToggleAtmosphereTag,
}: EntryCardProps) {
  const { locale, t } = useLocale();
  const [isEditingLink, setIsEditingLink] = useState(false);
  const [isPickingAtmosphere, setIsPickingAtmosphere] = useState(false);
  const [draftLink, setDraftLink] = useState(entry.directionsUrl ?? "");
  const [linkError, setLinkError] = useState<string | null>(null);

  const meta = localizeCategoryMeta(
    getCategoryMeta(entry.category, tripKind),
    tripKind,
    locale,
  );
  const preset = getScrapbookPreset(entry.category);
  const isClassicTrip = tripKind === "clasico";
  const isBabyTrip = tripKind === "baby_trip";
  const isChallengeTrip = tripKind === "reto_personal";
  const isFutureLetter = isBabyTrip && Boolean(entry.isFutureLetter);
  const isFirstTime = isBabyTrip && Boolean(entry.isFirstTime);
  const showGrowthMetrics = isBabyTrip && hasBabyGrowthMetrics(entry.babyMetrics);
  const isStageCompleted = isChallengeTrip && Boolean(entry.stageCompleted);
  const showChallengeFeelings =
    isChallengeTrip && hasChallengeFeelings(entry.challengeFeelings);
  const directionsHref = isClassicTrip
    ? buildDirectionsUrl({
        customUrl: entry.directionsUrl,
        location: entry.location,
        destination: tripDestination,
      })
    : null;

  const handleOpenLinkEditor = () => {
    setDraftLink(entry.directionsUrl ?? "");
    setLinkError(null);
    setIsEditingLink((prev) => !prev);
  };

  const handleSaveCustomLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onUpdateDirectionsUrl) return;
    if (!draftLink.trim()) {
      onUpdateDirectionsUrl(entry.id, undefined);
      setIsEditingLink(false);
      setLinkError(null);
      return;
    }
    const clean = sanitizeCustomDirectionsUrl(draftLink);
    if (!clean) {
      setLinkError("Introduce un enlace válido (https://maps.google.com/...).");
      return;
    }
    onUpdateDirectionsUrl(entry.id, clean);
    setIsEditingLink(false);
    setLinkError(null);
  };

  const cardSurfaceClasses = isFutureLetter
    ? "rounded-2xl border-2 border-[#CFA39A] bg-[#FCF4EC] shadow-[0_6px_18px_rgba(115,66,91,0.14)] sm:-rotate-[0.25deg] hover:rotate-0"
    : `${preset.wrapperClasses} ${preset.accentBorderClasses ?? ""}`;

  return (
    <article
      id={`entry-${entry.id}`}
      className="relative scroll-mt-28 pl-6 sm:pl-9"
    >
      {/* Chincheta / punto de costura cronológico */}
      <span
        className={`absolute left-0 top-6 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-[#F3EADC] shadow-sm ${
          isFutureLetter
            ? "bg-[#73425B]"
            : isFirstTime
              ? "bg-[#B4691E]"
              : meta.dotClasses
        }`}
        aria-hidden="true"
      >
        <span className="h-1 w-1 rounded-full bg-white/85" />
      </span>

      <div
        className={`group relative transition-all duration-200 ease-out ${cardSurfaceClasses} ${
          isHighlighted
            ? "ring-2 ring-[#B85334] ring-offset-2 ring-offset-[#F3EADC]"
            : ""
        }`}
      >
        {/* Franja decorativa superior */}
        {isFutureLetter ? (
          <div
            aria-hidden="true"
            className="h-1.5 w-full rounded-t-[14px] bg-gradient-to-r from-[#73425B] via-[#C6867B] to-[#D4A459]"
          />
        ) : (
          preset.topStripClass && (
            <div
              aria-hidden="true"
              className={`h-1.5 w-full overflow-hidden rounded-t-[15px] ${preset.topStripClass}`}
            />
          )
        )}

        {/* Cinta washi decorativa */}
        {isFutureLetter ? (
          <span
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute left-1/2 -top-2.5 h-5 w-24 -translate-x-1/2 -rotate-1 rounded-[2px] bg-[#9E6B84]/55"
          />
        ) : (
          preset.tapeClasses &&
          preset.tapePosition && (
            <span
              aria-hidden="true"
              className={`washi-tape pointer-events-none absolute h-5 w-20 rounded-[2px] ${preset.tapeClasses} ${preset.tapePosition}`}
            />
          )
        )}

        {/* Ojal de etiqueta de equipaje para alojamientos */}
        {!isFutureLetter && preset.hasLuggageHole && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-14 top-4 hidden h-3.5 w-3.5 rounded-full border-2 border-[#B3869C] bg-[#F3EADC] sm:inline-block"
          />
        )}

        <div
          className={
            !isFutureLetter && preset.isNote
              ? "py-4 pl-10 pr-4 sm:py-5 sm:pl-12 sm:pr-5"
              : "p-4 sm:p-5"
          }
        >
          {/* Cabecera de ficha con categoría, etapa opcional, distintivos Baby trip, sello textual, hora y borrado */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {isFutureLetter ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B98EA3] bg-[#73425B] px-2.5 py-0.5 text-xs font-semibold text-[#FFFDF8] shadow-2xs">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("Carta para el futuro", "Letter to the future")}</span>
                </span>
              ) : (
                <CategoryBadge category={entry.category} tripKind={tripKind} />
              )}

              {isFirstTime && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D9A958] bg-[#FBE6BD] px-2.5 py-0.5 text-xs font-bold text-[#6E3F10]">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>{entry.firstTimeLabel || t("Primera vez", "First time")}</span>
                </span>
              )}

              {isStageCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#7FA88C] bg-[#D9ECDD] px-2.5 py-0.5 text-xs font-bold text-[#224A33]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  <span>{t("Completada", "Completed")}</span>
                </span>
              )}

              {entry.stageLabel && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border bg-[#FFFDF8] px-2.5 py-0.5 text-xs font-semibold ${
                    tripKind === "reto_personal"
                      ? "border-[#9BC0A4] text-[#224A33]"
                      : "border-[#D4B4C3] text-[#5E3249]"
                  }`}
                >
                  <Sparkles
                    className={`h-3 w-3 ${
                      tripKind === "reto_personal"
                        ? "text-[#2F5E43]"
                        : "text-[#73425B]"
                    }`}
                    aria-hidden="true"
                  />
                  {entry.stageLabel}
                </span>
              )}

              {isFutureLetter && entry.letterOpenWhen && (
                <span className="font-journal inline-flex items-center gap-1 rounded-full border border-dashed border-[#CFA39A] bg-[#FFFDF9] px-2.5 py-0.5 text-xs text-[#6B3B4E]">
                  <Feather className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Abrir: {entry.letterOpenWhen}</span>
                </span>
              )}

              {!isFutureLetter && (
                <span className="font-stamp hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6D5B4E] sm:inline">
                  {meta.stampLabel}
                </span>
              )}

              {entry.time && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    isFutureLetter
                      ? "bg-[#F3E2DF] text-[#5D3248]"
                      : preset.timePillClasses
                  }`}
                >
                  <Clock className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  {entry.time}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDelete(entry.id)}
              aria-label={`Eliminar ${entry.title}`}
              title="Eliminar elemento"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#8A7769] transition-colors hover:bg-white/80 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85334]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Bloque principal con título, datos prácticos y viñeta ilustrada + sello */}
          <div className="mt-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="font-editorial text-lg font-bold leading-snug text-[#241B15] sm:text-xl">
                {entry.title}
              </h3>

              {(entry.location || entry.bookingCode) && (
                <div
                  className={`mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#43362C] sm:text-sm ${
                    preset.isTicket
                      ? "border-t border-dashed border-[#A5C3D6] pt-2.5"
                      : ""
                  }`}
                >
                  {entry.location && (
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B85334]" aria-hidden="true" />
                      <span>{entry.location}</span>
                    </span>
                  )}
                  {entry.bookingCode && (
                    <span
                      className={`font-stamp inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-0.5 text-xs font-bold tracking-wider ${preset.bookingClasses}`}
                    >
                      {preset.isTicket ? (
                        <Stamp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Ticket className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                      )}
                      {entry.bookingCode}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Dibujo temático local y sello postal decorativo (no intercepta toques) */}
            <div className="pointer-events-none flex shrink-0 items-center gap-2 pt-0.5">
              <CategoryStamp
                category={entry.category}
                tripKind={tripKind}
                date={entry.date}
                className="hidden -rotate-6 sm:inline-flex"
              />
              <EventDoodle
                category={entry.category}
                tripKind={tripKind}
                title={entry.title}
                location={entry.location}
                notes={entry.notes}
                className="h-12 w-12 drop-shadow-[0_1px_1px_rgba(43,33,27,0.08)] sm:h-14 sm:w-14"
              />
            </div>
          </div>

          {/* Sellos artesanales de ambiente o emoción */}
          {((entry.atmosphereTags && entry.atmosphereTags.length > 0) ||
            onToggleAtmosphereTag) && (
            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {entry.atmosphereTags?.map((tag) => (
                  <AtmosphereStamp key={tag} tag={tag} compact />
                ))}
                {onToggleAtmosphereTag && (
                  <button
                    type="button"
                    onClick={() => setIsPickingAtmosphere((prev) => !prev)}
                    aria-expanded={isPickingAtmosphere}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-dashed border-[#D3BEA0] bg-[#FFFDF8]/85 px-2 text-[11px] font-semibold text-[#755B44] transition-colors hover:border-[#B4691E] hover:text-[#6E3F10]"
                  >
                    <Stamp className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {isPickingAtmosphere
                        ? t("Listo", "Done")
                        : entry.atmosphereTags && entry.atmosphereTags.length > 0
                          ? t("Sellos", "Stamps")
                          : t("+ Ambiente", "+ Vibe")}
                    </span>
                  </button>
                )}
              </div>

              {isPickingAtmosphere && onToggleAtmosphereTag && (
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-dashed border-[#DFCCA8] bg-[#FFFDF8]/95 p-2.5">
                  {ATMOSPHERE_TAGS.map((rawTagMeta) => {
                    const tagMeta = localizeAtmosphereTagMeta(rawTagMeta, locale);
                    const active = Boolean(
                      entry.atmosphereTags?.includes(tagMeta.id),
                    );
                    return (
                      <button
                        key={tagMeta.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          onToggleAtmosphereTag(entry.id, tagMeta.id)
                        }
                        className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-dashed px-2.5 text-xs font-semibold transition ${
                          active
                            ? tagMeta.activeClasses
                            : "border-[#D8C5A3] bg-[#FAF4E8] text-[#5B4430] hover:bg-[#F2E6D0]"
                        }`}
                      >
                        <AtmosphereIcon tag={tagMeta.id} className="h-3.5 w-3.5" />
                        <span>{tagMeta.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Fotografía revelada con marco Polaroid y esquineras vintage */}
          {entry.photoUrl && (
            <figure className="mt-4">
              <div className="relative rounded-sm border border-[#DFCBB8] bg-[#FFFDF9] p-2.5 pb-4 shadow-[0_6px_16px_rgba(61,44,30,0.15)] sm:p-3 sm:pb-5">
                <span className="photo-corner photo-corner-tl" aria-hidden="true" />
                <span className="photo-corner photo-corner-tr" aria-hidden="true" />
                <span className="photo-corner photo-corner-bl" aria-hidden="true" />
                <span className="photo-corner photo-corner-br" aria-hidden="true" />

                <div className="overflow-hidden border border-[#E7DCCB] bg-[#EFE6D7]">
                  <img
                    src={entry.photoUrl}
                    alt={entry.title}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                <figcaption className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <span className="font-journal text-xs text-[#4C3B2F] sm:text-sm">
                    {entry.location ?? entry.title}
                  </span>
                  <span className="font-stamp shrink-0 text-[10px] uppercase tracking-widest text-[#7E6B5C]">
                    {entry.date}
                  </span>
                </figcaption>
              </div>
            </figure>
          )}

          {/* Medidas / crecimiento orientativos (discretos y opcionales, solo Baby trip) */}
          {showGrowthMetrics && entry.babyMetrics && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-[#DEC9D2] bg-[#FFFDF9]/90 px-3 py-2 text-xs text-[#543747]">
              {entry.babyMetrics.ageOrWeek && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5E8EE] px-2.5 py-0.5 font-semibold text-[#5E3249]">
                  <CalendarHeart className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {entry.babyMetrics.ageOrWeek}
                </span>
              )}
              {entry.babyMetrics.weight && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE4] px-2.5 py-0.5 font-semibold text-[#5A4532]">
                  <Scale className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {entry.babyMetrics.weight}
                </span>
              )}
              {entry.babyMetrics.height && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4EC] px-2.5 py-0.5 font-semibold text-[#2A533A]">
                  <Ruler className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {entry.babyMetrics.height}
                </span>
              )}
              {entry.babyMetrics.evolutionNote && (
                <span className="text-[11px] italic text-[#6D5562]">
                  · {entry.babyMetrics.evolutionNote}
                </span>
              )}
            </div>
          )}

          {/* Sensaciones antes y después de la etapa (discretas y opcionales, solo Reto personal) */}
          {showChallengeFeelings && entry.challengeFeelings && (
            <div className="mt-3 space-y-1.5 rounded-xl border border-dashed border-[#B6CEBC] bg-[#F4FAF5]/90 px-3 py-2.5 text-xs text-[#2D4737]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                {(entry.challengeFeelings.beforeMood ||
                  entry.challengeFeelings.beforeEnergy) && (
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEEE1] px-2 py-0.5 font-bold text-[#224A33]">
                      <Sunrise className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Antes
                    </span>
                    <span className="font-medium text-[#2F4638]">
                      {[
                        entry.challengeFeelings.beforeMood,
                        entry.challengeFeelings.beforeEnergy
                          ? `Energía: ${entry.challengeFeelings.beforeEnergy}`
                          : undefined,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                )}

                {(entry.challengeFeelings.afterMood ||
                  entry.challengeFeelings.afterFatigue) && (
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F9E6BC] px-2 py-0.5 font-bold text-[#6E3F10]">
                      <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
                      Después
                    </span>
                    <span className="font-medium text-[#543E26]">
                      {[
                        entry.challengeFeelings.afterMood,
                        entry.challengeFeelings.afterFatigue,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                )}
              </div>

              {entry.challengeFeelings.takeaway && (
                <p className="font-journal border-t border-dashed border-[#CBE0D0] pt-1.5 text-xs italic text-[#3F5949]">
                  «{entry.challengeFeelings.takeaway}»
                </p>
              )}
            </div>
          )}

          {/* Notas con estilo de diario / ficha / carta para el futuro */}
          {entry.notes &&
            (isFutureLetter ? (
              <div className="mt-3.5 rounded-xl border border-dashed border-[#D8B4AC] bg-[#FFFDF9]/95 px-4 py-3.5 shadow-2xs">
                <p className="font-journal whitespace-pre-line text-sm leading-relaxed text-[#3E2C28] sm:text-[15px]">
                  {entry.notes}
                </p>
              </div>
            ) : (
              <p
                className={`mt-3 whitespace-pre-line leading-relaxed text-[#3D3128] ${
                  preset.isNote || preset.isPhoto
                    ? "font-journal text-sm sm:text-[15px]"
                    : "text-sm"
                } ${preset.noteBoxClasses ?? ""}`}
              >
                {entry.notes}
              </p>
            ))}

          {/* Vínculo bidireccional con la Wallet de pases + accesos rápidos Baby trip */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-dashed border-[#D2C1AA]/80 pt-3">
            {linkedPasses.map((pass) => {
              const passMeta = getWalletPassMeta(pass.type, tripKind);
              return (
                <button
                  key={pass.id}
                  type="button"
                  onClick={() => onOpenPass(pass)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold shadow-2xs transition-opacity hover:opacity-90 ${passMeta.activeChipClasses}`}
                >
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {linkedPasses.length > 1
                      ? `${t("Ver pase", "View pass")}: ${pass.title}`
                      : isBabyTrip
                        ? t("Ver cita en Wallet", "View checkup in Wallet")
                        : t("Ver pase en Wallet", "View pass in Wallet")}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => onCreatePassFromEntry(entry)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-dashed border-[#BFA98E] bg-[#FFFDF8]/90 px-3 text-xs font-semibold text-[#534236] transition-colors hover:border-[#2B5B78] hover:text-[#2B5B78]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {linkedPasses.length > 0
                  ? isBabyTrip
                    ? t("Añadir otra cita", "Add another checkup")
                    : t("Añadir otro pase", "Add another pass")
                  : isBabyTrip
                    ? t("Guardar cita en Wallet", "Save checkup to Wallet")
                    : t("Guardar pase en Wallet", "Save pass to Wallet")}
              </span>
            </button>

            {isBabyTrip && onToggleFirstTime && (
              <button
                type="button"
                onClick={() => onToggleFirstTime(entry.id)}
                aria-pressed={isFirstTime}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  isFirstTime
                    ? "border-[#D9A958] bg-[#FBE6BD] text-[#6E3F10] hover:bg-[#F6DAA2]"
                    : "border-[#DFC7D2] bg-[#FFFDF8]/90 text-[#664B58] hover:border-[#D9A958] hover:text-[#6E3F10]"
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${isFirstTime ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                <span>
                  {isFirstTime
                    ? t("1.ª vez ✓", "1st time ✓")
                    : t("Marcar 1.ª vez", "Mark 1st time")}
                </span>
              </button>
            )}

            {isBabyTrip && onToggleFutureLetter && (
              <button
                type="button"
                onClick={() => onToggleFutureLetter(entry.id)}
                aria-pressed={isFutureLetter}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  isFutureLetter
                    ? "border-[#73425B] bg-[#73425B] text-[#FFFDF8] hover:bg-[#5E344A]"
                    : "border-[#DFC7D2] bg-[#FFFDF8]/90 text-[#664B58] hover:border-[#73425B] hover:text-[#5E3249]"
                }`}
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isFutureLetter
                    ? t("Carta futuro ✓", "Future letter ✓")
                    : t("Carta futuro", "Future letter")}
                </span>
              </button>
            )}

            {isChallengeTrip && onToggleStageCompleted && (
              <button
                type="button"
                onClick={() => onToggleStageCompleted(entry.id)}
                aria-pressed={isStageCompleted}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  isStageCompleted
                    ? "border-[#254B35] bg-[#2F5E43] text-[#FFFDF8] hover:bg-[#234833]"
                    : "border-[#A5C6AE] bg-[#FFFDF8]/90 text-[#224A33] hover:bg-[#EDF6EE]"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isStageCompleted
                    ? t("Completada ✓", "Completed ✓")
                    : t("Marcar completada", "Mark completed")}
                </span>
              </button>
            )}

            {directionsHref && (
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("Cómo llegar a", "Directions to")} ${entry.location ?? entry.title}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#8FB79A] bg-[#EDF6EE] px-3 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#D9ECDD]"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t("Cómo llegar", "Directions")}</span>
              </a>
            )}

            {isClassicTrip &&
              onUpdateDirectionsUrl &&
              (entry.location || entry.directionsUrl) && (
                <button
                  type="button"
                  onClick={handleOpenLinkEditor}
                  aria-expanded={isEditingLink}
                  title={t(
                    "Personalizar enlace de «Cómo llegar»",
                    "Customize directions link",
                  )}
                  className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                    entry.directionsUrl
                      ? "border-[#9BC0A4] bg-[#FFFDF8] text-[#224A33] hover:bg-[#EDF6EE]"
                      : "border-[#D4C3AC] bg-[#FFFDF8]/90 text-[#665447] hover:bg-[#EFE5D5]"
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {entry.directionsUrl
                      ? t("Enlace propio", "Custom link")
                      : t("Editar ruta", "Edit link")}
                  </span>
                </button>
              )}
          </div>

          {/* Editor inline opcional para personalizar el enlace «Cómo llegar» (solo viaje clásico) */}
          {isClassicTrip && isEditingLink && onUpdateDirectionsUrl && (
            <form
              onSubmit={handleSaveCustomLink}
              className="mt-3 space-y-2 rounded-xl border border-dashed border-[#9BC0A4] bg-[#F4FAF5] p-3"
            >
              <label
                htmlFor={`entry-dir-${entry.id}`}
                className="block text-[11px] font-semibold uppercase tracking-wide text-[#224A33]"
              >
                Enlace personalizado «Cómo llegar» (vacío = automático por lugar)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id={`entry-dir-${entry.id}`}
                  type="url"
                  value={draftLink}
                  onChange={(event) => setDraftLink(event.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="min-h-[40px] flex-1 rounded-xl border border-[#A5C6AE] bg-white px-3 text-xs text-[#2B211B] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-xl bg-[#3C6C50] px-3.5 text-xs font-semibold text-white hover:bg-[#2F5840]"
                  >
                    Guardar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingLink(false);
                      setLinkError(null);
                    }}
                    className="min-h-[40px] rounded-xl border border-[#C6D8CB] bg-white px-3 text-xs font-semibold text-[#475E4F] hover:bg-[#EDF6EE]"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
              {linkError && (
                <p role="alert" className="text-[11px] font-medium text-rose-700">
                  {linkError}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </article>
  );
}
