"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Circle,
  Lightbulb,
  Plus,
  Trash2,
} from "lucide-react";
import { localizeNextTimeCategoryMeta, useLocale } from "@/lib/i18n";
import {
  getNextTimeCategoryMeta,
  NEXT_TIME_CATEGORIES,
  type NewNextTimeIdeaInput,
  type NextTimeCategory,
  type NextTimeIdea,
  type TripKind,
} from "@/types/travel";

interface NextTimeDrawerCardProps {
  tripKind: TripKind;
  ideas: NextTimeIdea[];
  onAddIdea: (input: NewNextTimeIdeaInput) => void;
  onToggleIdea: (id: string) => void;
  onDeleteIdea: (id: string) => void;
}

export function NextTimeDrawerCard({
  tripKind,
  ideas,
  onAddIdea,
  onToggleIdea,
  onDeleteIdea,
}: NextTimeDrawerCardProps) {
  const { locale, t } = useLocale();
  const [text, setText] = useState("");
  const [category, setCategory] = useState<NextTimeCategory>("plan");
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState<"todas" | "pendientes" | "hechas">(
    "todas",
  );
  const [showAddNote, setShowAddNote] = useState(false);

  const pendingCount = useMemo(
    () => ideas.filter((item) => !item.done).length,
    [ideas],
  );

  const visibleIdeas = useMemo(() => {
    const filtered = ideas.filter((item) => {
      if (filter === "pendientes") return !item.done;
      if (filter === "hechas") return item.done;
      return true;
    });
    return [...filtered].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [ideas, filter]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
    onAddIdea({
      text: cleaned,
      category,
      note: note.trim() || undefined,
    });
    setText("");
    setNote("");
    setShowAddNote(false);
  };

  const placeholderText =
    tripKind === "baby_trip"
      ? t(
          "Ej. Hacer sesión de fotos en otoño o guardar otro recuerdo...",
          "e.g. Plan an autumn photo shoot or save another keepsake...",
        )
      : tripKind === "reto_personal"
        ? t(
            "Ej. Probar bastones más ligeros o repetir la travesía en verano...",
            "e.g. Try lighter trekking poles or repeat the trail in summer...",
          )
        : tripKind === "quedada"
          ? t(
              "Ej. Añadir dos canciones nuevas o hacer ruta corta antes de la barbacoa...",
              "e.g. Add two new songs or do a short hike before the BBQ...",
            )
          : t(
              "Ej. Volver al mirador al amanecer o cenar frente al río...",
              "e.g. Revisit the viewpoint at sunrise or dine by the river...",
            );

  return (
    <section
      id="cajon-para-la-proxima"
      aria-label={t("Cajón Para la próxima", "For next time drawer")}
      className="relative mt-10 scroll-mt-24 rounded-3xl border-2 border-dashed border-[#CBB592] bg-[#FAF3E4] p-5 shadow-xs sm:p-6"
    >
      <span
        aria-hidden="true"
        className="washi-tape pointer-events-none absolute -top-2.5 right-10 h-4 w-24 rotate-1 rounded-[2px] bg-[#3C6C50]/50"
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3C6C50] text-[#FFFDF8] shadow-xs">
            <Lightbulb className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B5246]">
              {t("Bolsillo de ideas · 100 % local", "Ideas pocket · 100% local")}
            </p>
            <h2 className="font-editorial text-lg font-bold text-[#241B15] sm:text-xl">
              {t("Cajón «Para la próxima»", "“For next time” drawer")}
            </h2>
            <p className="mt-0.5 text-xs text-[#665545]">
              {t(
                "Apunta sitios, planes pendientes o ideas bonitas que quedaron en el tintero para repetir.",
                "Jot down places, pending plans, or ideas to revisit on a future occasion.",
              )}
            </p>
          </div>
        </div>

        <span className="font-stamp rounded-full border border-[#A5C6AE] bg-[#EDF6EE] px-3 py-1 text-xs font-bold text-[#224A33]">
          {pendingCount}{" "}
          {pendingCount === 1
            ? t("pendiente", "pending")
            : t("pendientes", "pending")}
        </span>
      </div>

      {/* Formulario rápido táctil */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 space-y-2.5 rounded-2xl border border-[#DFCCA8] bg-[#FFFDF8] p-3.5"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {NEXT_TIME_CATEGORIES.map((rawCat) => {
            const cat = localizeNextTimeCategoryMeta(rawCat, locale);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={category === cat.id}
                className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition ${
                  category === cat.id
                    ? cat.activeClasses
                    : "border-[#DDD0B8] bg-[#FAF5EA] text-[#5B4430] hover:bg-[#F2E6D0]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowAddNote((prev) => !prev)}
            className="ml-auto min-h-[38px] rounded-xl px-2.5 text-xs font-semibold text-[#7A5E42] hover:bg-[#FAF2E2]"
          >
            {showAddNote
              ? t("Ocultar nota", "Hide note")
              : t("+ Nota breve", "+ Short note")}
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={placeholderText}
            aria-label={t(
              "Idea o plan para la próxima",
              "Idea or plan for next time",
            )}
            className="min-h-[44px] flex-1 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-base text-[#2B211B] placeholder:text-[#9A846D] focus:border-[#3C6C50] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#2C573E] bg-[#3C6C50] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#2E563F] disabled:opacity-45"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t("Guardar", "Save")}</span>
          </button>
        </div>

        {showAddNote && (
          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t(
              "Detalle opcional (ej. mejor época, horario o quién lo recomendó)...",
              "Optional note (e.g. best season, timing, or who suggested it)...",
            )}
            aria-label={t("Detalle opcional de la idea", "Optional idea detail")}
            className="min-h-[42px] w-full rounded-xl border border-[#E0CEB0] bg-[#FAF6ED] px-3.5 py-2 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#3C6C50] focus:bg-[#FFFDF8] focus:outline-none sm:text-xs"
          />
        )}
      </form>

      {/* Filtros si hay ideas */}
      {ideas.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "todas", label: `${t("Todas", "All")} (${ideas.length})` },
              {
                id: "pendientes",
                label: `${t("Pendientes", "Pending")} (${pendingCount})`,
              },
              {
                id: "hechas",
                label: `${t("Hechas", "Done")} (${ideas.length - pendingCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition ${
                filter === tab.id
                  ? "border-[#3C6C50] bg-[#3C6C50] text-[#FFFDF8]"
                  : "border-[#D8C5A3] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E7D2]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Listado */}
      {visibleIdeas.length > 0 ? (
        <ul className="mt-3 space-y-2.5">
          {visibleIdeas.map((idea) => {
            const meta = localizeNextTimeCategoryMeta(
              getNextTimeCategoryMeta(idea.category),
              locale,
            );
            return (
              <li
                key={idea.id}
                className={`flex items-start gap-2.5 rounded-2xl border p-3 transition ${
                  idea.done
                    ? "border-[#C4DAC9] bg-[#F3FAF5]"
                    : "border-[#DFCCA8] bg-[#FFFDF8]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleIdea(idea.id)}
                  aria-label={
                    idea.done
                      ? `Marcar "${idea.text}" como pendiente`
                      : `Marcar "${idea.text}" como hecho`
                  }
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition active:scale-95 ${
                    idea.done
                      ? "border-[#3C6C50] bg-[#3C6C50] text-[#FFFDF8]"
                      : "border-[#D4BC96] bg-[#FAF4E8] text-[#7D6650] hover:border-[#3C6C50] hover:text-[#3C6C50]"
                  }`}
                >
                  {idea.done ? (
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Circle className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>

                <div className="min-w-0 flex-1 pt-0.5">
                  <span
                    className={`inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.badgeClasses}`}
                  >
                    {meta.label}
                  </span>
                  <p
                    className={`mt-1 text-sm font-semibold leading-snug ${
                      idea.done
                        ? "text-[#4D6B57] line-through decoration-[#7CA389]"
                        : "text-[#2E2017]"
                    }`}
                  >
                    {idea.text}
                  </p>
                  {idea.note && (
                    <p className="mt-1 text-xs text-[#6B5542]">{idea.note}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteIdea(idea.id)}
                  aria-label={`Eliminar idea ${idea.text}`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-[#8D7762] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-[#D8C5A3] bg-[#FFFDF8]/70 px-4 py-3 text-center text-xs text-[#6B5542]">
          {ideas.length === 0
            ? t(
                "Todavía no has guardado ninguna idea para la próxima ocasión.",
                "You haven't saved any ideas for next time yet.",
              )
            : t("No hay ideas en este filtro.", "No ideas match this filter.")}
        </p>
      )}
    </section>
  );
}
