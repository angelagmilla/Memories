"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Baby,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Feather,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Printer,
  Ruler,
  Scale,
  Search,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Star,
  Thermometer,
  Trash2,
} from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import { useLocale } from "@/lib/i18n";
import {
  hasBabyGrowthMetrics,
  type BabyIllnessRecord,
  type BabyIllnessStatus,
  type BabyVaccineRecord,
  type BabyVaccineStatus,
  type TravelEntry,
  type Trip,
} from "@/types/travel";

interface BabyMilestonesViewProps {
  trip: Trip;
  onAddFirstTime: () => void;
  onAddFutureLetter: () => void;
  onAddVaccine: () => void;
  onEditVaccine: (vaccine: BabyVaccineRecord) => void;
  onToggleVaccineStatus: (vaccineId: string) => void;
  onDeleteVaccine: (vaccineId: string) => void;
  onAddIllness: () => void;
  onEditIllness: (illness: BabyIllnessRecord) => void;
  onToggleIllnessStatus: (illnessId: string) => void;
  onDeleteIllness: (illnessId: string) => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
  onOpenPrintable: () => void;
}

type BabySectionFilter =
  | "todo"
  | "primeras_veces"
  | "crecimiento"
  | "vacunas"
  | "enfermedades"
  | "cartas";
type VaccineStatusFilter = "todas" | BabyVaccineStatus;
type IllnessStatusFilter = "todos" | BabyIllnessStatus;

function sortChronologically(entries: TravelEntry[]): TravelEntry[] {
  return [...entries].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    const timeA = a.time ?? "23:59";
    const timeB = b.time ?? "23:59";
    const timeCompare = timeA.localeCompare(timeB);
    if (timeCompare !== 0) return timeCompare;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function BabyMilestonesView({
  trip,
  onAddFirstTime,
  onAddFutureLetter,
  onAddVaccine,
  onEditVaccine,
  onToggleVaccineStatus,
  onDeleteVaccine,
  onAddIllness,
  onEditIllness,
  onToggleIllnessStatus,
  onDeleteIllness,
  onJumpToTimeline,
  onOpenPrintable,
}: BabyMilestonesViewProps) {
  const { locale, t } = useLocale();
  const [sectionFilter, setSectionFilter] = useState<BabySectionFilter>("todo");
  const [vaccineFilter, setVaccineFilter] = useState<VaccineStatusFilter>("todas");
  const [illnessFilter, setIllnessFilter] = useState<IllnessStatusFilter>("todos");
  const [illnessQuery, setIllnessQuery] = useState("");

  const sortedEntries = useMemo(
    () => sortChronologically(trip.entries),
    [trip.entries],
  );

  const firstTimeEntries = useMemo(
    () => sortedEntries.filter((entry) => Boolean(entry.isFirstTime)),
    [sortedEntries],
  );

  const metricEntries = useMemo(
    () => sortedEntries.filter((entry) => hasBabyGrowthMetrics(entry.babyMetrics)),
    [sortedEntries],
  );

  const futureLetters = useMemo(
    () => sortedEntries.filter((entry) => Boolean(entry.isFutureLetter)),
    [sortedEntries],
  );

  const vaccines = useMemo(
    () =>
      [...(trip.babyVaccines ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
    [trip.babyVaccines],
  );

  const filteredVaccines = useMemo(() => {
    if (vaccineFilter === "todas") return vaccines;
    return vaccines.filter((item) => item.status === vaccineFilter);
  }, [vaccines, vaccineFilter]);

  const pendingVaccinesCount = useMemo(
    () => vaccines.filter((item) => item.status === "pendiente").length,
    [vaccines],
  );

  const illnesses = useMemo(
    () =>
      [...(trip.babyIllnesses ?? [])].sort((a, b) =>
        b.startDate.localeCompare(a.startDate),
      ),
    [trip.babyIllnesses],
  );

  const filteredIllnesses = useMemo(() => {
    const cleanQuery = illnessQuery.trim().toLowerCase();
    return illnesses.filter((item) => {
      if (illnessFilter !== "todos" && item.status !== illnessFilter) {
        return false;
      }
      if (!cleanQuery) return true;
      const haystack = [
        item.title,
        item.symptoms ?? "",
        item.careNotes ?? "",
        item.temperature ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(cleanQuery);
    });
  }, [illnesses, illnessFilter, illnessQuery]);

  const activeIllnessesCount = useMemo(
    () => illnesses.filter((item) => item.status === "en_curso").length,
    [illnesses],
  );

  const showFirstTimes =
    sectionFilter === "todo" || sectionFilter === "primeras_veces";
  const showGrowth =
    sectionFilter === "todo" || sectionFilter === "crecimiento";
  const showVaccines = sectionFilter === "todo" || sectionFilter === "vacunas";
  const showIllnesses =
    sectionFilter === "todo" || sectionFilter === "enfermedades";
  const showLetters = sectionFilter === "todo" || sectionFilter === "cartas";

  return (
    <section
      aria-label="Línea de hitos, crecimiento y cartas para el futuro"
      className="space-y-6"
    >
      {/* Cabecera estilo álbum infantil vintage */}
      <div className="paper-kraft relative rounded-2xl border border-[#D4B4C3] bg-[#FAF2F6] p-4 shadow-sm sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#73425B]/50"
        />

        <div className="flex flex-col gap-4 border-b border-dashed border-[#D8C2CE] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#73425B] text-[#FFFDF8] shadow-xs">
              <Baby className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {t(
                  "Hitos, salud y cartas para el futuro",
                  "Milestones, health & letters to the future",
                )}
              </h2>
              <p className="text-xs text-[#614854] sm:text-sm">
                {t(
                  "Consulta primeras veces, medidas orientativas, registro de vacunación, seguimiento de enfermedades y cartas guardadas en tu dispositivo.",
                  "Review first times, growth measurements, vaccines, illness notes, and future letters saved privately on your device.",
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAddFirstTime}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#945415] bg-[#B4691E] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#9C5917]"
            >
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{t("1.ª vez", "First time")}</span>
            </button>

            <button
              type="button"
              onClick={onAddVaccine}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#204B66] bg-[#2B5B78] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#204861]"
            >
              <ShieldPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Vacuna", "Vaccine")}</span>
            </button>

            <button
              type="button"
              onClick={onAddIllness}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#8B3C2B] bg-[#A14B38] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#893D2D]"
            >
              <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Episodio", "Episode")}</span>
            </button>

            <button
              type="button"
              onClick={onAddFutureLetter}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#5D3248] bg-[#73425B] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#5E344A]"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Carta", "Letter")}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrintable}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D4B4C3] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#5B2E45] transition-colors hover:bg-[#F3E5EC]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {/* Filtros táctiles */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSectionFilter("todo")}
            aria-pressed={sectionFilter === "todo"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "todo"
                ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8] shadow-xs"
                : "border-[#D8C5CF] bg-[#FFFDF8] text-[#5B3D4C] hover:bg-[#F3E5EC]"
            }`}
          >
            <span>{t("Resumen completo", "Full overview")}</span>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter("primeras_veces")}
            aria-pressed={sectionFilter === "primeras_veces"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "primeras_veces"
                ? "border-[#945415] bg-[#B4691E] text-[#FFFDF8] shadow-xs"
                : "border-[#E3C996] bg-[#FFFDF8] text-[#6E3F10] hover:bg-[#FEF6E3]"
            }`}
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Primeras veces", "First times")} ({firstTimeEntries.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter("crecimiento")}
            aria-pressed={sectionFilter === "crecimiento"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "crecimiento"
                ? "border-[#2C573E] bg-[#3C6C50] text-[#FFFDF8] shadow-xs"
                : "border-[#A5C6AE] bg-[#FFFDF8] text-[#224A33] hover:bg-[#EDF6EE]"
            }`}
          >
            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Crecimiento", "Growth")} ({metricEntries.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter("vacunas")}
            aria-pressed={sectionFilter === "vacunas"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "vacunas"
                ? "border-[#204B66] bg-[#2B5B78] text-[#FFFDF8] shadow-xs"
                : "border-[#A2C1D4] bg-[#FFFDF8] text-[#1E445D] hover:bg-[#EDF5F9]"
            }`}
          >
            <ShieldPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Vacunas", "Vaccines")} ({vaccines.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter("enfermedades")}
            aria-pressed={sectionFilter === "enfermedades"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "enfermedades"
                ? "border-[#8B3C2B] bg-[#A14B38] text-[#FFFDF8] shadow-xs"
                : "border-[#DFB8AE] bg-[#FFFDF8] text-[#7D311E] hover:bg-[#FCEEE8]"
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Enfermedades", "Illnesses")} ({illnesses.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSectionFilter("cartas")}
            aria-pressed={sectionFilter === "cartas"}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              sectionFilter === "cartas"
                ? "border-[#5D3248] bg-[#73425B] text-[#FFFDF8] shadow-xs"
                : "border-[#D8C5CF] bg-[#FFFDF8] text-[#5B2E45] hover:bg-[#F8EFF3]"
            }`}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Cartas futuro", "Future letters")} ({futureLetters.length})
            </span>
          </button>
        </div>
      </div>

      {/* BLOQUE 1: Línea de hitos y "primeras veces" */}
      {showFirstTimes && (
        <div className="paper-sheet rounded-2xl border border-[#DFC9A4] p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DFD0BA] pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBE6BD] text-[#6E3F10]">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {t(
                    "Línea de hitos y «primeras veces»",
                    "Milestones & 'first times' timeline",
                  )}
                </h3>
                <p className="text-xs text-[#6B5A4D]">
                  {t(
                    "Momentos irrepetibles ordenados desde el embarazo hasta sus grandes pasos.",
                    "Unrepeatable moments ordered from pregnancy through big first steps.",
                  )}
                </p>
              </div>
            </div>
            <span className="font-stamp rounded-full bg-[#FBE6BD] px-2.5 py-0.5 text-xs font-bold text-[#6E3F10]">
              {firstTimeEntries.length}{" "}
              {firstTimeEntries.length === 1
                ? t("hito", "milestone")
                : t("hitos", "milestones")}
            </span>
          </div>

          {firstTimeEntries.length > 0 ? (
            <ol className="relative space-y-4 pl-6 before:absolute before:bottom-4 before:left-[9px] before:top-4 before:border-l-2 before:border-dashed before:border-[#DFB974] sm:pl-8">
              {firstTimeEntries.map((entry, idx) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-3.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#FFFDF8] bg-[#B4691E] text-[10px] font-bold text-white shadow-xs sm:-left-8"
                  >
                    {idx + 1}
                  </span>

                  <div className="rounded-2xl border border-[#E5CFA3] bg-[#FFFDF8] p-3.5 shadow-2xs transition-colors hover:border-[#C58A35] sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#D9A958] bg-[#FBE6BD] px-2.5 py-0.5 text-xs font-bold text-[#6E3F10]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          {entry.firstTimeLabel || "Primera vez"}
                        </span>
                        {entry.stageLabel && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4B4C3] bg-[#F8EFF3] px-2.5 py-0.5 text-xs font-semibold text-[#5E3249]">
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            {entry.stageLabel}
                          </span>
                        )}
                        <span className="font-stamp text-[11px] font-semibold text-[#7A6758]">
                          {formatShortDate(entry.date, locale)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onJumpToTimeline(entry.date, entry.id)}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D8C9B4] bg-[#FAF4E8] px-2.5 text-xs font-semibold text-[#4E3F34] transition-colors hover:border-[#B4691E] hover:text-[#6E3F10]"
                      >
                        <span>{t("Ver en álbum", "View in album")}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <h4 className="font-editorial mt-2 text-base font-bold text-[#241B15]">
                      {entry.title}
                    </h4>

                    {entry.notes && (
                      <p className="font-journal mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#524337] sm:text-sm">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="rounded-xl border border-dashed border-[#DFC9A4] bg-[#FFFDF8] p-6 text-center">
              <p className="font-editorial text-sm font-bold text-[#3C2E24]">
                Todavía no has marcado ninguna «primera vez»
              </p>
              <p className="mt-1 text-xs text-[#6B5A4D]">
                Puedes marcar cualquier recuerdo desde el álbum o añadir uno nuevo directamente aquí.
              </p>
              <button
                type="button"
                onClick={onAddFirstTime}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#B4691E] px-4 text-xs font-semibold text-white hover:bg-[#9C5917]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Guardar primera vez</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* BLOQUE 2: Medidas y crecimiento orientativos */}
      {showGrowth && (
        <div className="paper-sheet rounded-2xl border border-[#B8D2BF] p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#C7DEC9] pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#D9ECDD] text-[#224A33]">
                <Ruler className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {t(
                    "Medidas y crecimiento orientativos",
                    "Growth & measurements log",
                  )}
                </h3>
                <p className="text-xs text-[#546B5C]">
                  {t(
                    "Registro libre y opcional de semanas de embarazo, peso, talla y evolución.",
                    "Optional log of pregnancy weeks, weight, height, and growth notes.",
                  )}
                </p>
              </div>
            </div>
            <span className="font-stamp rounded-full bg-[#D9ECDD] px-2.5 py-0.5 text-xs font-bold text-[#224A33]">
              {metricEntries.length}{" "}
              {metricEntries.length === 1
                ? t("anotación", "entry")
                : t("anotaciones", "entries")}
            </span>
          </div>

          {metricEntries.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {metricEntries.map((entry) => {
                const metrics = entry.babyMetrics!;
                return (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#C6DBC9] bg-[#FFFDF9] p-3.5 shadow-2xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F5E8EE] px-2.5 py-0.5 text-xs font-bold text-[#5E3249]">
                          <CalendarHeart className="h-3 w-3" aria-hidden="true" />
                          {metrics.ageOrWeek || entry.stageLabel || formatShortDate(entry.date)}
                        </span>
                        <span className="font-stamp text-[10px] font-semibold text-[#6D7B71]">
                          {formatShortDate(entry.date)}
                        </span>
                      </div>

                      <h4 className="font-editorial mt-2 text-sm font-bold text-[#241B15]">
                        {entry.title}
                      </h4>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
                        {metrics.weight && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#E5D6BF] bg-[#FAF4E8] px-2.5 py-1 font-semibold text-[#5A4532]">
                            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                            {metrics.weight}
                          </span>
                        )}
                        {metrics.height && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#BBD7C2] bg-[#EDF6EE] px-2.5 py-1 font-semibold text-[#224A33]">
                            <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                            {metrics.height}
                          </span>
                        )}
                      </div>

                      {metrics.evolutionNote && (
                        <p className="mt-2 text-xs italic leading-relaxed text-[#5C4E45]">
                          {metrics.evolutionNote}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onJumpToTimeline(entry.date, entry.id)}
                      className="mt-3 inline-flex min-h-[34px] w-full items-center justify-center gap-1 rounded-xl border border-dashed border-[#B8D2BF] bg-[#F5FAF6] text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#E4F1E7]"
                    >
                      <span>Abrir recuerdo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#B8D2BF] bg-[#FFFDF8] p-6 text-center">
              <p className="font-editorial text-sm font-bold text-[#3C2E24]">
                Sin medidas anotadas por ahora
              </p>
              <p className="mt-1 text-xs text-[#5E6D62]">
                Al crear un recuerdo puedes desplegar el bloque opcional de medidas si deseas anotar semana, peso o talla.
              </p>
            </div>
          )}
        </div>
      )}

      {/* BLOQUE 3: Registro de vacunación */}
      {showVaccines && (
        <div className="paper-sheet rounded-2xl border border-[#B2CDDD] p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#C4DAE7] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#D9EAF3] text-[#1E445D]">
                <ShieldPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {t("Registro de vacunación", "Vaccination log")}
                </h3>
                <p className="text-xs text-[#4C6473]">
                  {t(
                    `Dosis aplicadas o pendientes del embarazo y del bebé · ${pendingVaccinesCount} ${pendingVaccinesCount === 1 ? "pendiente" : "pendientes"}.`,
                    `Applied or upcoming doses for pregnancy & baby · ${pendingVaccinesCount} pending.`,
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddVaccine}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#2B5B78] px-3.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#204861]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Añadir vacuna", "Add vaccine")}</span>
            </button>
          </div>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "todas", label: `${t("Todas", "All")} (${vaccines.length})` },
                  {
                    id: "aplicada",
                    label: `${t("Aplicadas", "Applied")} (${vaccines.length - pendingVaccinesCount})`,
                  },
                  {
                    id: "pendiente",
                    label: `${t("Pendientes", "Pending")} (${pendingVaccinesCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVaccineFilter(tab.id)}
                  aria-pressed={vaccineFilter === tab.id}
                  className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    vaccineFilter === tab.id
                      ? "border-[#204B66] bg-[#2B5B78] text-white"
                      : "border-[#C4DAE7] bg-[#FFFDF9] text-[#355468] hover:bg-[#EDF5F9]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#3C6C50]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t(
                  "Privado en local · oculto en modo regalo PDF",
                  "Private on device · hidden in Gift PDF mode",
                )}
              </span>
            </span>
          </div>

          {filteredVaccines.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredVaccines.map((vaccine) => {
                const isApplied = vaccine.status === "aplicada";
                return (
                  <article
                    key={vaccine.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 shadow-2xs ${
                      isApplied
                        ? "border-[#B9D4C1] bg-[#FAFDFB]"
                        : "border-[#E3C691] bg-[#FFFBF2]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isApplied
                                ? "bg-[#D9ECDD] text-[#224A33]"
                                : "bg-[#FBE6BD] text-[#6E3F10]"
                            }`}
                          >
                            {isApplied ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Clock className="h-3 w-3" aria-hidden="true" />
                            )}
                            {isApplied
                              ? t("Aplicada", "Applied")
                              : t("Pendiente", "Pending")}
                          </span>

                          {vaccine.stageOrAge && (
                            <span className="inline-flex items-center rounded-full border border-[#C4DAE7] bg-[#EDF5F9] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E445D]">
                              {vaccine.stageOrAge}
                            </span>
                          )}
                        </div>

                        <span className="font-stamp text-[11px] font-semibold text-[#6E5C4E]">
                          {formatShortDate(vaccine.date, locale)}
                        </span>
                      </div>

                      <h4 className="font-editorial mt-2 text-base font-bold text-[#241B15]">
                        {vaccine.name}
                      </h4>

                      {vaccine.center && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#4C6473]">
                          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{vaccine.center}</span>
                        </p>
                      )}

                      {vaccine.notes && (
                        <p className="mt-2 text-xs leading-relaxed text-[#524337]">
                          {vaccine.notes}
                        </p>
                      )}
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#D8CEBF] pt-3">
                      <button
                        type="button"
                        onClick={() => onToggleVaccineStatus(vaccine.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          isApplied
                            ? "border-[#B9D4C1] bg-white text-[#224A33] hover:bg-[#EDF6EE]"
                            : "border-[#2C573E] bg-[#3C6C50] text-white hover:bg-[#2E563F]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isApplied ? "Pasar a pendiente" : "Marcar aplicada"}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditVaccine(vaccine)}
                          aria-label={`Editar vacuna ${vaccine.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#D8C9B4] bg-white text-[#5C4B3E] hover:bg-[#F5EFE4]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteVaccine(vaccine.id)}
                          aria-label={`Eliminar vacuna ${vaccine.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#D8C9B4] bg-white text-[#8A7769] hover:border-rose-300 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#B2CDDD] bg-[#FFFDF8] p-6 text-center">
              <p className="font-editorial text-sm font-bold text-[#3C2E24]">
                No hay vacunas registradas con este filtro
              </p>
              <p className="mt-1 text-xs text-[#546B7A]">
                Anota dosis aplicadas o pendientes para tener la cartilla siempre a mano sin conexión.
              </p>
              <button
                type="button"
                onClick={onAddVaccine}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2B5B78] px-4 text-xs font-semibold text-white hover:bg-[#204861]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Registrar vacuna</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* BLOQUE 4: Registro de enfermedades y episodios */}
      {showIllnesses && (
        <div className="paper-sheet rounded-2xl border border-[#DFC0B7] p-4 shadow-xs sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#E4CEC7] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F7DCD2] text-[#7D311E]">
                <Thermometer className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {t(
                    "Registro de enfermedades y episodios",
                    "Illnesses & health episodes",
                  )}
                </h3>
                <p className="text-xs text-[#6B4E46]">
                  {t(
                    `Seguimiento discreto de síntomas, temperatura y cuidados del bebé o embarazo · ${activeIllnessesCount} en curso.`,
                    `Private log of symptoms, temperature, and care notes · ${activeIllnessesCount} ongoing.`,
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddIllness}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#A14B38] px-3.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#893D2D]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Registrar episodio", "Add episode")}</span>
            </button>
          </div>

          <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "todos", label: `${t("Todos", "All")} (${illnesses.length})` },
                  {
                    id: "en_curso",
                    label: `${t("En curso", "Ongoing")} (${activeIllnessesCount})`,
                  },
                  {
                    id: "recuperado",
                    label: `${t("Recuperados", "Recovered")} (${illnesses.length - activeIllnessesCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIllnessFilter(tab.id)}
                  aria-pressed={illnessFilter === tab.id}
                  className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    illnessFilter === tab.id
                      ? "border-[#8B3C2B] bg-[#A14B38] text-white"
                      : "border-[#E3C7BF] bg-[#FFFDF9] text-[#6B3B2E] hover:bg-[#FCEEE8]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {illnesses.length > 0 && (
              <div className="relative sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C746B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={illnessQuery}
                  onChange={(event) => setIllnessQuery(event.target.value)}
                  placeholder={t(
                    "Buscar síntoma o cuidado...",
                    "Search symptom or care note...",
                  )}
                  aria-label={t(
                    "Buscar en registro de enfermedades",
                    "Search illness log",
                  )}
                  className="min-h-[38px] w-full rounded-xl border border-[#DFC6BE] bg-[#FFFDF9] pl-8 pr-3 text-xs text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#A14B38] focus:outline-none focus:ring-2 focus:ring-[#A14B38]/20"
                />
              </div>
            )}
          </div>

          {filteredIllnesses.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredIllnesses.map((episode) => {
                const isActive = episode.status === "en_curso";
                return (
                  <article
                    key={episode.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 shadow-2xs ${
                      isActive
                        ? "border-[#DFAA9B] bg-[#FFF7F4]"
                        : "border-[#D8D2C8] bg-[#FFFDF9]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              isActive
                                ? "bg-[#F7DCD2] text-[#7D311E]"
                                : "bg-[#D9ECDD] text-[#224A33]"
                            }`}
                          >
                            {isActive ? (
                              <Thermometer className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            )}
                            {isActive ? "En curso" : "Recuperado"}
                          </span>

                          {episode.temperature && (
                            <span className="font-stamp inline-flex items-center rounded-full border border-[#E5C5B8] bg-[#FFF3EE] px-2.5 py-0.5 text-[11px] font-bold text-[#7D311E]">
                              {episode.temperature}
                            </span>
                          )}
                        </div>

                        <span className="font-stamp text-[11px] font-semibold text-[#6E5C4E]">
                          {formatShortDate(episode.startDate)}
                          {episode.endDate ? ` → ${formatShortDate(episode.endDate)}` : ""}
                        </span>
                      </div>

                      <h4 className="font-editorial mt-2 text-base font-bold text-[#241B15]">
                        {episode.title}
                      </h4>

                      {episode.symptoms && (
                        <p className="mt-1.5 text-xs font-medium text-[#5C433B]">
                          <span className="font-semibold text-[#7D311E]">Síntomas:</span>{" "}
                          {episode.symptoms}
                        </p>
                      )}

                      {episode.careNotes && (
                        <p className="mt-1.5 rounded-xl border border-dashed border-[#E2D3C8] bg-[#FAF6F1] px-3 py-2 text-xs leading-relaxed text-[#4C3D35]">
                          {episode.careNotes}
                        </p>
                      )}
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#DFD2C8] pt-3">
                      <button
                        type="button"
                        onClick={() => onToggleIllnessStatus(episode.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          isActive
                            ? "border-[#2C573E] bg-[#3C6C50] text-white hover:bg-[#2E563F]"
                            : "border-[#D8C9B4] bg-white text-[#5C4B3E] hover:bg-[#F5EFE4]"
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isActive ? "Marcar recuperado" : "Reabrir episodio"}
                        </span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditIllness(episode)}
                          aria-label={`Editar episodio ${episode.title}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#D8C9B4] bg-white text-[#5C4B3E] hover:bg-[#F5EFE4]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteIllness(episode.id)}
                          aria-label={`Eliminar episodio ${episode.title}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#D8C9B4] bg-white text-[#8A7769] hover:border-rose-300 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#DFC0B7] bg-[#FFFDF8] p-6 text-center">
              <p className="font-editorial text-sm font-bold text-[#3C2E24]">
                Sin episodios registrados con este filtro
              </p>
              <p className="mt-1 text-xs text-[#6B544C]">
                Guarda fechas, temperatura y cuidados aquí para consultarlos con pediatría sin recargar el diario.
              </p>
              <button
                type="button"
                onClick={onAddIllness}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#A14B38] px-4 text-xs font-semibold text-white hover:bg-[#893D2D]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Registrar episodio</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* BLOQUE 5: Cartas para el futuro */}
      {showLetters && (
        <div className="rounded-2xl border-2 border-[#D4B4C3] bg-[#FCF4EC] p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#D8B4AC] pb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#73425B] text-[#FFFDF8]">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {t("Cartas para el futuro", "Letters to the future")}
                </h3>
                <p className="text-xs text-[#6B4E59]">
                  {t(
                    "Palabras dedicadas al bebé con sello especial, listas para destacarlas en el álbum imprimible.",
                    "Heartfelt notes with a special stamp, ready to highlight in your printable album.",
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddFutureLetter}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#73425B] px-3.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#5E344A]"
            >
              <Feather className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Nueva carta", "New letter")}</span>
            </button>
          </div>

          {futureLetters.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {futureLetters.map((letter) => (
                <article
                  key={letter.id}
                  className="relative flex flex-col justify-between rounded-2xl border border-[#CFA39A] bg-[#FFFDF9] p-4 shadow-xs sm:p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-stamp inline-flex items-center gap-1 rounded-full bg-[#F5E8EE] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#5E3249]">
                        <Mail className="h-3 w-3" aria-hidden="true" />
                        {formatShortDate(letter.date)}
                        {letter.stageLabel ? ` · ${letter.stageLabel}` : ""}
                      </span>

                      {letter.letterOpenWhen && (
                        <span className="font-journal inline-flex items-center gap-1 rounded-full border border-dashed border-[#CFA39A] bg-[#FCF4EC] px-2.5 py-0.5 text-xs text-[#6B3B4E]">
                          <Feather className="h-3 w-3" aria-hidden="true" />
                          {letter.letterOpenWhen}
                        </span>
                      )}
                    </div>

                    <h4 className="font-editorial mt-2.5 text-lg font-bold text-[#241B15]">
                      {letter.title}
                    </h4>

                    {letter.notes && (
                      <div className="mt-2.5 rounded-xl border border-dashed border-[#E2C9C2] bg-[#FCF7F2] px-3.5 py-3">
                        <p className="font-journal whitespace-pre-line text-sm leading-relaxed text-[#3E2C28]">
                          {letter.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-dashed border-[#E5D5CE] pt-3">
                    <button
                      type="button"
                      onClick={() => onJumpToTimeline(letter.date, letter.id)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8C5CF] bg-[#FAF2F6] px-3 text-xs font-semibold text-[#5B2E45] transition-colors hover:bg-[#EEDCE5]"
                    >
                      <span>Ver en el álbum</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onOpenPrintable}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#6B4E59] transition-colors hover:bg-[#F5E8EE]"
                    >
                      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Destacar en PDF</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#CFA39A] bg-[#FFFDF9] p-6 text-center">
              <p className="font-editorial text-sm font-bold text-[#3C2E24]">
                Aún no has escrito ninguna carta para el futuro
              </p>
              <p className="mt-1 text-xs text-[#6B4E59]">
                Escribe una carta para que tu bebé la descubra cuando sea mayor o inclúyela en el álbum impreso.
              </p>
              <button
                type="button"
                onClick={onAddFutureLetter}
                className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#73425B] px-4 text-xs font-semibold text-white hover:bg-[#5E344A]"
              >
                <Feather className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Escribir primera carta</span>
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
