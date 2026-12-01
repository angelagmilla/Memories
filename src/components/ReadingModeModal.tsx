"use client";

import { useEffect, useId, useMemo, useState } from "react";
import {
  BookHeart,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Feather,
  Mail,
  MapPin,
  Music,
  ScrollText,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { AtmosphereStamp } from "@/components/AtmosphereStamp";
import { CategoryStamp } from "@/components/ScrapbookArt";
import { formatDateRange, groupEntriesByDay } from "@/lib/dateUtils";
import {
  localizeCategoryMeta,
  localizeTripKindMeta,
  useLocale,
} from "@/lib/i18n";
import {
  getCategoryMeta,
  getTripKindMeta,
  hasDayCapsule,
  hasTripEpilogue,
  type DayGroup,
  type Trip,
} from "@/types/travel";

interface ReadingModeModalProps {
  isOpen: boolean;
  trip: Trip;
  onClose: () => void;
}

type ReadingPage =
  | { type: "cover"; label: string }
  | { type: "day"; label: string; group: DayGroup }
  | { type: "epilogue"; label: string };

export function ReadingModeModal({
  isOpen,
  trip,
  onClose,
}: ReadingModeModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [layoutMode, setLayoutMode] = useState<"paginas" | "continuo">(
    "paginas",
  );
  const [pageIndex, setPageIndex] = useState(0);
  const [fontLevel, setFontLevel] = useState<0 | 1 | 2>(1);

  const dayGroups = useMemo(
    () => groupEntriesByDay(trip.entries, trip.startDate, locale),
    [trip.entries, trip.startDate, locale],
  );

  const coverPhoto = useMemo(
    () =>
      trip.printConfig?.coverPhotoUrl ||
      trip.entries.find((entry) => Boolean(entry.photoUrl))?.photoUrl,
    [trip.printConfig?.coverPhotoUrl, trip.entries],
  );

  const hasEpilogue = hasTripEpilogue(trip.epilogue);
  const kindMeta = localizeTripKindMeta(getTripKindMeta(trip.kind), locale);
  const usesStageLabels =
    trip.kind === "baby_trip" ||
    trip.kind === "reto_personal" ||
    trip.kind === "quedada";

  const pages = useMemo<ReadingPage[]>(() => {
    const list: ReadingPage[] = [
      { type: "cover", label: t("Portada", "Cover") },
    ];
    for (const group of dayGroups) {
      const firstStage = usesStageLabels
        ? group.entries.find((e) => e.stageLabel)?.stageLabel
        : undefined;
      list.push({
        type: "day",
        label: firstStage
          ? firstStage
          : group.dayNumber > 0
            ? `${t("Día", "Day")} ${group.dayNumber}`
            : group.shortLabel,
        group,
      });
    }
    if (hasEpilogue) {
      list.push({ type: "epilogue", label: t("Epílogo", "Epilogue") });
    }
    return list;
  }, [dayGroups, hasEpilogue, usesStageLabels, t]);

  useEffect(() => {
    if (!isOpen) return;
    setPageIndex(0);
  }, [isOpen, trip.id]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (layoutMode === "paginas" && event.key === "ArrowRight") {
        setPageIndex((prev) => Math.min(pages.length - 1, prev + 1));
      } else if (layoutMode === "paginas" && event.key === "ArrowLeft") {
        setPageIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, layoutMode, pages.length, onClose]);

  if (!isOpen) return null;

  const safeIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));
  const activePage = pages[safeIndex] ?? pages[0];

  const proseSizeClass =
    fontLevel === 0
      ? "text-sm leading-relaxed"
      : fontLevel === 1
        ? "text-[15px] leading-relaxed sm:text-base"
        : "text-base leading-loose sm:text-lg";

  const renderCover = () => (
    <section className="mx-auto max-w-2xl rounded-3xl border border-[#DBC6A4] bg-[#FFFDF8] p-6 text-center shadow-sm sm:p-10">
      <div className="mb-4 flex justify-center">
        <img
          src="/images/memories-logo.jpg"
          alt="Memories Journal"
          className="aspect-square h-20 w-20 rounded-full border border-[#D6C3A8] bg-[#F5ECE0] object-contain p-1 shadow-xs sm:h-24 sm:w-24"
        />
      </div>
      <p className="font-stamp text-[11px] font-bold uppercase tracking-[0.22em] text-[#8E5D34]">
        {kindMeta.coverBadge}
      </p>
      <h1 className="font-editorial mt-3 text-3xl font-bold tracking-tight text-[#2B1F16] sm:text-4xl">
        {trip.title}
      </h1>
      {trip.subtitle && (
        <p className="font-journal mx-auto mt-3 max-w-xl text-base italic leading-relaxed text-[#5E4B3B] sm:text-lg">
          {trip.subtitle}
        </p>
      )}

      {coverPhoto && (
        <figure className="mx-auto mt-6 max-w-lg">
          <div className="relative rounded-sm border border-[#DFCBB8] bg-white p-3 pb-5 shadow-md">
            <span className="photo-corner photo-corner-tl" aria-hidden="true" />
            <span className="photo-corner photo-corner-tr" aria-hidden="true" />
            <span className="photo-corner photo-corner-bl" aria-hidden="true" />
            <span className="photo-corner photo-corner-br" aria-hidden="true" />
            <div className="overflow-hidden border border-[#E7DCCB] bg-[#EFE6D7]">
              <img
                src={coverPhoto}
                alt={trip.title}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </figure>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-dashed border-[#DFCCA8] pt-5 text-xs font-medium text-[#6B5542] sm:text-sm">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[#B85334]" aria-hidden="true" />
          {trip.destination}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="h-4 w-4 text-[#B4691E]" aria-hidden="true" />
          {formatDateRange(trip.startDate, trip.endDate, locale)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4 text-[#3C6C50]" aria-hidden="true" />
          {trip.travelers}
        </span>
      </div>
    </section>
  );

  const renderDaySpread = (group: DayGroup) => {
    const capsule = trip.dayCapsules?.[group.date];
    const showCapsule = hasDayCapsule(capsule);
    const firstStage = usesStageLabels
      ? group.entries.find((e) => e.stageLabel)?.stageLabel
      : undefined;

    return (
      <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-[#DBC6A4] bg-[#FFFDF8] p-5 shadow-sm sm:p-9">
        <header className="border-b border-dashed border-[#DFCCA8] pb-4">
          <p className="font-stamp text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B5B24]">
            {firstStage
              ? `${firstStage} · ${group.shortLabel}`
              : group.dayNumber > 0
                ? `${t("Jornada", "Day")} ${group.dayNumber}`
                : t("Página del cuaderno", "Notebook page")}
          </p>
          <h2 className="font-editorial mt-1 text-2xl font-bold text-[#2B1F16] sm:text-3xl">
            {group.heading}
          </h2>
        </header>

        {showCapsule && capsule && (
          <div className="rounded-2xl border border-dashed border-[#D8B98B] bg-[#FCF6EA] px-4 py-3.5">
            <span className="font-stamp inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E5322]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{t("Cápsula del día", "Day capsule")}</span>
            </span>
            {capsule.highlight && (
              <p className="font-editorial mt-1 text-base font-bold text-[#2E2017]">
                {capsule.highlight}
              </p>
            )}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#614B38]">
              {capsule.quoteOrSong && (
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Music className="h-3.5 w-3.5 text-[#B4691E]" aria-hidden="true" />
                  <span>{capsule.quoteOrSong}</span>
                </span>
              )}
              {capsule.moodNote && (
                <span className="font-journal inline-flex items-center gap-1 italic">
                  <Feather className="h-3 w-3" aria-hidden="true" />
                  <span>{capsule.moodNote}</span>
                </span>
              )}
            </div>
          </div>
        )}

        <div className="space-y-8">
          {group.entries.map((entry) => {
            const catMeta = localizeCategoryMeta(
              getCategoryMeta(entry.category, trip.kind),
              trip.kind,
              locale,
            );
            const isLetter =
              trip.kind === "baby_trip" && Boolean(entry.isFutureLetter);
            const isFirstTime =
              trip.kind === "baby_trip" && Boolean(entry.isFirstTime);

            return (
              <article
                key={entry.id}
                className={`rounded-2xl border p-4 sm:p-6 ${
                  isLetter
                    ? "border-[#CFA39A] bg-[#FCF4EC]"
                    : "border-[#EAE0CE] bg-[#FCF9F2]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#735D49]">
                      <span className="font-stamp font-bold uppercase tracking-[0.14em]">
                        {isLetter ? "Carta para el futuro" : catMeta.label}
                      </span>
                      {entry.time && <span>· {entry.time}</span>}
                      {isFirstTime && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBE6BD] px-2 py-0.5 text-[11px] font-bold text-[#6E3F10]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          {entry.firstTimeLabel || "Primera vez"}
                        </span>
                      )}
                      {isLetter && entry.letterOpenWhen && (
                        <span className="inline-flex items-center gap-1 text-[#6B3B4E] italic">
                          <Mail className="h-3 w-3" aria-hidden="true" />
                          Abrir: {entry.letterOpenWhen}
                        </span>
                      )}
                    </div>

                    <h3 className="font-editorial mt-1.5 text-xl font-bold text-[#241B15] sm:text-2xl">
                      {entry.title}
                    </h3>

                    {entry.location && (
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5542]">
                        <MapPin className="h-3.5 w-3.5 text-[#B85334]" aria-hidden="true" />
                        <span>{entry.location}</span>
                      </p>
                    )}
                  </div>

                  <CategoryStamp
                    category={entry.category}
                    tripKind={trip.kind}
                    date={entry.date}
                    className="hidden -rotate-6 sm:inline-flex"
                  />
                </div>

                {entry.atmosphereTags && entry.atmosphereTags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {entry.atmosphereTags.map((tag) => (
                      <AtmosphereStamp key={tag} tag={tag} compact />
                    ))}
                  </div>
                )}

                {entry.photoUrl && (
                  <figure className="mt-4">
                    <div className="relative rounded-sm border border-[#DFCBB8] bg-white p-2.5 pb-4 shadow-sm">
                      <span className="photo-corner photo-corner-tl" aria-hidden="true" />
                      <span className="photo-corner photo-corner-tr" aria-hidden="true" />
                      <span className="photo-corner photo-corner-bl" aria-hidden="true" />
                      <span className="photo-corner photo-corner-br" aria-hidden="true" />
                      <div className="overflow-hidden border border-[#E7DCCB] bg-[#EFE6D7]">
                        <img
                          src={entry.photoUrl}
                          alt={entry.title}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    </div>
                  </figure>
                )}

                {entry.notes && (
                  <p
                    className={`font-journal mt-4 whitespace-pre-line text-[#3A2D23] ${proseSizeClass}`}
                  >
                    {entry.notes}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  };

  const renderEpilogue = () =>
    trip.epilogue ? (
      <section className="mx-auto max-w-2xl rounded-3xl border-2 border-dashed border-[#D4BE9E] bg-[#FAF3E6] p-6 text-center shadow-sm sm:p-10">
        <BookHeart className="mx-auto h-8 w-8 text-[#9B5B24]" aria-hidden="true" />
        <p className="font-stamp mt-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#7D5A38]">
          Última página · Epílogo
        </p>
        <h2 className="font-editorial mt-1 text-2xl font-bold text-[#2B1F16] sm:text-3xl">
          Cierre del cuaderno
        </h2>

        {trip.epilogue.summary && (
          <p
            className={`font-journal mt-5 whitespace-pre-line text-[#3A2D23] ${proseSizeClass}`}
          >
            {trip.epilogue.summary}
          </p>
        )}

        {trip.epilogue.closingSongOrPhrase && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-xl border border-dashed border-[#D6C3A8] bg-[#FFFDF8] px-4 py-2 text-xs font-semibold text-[#5A412C] sm:text-sm">
            <Music className="h-4 w-4 text-[#B4691E]" aria-hidden="true" />
            <span>{trip.epilogue.closingSongOrPhrase}</span>
          </p>
        )}

        {trip.epilogue.farewell && (
          <p className="font-editorial mt-5 text-base italic text-[#5B4739]">
            — {trip.epilogue.farewell}
          </p>
        )}
      </section>
    ) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex flex-col bg-[#EFE6D7] text-[#2B211B]"
    >
      {/* Barra superior serena y minimalista */}
      <header className="safe-top flex items-center justify-between gap-2 border-b border-dashed border-[#CEBA9E] bg-[#F7EFE1]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="min-w-0">
          <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E5D34]">
            {t("Modo lectura · Álbum abierto", "Reading mode · Open album")}
          </p>
          <h2
            id={titleId}
            className="font-editorial truncate text-base font-bold text-[#2B1F16] sm:text-lg"
          >
            {trip.title}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="inline-flex rounded-xl border border-[#D4C2AA] bg-[#FFFDF8] p-0.5">
            <button
              type="button"
              onClick={() => setLayoutMode("paginas")}
              aria-pressed={layoutMode === "paginas"}
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition ${
                layoutMode === "paginas"
                  ? "bg-[#2B211B] text-[#FFFDF8]"
                  : "text-[#5B483A] hover:bg-[#FAF2E2]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t("Páginas", "Pages")}</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("continuo")}
              aria-pressed={layoutMode === "continuo"}
              className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition ${
                layoutMode === "continuo"
                  ? "bg-[#2B211B] text-[#FFFDF8]"
                  : "text-[#5B483A] hover:bg-[#FAF2E2]"
              }`}
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t("Continuo", "Scroll")}</span>
            </button>
          </div>

          <div
            className="hidden items-center rounded-xl border border-[#D4C2AA] bg-[#FFFDF8] p-0.5 sm:inline-flex"
            aria-label="Tamaño de lectura"
          >
            <button
              type="button"
              onClick={() =>
                setFontLevel((prev) =>
                  prev > 0 ? ((prev - 1) as 0 | 1 | 2) : 0,
                )
              }
              disabled={fontLevel === 0}
              aria-label="Reducir tamaño de lectura"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#5B483A] hover:bg-[#FAF2E2] disabled:opacity-35"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() =>
                setFontLevel((prev) =>
                  prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2,
                )
              }
              disabled={fontLevel === 2}
              aria-label="Aumentar tamaño de lectura"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-[#5B483A] hover:bg-[#FAF2E2] disabled:opacity-35"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Salir del modo lectura"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4C2AA] bg-[#FFFDF8] text-[#4A3A2E] hover:bg-[#EFE5D5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Lienzo de lectura inmersiva */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-6 sm:py-8">
        {layoutMode === "paginas" ? (
          <>
            {activePage.type === "cover" && renderCover()}
            {activePage.type === "day" && renderDaySpread(activePage.group)}
            {activePage.type === "epilogue" && renderEpilogue()}
          </>
        ) : (
          <div className="space-y-8">
            {renderCover()}
            {dayGroups.map((group) => (
              <div key={group.date}>{renderDaySpread(group)}</div>
            ))}
            {hasEpilogue && renderEpilogue()}
          </div>
        )}
      </div>

      {/* Navegación inferior de páginas (solo en modo páginas) */}
      {layoutMode === "paginas" && (
        <footer className="safe-bottom flex items-center justify-between gap-2 border-t border-dashed border-[#CEBA9E] bg-[#F7EFE1]/95 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={safeIndex <= 0}
            onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4C2AA] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4A3A2E] hover:bg-[#EFE5D5] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t("Anterior", "Previous")}</span>
          </button>

          <div className="flex max-w-[55%] items-center gap-1.5 overflow-x-auto px-1">
            {pages.map((p, idx) => (
              <button
                key={`${p.type}-${idx}`}
                type="button"
                onClick={() => setPageIndex(idx)}
                aria-current={idx === safeIndex ? "page" : undefined}
                className={`min-h-[36px] shrink-0 rounded-full px-3 text-xs font-semibold transition ${
                  idx === safeIndex
                    ? "bg-[#2B211B] text-[#FFFDF8] shadow-xs"
                    : "border border-[#D8C5A3] bg-[#FFFDF8] text-[#5E4B3B] hover:bg-[#EFE5D5]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safeIndex >= pages.length - 1}
            onClick={() =>
              setPageIndex((prev) => Math.min(pages.length - 1, prev + 1))
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2B211B] bg-[#2B211B] px-3.5 text-xs font-semibold text-[#FFFDF8] hover:bg-[#3F3128] disabled:opacity-40"
          >
            <span>{t("Siguiente", "Next")}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </footer>
      )}
    </div>
  );
}
