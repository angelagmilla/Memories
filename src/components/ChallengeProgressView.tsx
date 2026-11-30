"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Circle,
  Flag,
  Mountain,
  Plus,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Sunrise,
} from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import { useLocale } from "@/lib/i18n";
import {
  hasChallengeFeelings,
  type ChallengeGoalConfig,
  type TravelEntry,
  type Trip,
} from "@/types/travel";

export interface ChallengeProgressSummary {
  completedCount: number;
  totalEntries: number;
  targetCount: number;
  hasCustomTarget: boolean;
  percent: number;
  feelingsCount: number;
}

export function computeChallengeProgress(trip: Trip): ChallengeProgressSummary {
  const completedCount = trip.entries.filter((entry) =>
    Boolean(entry.stageCompleted),
  ).length;
  const feelingsCount = trip.entries.filter((entry) =>
    hasChallengeFeelings(entry.challengeFeelings),
  ).length;
  const customTarget =
    trip.challengeGoal?.targetStages && trip.challengeGoal.targetStages > 0
      ? trip.challengeGoal.targetStages
      : 0;
  const hasCustomTarget = customTarget > 0;
  const targetCount = hasCustomTarget
    ? customTarget
    : Math.max(trip.entries.length, 1);
  const rawPercent =
    trip.entries.length === 0 && !hasCustomTarget
      ? 0
      : Math.round((completedCount / targetCount) * 100);
  const percent = Math.max(0, Math.min(100, rawPercent));

  return {
    completedCount,
    totalEntries: trip.entries.length,
    targetCount: hasCustomTarget ? customTarget : trip.entries.length,
    hasCustomTarget,
    percent,
    feelingsCount,
  };
}

interface ChallengeProgressViewProps {
  trip: Trip;
  onUpdateGoal: (nextGoal: ChallengeGoalConfig) => void;
  onToggleStageCompleted: (entryId: string) => void;
  onAddStage: () => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
  onOpenPrintable: () => void;
}

type ChallengeListFilter = "todas" | "completadas" | "pendientes" | "sensaciones";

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

export function ChallengeProgressView({
  trip,
  onUpdateGoal,
  onToggleStageCompleted,
  onAddStage,
  onJumpToTimeline,
  onOpenPrintable,
}: ChallengeProgressViewProps) {
  const { locale, t } = useLocale();
  const [listFilter, setListFilter] = useState<ChallengeListFilter>("todas");
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [draftStages, setDraftStages] = useState(
    trip.challengeGoal?.targetStages ? String(trip.challengeGoal.targetStages) : "",
  );
  const [draftSummary, setDraftSummary] = useState(
    trip.challengeGoal?.targetSummary ?? "",
  );

  const progress = useMemo(() => computeChallengeProgress(trip), [trip]);

  const sortedEntries = useMemo(
    () => sortChronologically(trip.entries),
    [trip.entries],
  );

  const filteredEntries = useMemo(() => {
    switch (listFilter) {
      case "completadas":
        return sortedEntries.filter((entry) => Boolean(entry.stageCompleted));
      case "pendientes":
        return sortedEntries.filter((entry) => !entry.stageCompleted);
      case "sensaciones":
        return sortedEntries.filter((entry) =>
          hasChallengeFeelings(entry.challengeFeelings),
        );
      default:
        return sortedEntries;
    }
  }, [sortedEntries, listFilter]);

  const handleOpenGoalEditor = () => {
    setDraftStages(
      trip.challengeGoal?.targetStages
        ? String(trip.challengeGoal.targetStages)
        : "",
    );
    setDraftSummary(trip.challengeGoal?.targetSummary ?? "");
    setIsEditingGoal(true);
  };

  const handleSaveGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = Number.parseInt(draftStages.trim(), 10);
    const validTarget =
      Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 99) : undefined;
    onUpdateGoal({
      targetStages: validTarget,
      targetSummary: draftSummary.trim() || undefined,
    });
    setIsEditingGoal(false);
  };

  const segmentCount = Math.min(Math.max(progress.targetCount, 1), 12);
  const filledSegments = Math.round((progress.percent / 100) * segmentCount);

  return (
    <section
      aria-label="Medidor de progreso y sensaciones del reto personal"
      className="space-y-6"
    >
      {/* Cabecera estilo cuaderno de bitácora alpino */}
      <div className="paper-kraft relative rounded-2xl border border-[#A5C6AE] bg-[#EFF7F1] p-4 shadow-sm sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#2F5E43]/55"
        />

        <div className="flex flex-col gap-4 border-b border-dashed border-[#B7D2BE] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2F5E43] text-[#FFFDF8] shadow-xs">
              <Mountain className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#223B2C] sm:text-xl">
                {t(
                  "Progreso por etapas y sensaciones del reto",
                  "Stage progress & challenge feelings",
                )}
              </h2>
              <p className="text-xs text-[#3F5D4A] sm:text-sm">
                {t(
                  "Marca etapas o hitos completados, ajusta tu meta opcional y repasa cómo te sentiste al empezar y al terminar cada jornada.",
                  "Check off completed stages, set an optional goal, and review how you felt before and after each stage.",
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenGoalEditor}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#A5C6AE] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#E2F0E5]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Ajustar meta", "Adjust goal")}</span>
            </button>

            <button
              type="button"
              onClick={onAddStage}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#254B35] bg-[#2F5E43] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#234833]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Añadir etapa", "Add stage")}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrintable}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#C7B398] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4E3F34] transition-colors hover:bg-[#F3EADC]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Ver en PDF", "View in PDF")}</span>
            </button>
          </div>
        </div>

        {/* Medidor visual estilo sello/bitácora */}
        <div className="mt-4 rounded-2xl border border-[#C3DBC9] bg-[#FFFDF9] p-4 shadow-2xs sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.16em] text-[#4C6D58]">
                {progress.hasCustomTarget
                  ? t(
                      "Avance sobre la meta configurada",
                      "Progress toward configured goal",
                    )
                  : t(
                      "Avance sobre registros del cuaderno",
                      "Progress across notebook entries",
                    )}
              </p>
              <p className="font-editorial mt-1 text-2xl font-bold text-[#223B2C] sm:text-3xl">
                {progress.completedCount}{" "}
                <span className="text-base font-normal text-[#567060] sm:text-lg">
                  {t("de", "of")} {progress.targetCount}{" "}
                  {progress.targetCount === 1
                    ? t("etapa completada", "stage completed")
                    : t("etapas completadas", "stages completed")}
                </span>
              </p>
              {trip.challengeGoal?.targetSummary && (
                <p className="mt-1 text-xs font-medium text-[#4A6454]">
                  {t("Meta:", "Goal:")} {trip.challengeGoal.targetSummary}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              {progress.percent >= 100 && progress.completedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D9A958] bg-[#FBE6BD] px-3 py-1 text-xs font-bold text-[#6E3F10]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("¡Meta alcanzada!", "Goal reached!")}</span>
                </span>
              )}
              <span className="font-stamp inline-flex items-center rounded-xl border-2 border-dashed border-[#7AA787] bg-[#EDF6EE] px-3 py-1.5 text-lg font-bold text-[#224A33]">
                {progress.percent}%
              </span>
            </div>
          </div>

          {/* Barra segmentada estilo etapas de mapa/bitácora */}
          <div
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso completado del reto personal"
            className="mt-4"
          >
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-[#B8D2BF] bg-[#E8F1EA] p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2F5E43] via-[#457C5B] to-[#B4691E] transition-all duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>

            {progress.targetCount > 0 && (
              <div
                aria-hidden="true"
                className="mt-2 grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${segmentCount}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: segmentCount }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-colors ${
                      idx < filledSegments ? "bg-[#2F5E43]" : "bg-[#D8E5DC]"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Editor inline opcional de meta */}
          {isEditingGoal && (
            <form
              onSubmit={handleSaveGoal}
              className="mt-4 space-y-3 rounded-xl border border-dashed border-[#9BC0A4] bg-[#F4FAF5] p-3.5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="challenge-target-stages"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#224A33]"
                  >
                    Total etapas / metas (opc.)
                  </label>
                  <input
                    id="challenge-target-stages"
                    type="number"
                    min={1}
                    max={99}
                    value={draftStages}
                    onChange={(event) => setDraftStages(event.target.value)}
                    placeholder="Ej. 3, 5, 10..."
                    className="min-h-[42px] w-full rounded-xl border border-[#A5C6AE] bg-white px-3 text-sm text-[#2B211B] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="challenge-target-summary"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#224A33]"
                  >
                    Descripción de la meta (opcional)
                  </label>
                  <input
                    id="challenge-target-summary"
                    type="text"
                    value={draftSummary}
                    onChange={(event) => setDraftSummary(event.target.value)}
                    placeholder="Ej. 3 etapas · 42 km (+2.100 m) o 10 rutas de montaña"
                    className="min-h-[42px] w-full rounded-xl border border-[#A5C6AE] bg-white px-3 text-sm text-[#2B211B] focus:border-[#2F5E43] focus:outline-none focus:ring-2 focus:ring-[#2F5E43]/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingGoal(false)}
                  className="min-h-[38px] rounded-xl border border-[#C6D8CB] bg-white px-3.5 text-xs font-semibold text-[#475E4F] hover:bg-[#EDF6EE]"
                >
                  {t("Cancelar", "Cancel")}
                </button>
                <button
                  type="submit"
                  className="min-h-[38px] rounded-xl bg-[#2F5E43] px-4 text-xs font-semibold text-white hover:bg-[#234833]"
                >
                  {t("Guardar meta", "Save goal")}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Filtros táctiles */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "todas", label: `${t("Todas", "All")} (${sortedEntries.length})` },
              {
                id: "completadas",
                label: `${t("Completadas", "Completed")} (${progress.completedCount})`,
              },
              {
                id: "pendientes",
                label: `${t("Pendientes", "Pending")} (${sortedEntries.length - progress.completedCount})`,
              },
              {
                id: "sensaciones",
                label: `${t("Con sensaciones", "With feelings")} (${progress.feelingsCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setListFilter(tab.id)}
              aria-pressed={listFilter === tab.id}
              className={`inline-flex min-h-[40px] shrink-0 items-center rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                listFilter === tab.id
                  ? "border-[#254B35] bg-[#2F5E43] text-[#FFFDF8] shadow-xs"
                  : "border-[#B8D2BF] bg-[#FFFDF8] text-[#2B4E39] hover:bg-[#E2F0E5]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista interactiva de etapas, sellos y sensaciones antes/después */}
      <div className="paper-sheet rounded-2xl border border-[#D4C3AC] p-4 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DFD2BE] pb-3">
          <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
            {t(
              "Sellado de etapas y diario de sensaciones",
              "Stage log & feelings journal",
            )}
          </h3>
          <span className="font-stamp text-xs font-semibold text-[#5E4E41]">
            {t(
              "Pulsa en cualquier etapa para marcarla como completada",
              "Tap any stage to mark it completed",
            )}
          </span>
        </div>

        {filteredEntries.length > 0 ? (
          <div className="space-y-3.5">
            {filteredEntries.map((entry) => {
              const isCompleted = Boolean(entry.stageCompleted);
              const feelings = entry.challengeFeelings;
              const showFeelings = hasChallengeFeelings(feelings);

              return (
                <article
                  key={entry.id}
                  className={`rounded-2xl border p-4 shadow-2xs transition-colors ${
                    isCompleted
                      ? "border-[#9BC0A4] bg-[#F5FBF6]"
                      : "border-[#DDD0BE] bg-[#FFFDF9]"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleStageCompleted(entry.id)}
                        aria-pressed={isCompleted}
                        aria-label={
                          isCompleted
                            ? `Desmarcar ${entry.title} como completada`
                            : `Marcar ${entry.title} como completada`
                        }
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isCompleted
                            ? "border-[#254B35] bg-[#2F5E43] text-white"
                            : "border-[#B8D2BF] bg-white text-[#5D7A67] hover:bg-[#EDF6EE]"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Circle className="h-5 w-5" aria-hidden="true" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {entry.stageLabel && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#9BC0A4] bg-[#EDF6EE] px-2.5 py-0.5 text-[11px] font-bold text-[#224A33]">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              {entry.stageLabel}
                            </span>
                          )}
                          <span className="font-stamp text-[11px] font-semibold text-[#6D5B4E]">
                            {formatShortDate(entry.date, locale)}
                          </span>
                          {isCompleted && (
                            <span className="rounded-full bg-[#D9ECDD] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#224A33]">
                              {t("Completada", "Completed")}
                            </span>
                          )}
                        </div>

                        <h4 className="font-editorial mt-1.5 text-base font-bold text-[#241B15]">
                          {entry.title}
                        </h4>

                        {showFeelings && feelings && (
                          <div className="mt-2.5 space-y-1.5 rounded-xl border border-dashed border-[#BBD7C2] bg-white/90 px-3 py-2 text-xs">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                              {(feelings.beforeMood || feelings.beforeEnergy) && (
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCEEE1] px-2 py-0.5 font-bold text-[#224A33]">
                                    <Sunrise className="h-3 w-3" aria-hidden="true" />
                                    {t("Antes", "Before")}
                                  </span>
                                  <span className="text-[#2F4638]">
                                    {[
                                      feelings.beforeMood,
                                      feelings.beforeEnergy
                                        ? `${t("Energía:", "Energy:")} ${feelings.beforeEnergy}`
                                        : undefined,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </span>
                                </span>
                              )}

                              {(feelings.afterMood || feelings.afterFatigue) && (
                                <span className="inline-flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F9E6BC] px-2 py-0.5 font-bold text-[#6E3F10]">
                                    <Flag className="h-3 w-3" aria-hidden="true" />
                                    {t("Después", "After")}
                                  </span>
                                  <span className="text-[#543E26]">
                                    {[feelings.afterMood, feelings.afterFatigue]
                                      .filter(Boolean)
                                      .join(" · ")}
                                  </span>
                                </span>
                              )}
                            </div>

                            {feelings.takeaway && (
                              <p className="font-journal border-t border-dashed border-[#D3E3D7] pt-1.5 italic text-[#3F5949]">
                                «{feelings.takeaway}»
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onJumpToTimeline(entry.date, entry.id)}
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-[#D4C3AC] bg-[#FAF4E8] px-3 text-xs font-semibold text-[#4E3F34] transition-colors hover:border-[#2F5E43] hover:text-[#224A33]"
                    >
                      <span>{t("Ver en bitácora", "View in logbook")}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#B8D2BF] bg-[#FFFDF8] p-6 text-center">
            <p className="font-editorial text-sm font-bold text-[#3C2E24]">
              {t("No hay etapas con este filtro", "No stages match this filter")}
            </p>
            <p className="mt-1 text-xs text-[#546B5C]">
              {t(
                "Registra una nueva etapa o marca alguna entrada existente como completada para ver el avance aquí.",
                "Add a new stage or check off an existing entry to see your progress here.",
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
