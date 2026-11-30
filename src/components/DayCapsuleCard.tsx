"use client";

import { useState, type FormEvent } from "react";
import {
  Feather,
  Music,
  Pencil,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { hasDayCapsule, type DayCapsule } from "@/types/travel";

interface DayCapsuleCardProps {
  date: string;
  capsule?: DayCapsule;
  onSave: (date: string, nextCapsule?: DayCapsule) => void;
}

export function DayCapsuleCard({
  date,
  capsule,
  onSave,
}: DayCapsuleCardProps) {
  const { t } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [highlight, setHighlight] = useState(capsule?.highlight ?? "");
  const [quoteOrSong, setQuoteOrSong] = useState(capsule?.quoteOrSong ?? "");
  const [moodNote, setMoodNote] = useState(capsule?.moodNote ?? "");

  const hasContent = hasDayCapsule(capsule);

  const handleOpenEdit = () => {
    setHighlight(capsule?.highlight ?? "");
    setQuoteOrSong(capsule?.quoteOrSong ?? "");
    setMoodNote(capsule?.moodNote ?? "");
    setIsEditing(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate: DayCapsule = {
      highlight: highlight.trim() || undefined,
      quoteOrSong: quoteOrSong.trim() || undefined,
      moodNote: moodNote.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    onSave(date, hasDayCapsule(candidate) ? candidate : undefined);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSubmit}
        className="mb-5 rounded-2xl border border-dashed border-[#CCA97E] bg-[#FCF6EA] p-4 shadow-2xs"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="font-stamp inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E5322]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t(
                "Cápsula del día · Detalle opcional",
                "Day capsule · Optional highlight",
              )}
            </span>
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor={`capsule-highlight-${date}`}
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t(
                "Momento favorito o detalle del día",
                "Favorite moment or highlight of the day",
              )}
            </label>
            <input
              id={`capsule-highlight-${date}`}
              type="text"
              value={highlight}
              onChange={(event) => setHighlight(event.target.value)}
              placeholder={t(
                "Ej. Atardecer en el mirador o la sobremesa con guitarras...",
                "e.g. Sunset at the viewpoint or acoustic sing-along...",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-base text-[#2B211B] placeholder:text-[#9A846D] focus:border-[#B4691E] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`capsule-quote-${date}`}
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t(
                  "Frase o canción del día (opcional)",
                  "Quote or song of the day (optional)",
                )}
              </label>
              <input
                id={`capsule-quote-${date}`}
                type="text"
                value={quoteOrSong}
                onChange={(event) => setQuoteOrSong(event.target.value)}
                placeholder={t(
                  "Ej. «Lisboa Menina e Moça» o una frase mítica...",
                  "e.g. Favorite song or memorable quote...",
                )}
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-base text-[#2B211B] placeholder:text-[#9A846D] focus:border-[#B4691E] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor={`capsule-mood-${date}`}
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t(
                  "Ambiente o sensación (opcional)",
                  "Vibe or feeling (optional)",
                )}
              </label>
              <input
                id={`capsule-mood-${date}`}
                type="text"
                value={moodNote}
                onChange={(event) => setMoodNote(event.target.value)}
                placeholder={t(
                  "Ej. Brisa fresca, sol suave, risas sin prisa...",
                  "e.g. Cool breeze, warm sun, unhurried laughs...",
                )}
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-base text-[#2B211B] placeholder:text-[#9A846D] focus:border-[#B4691E] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="min-h-[44px] rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-4 text-xs font-semibold text-[#5B4430] hover:bg-[#EFE5D5]"
            >
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl border border-[#8E5322] bg-[#A65E24] px-4 text-xs font-semibold text-[#FFFDF8] shadow-xs hover:bg-[#8E4F1D]"
            >
              {t("Guardar cápsula", "Save capsule")}
            </button>
          </div>
        </div>
      </form>
    );
  }

  if (!hasContent) {
    return (
      <div className="mb-4">
        <button
          type="button"
          onClick={handleOpenEdit}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-dashed border-[#D6BFA0] bg-[#FAF4E8]/80 px-3 text-xs font-semibold text-[#785A3A] transition-colors hover:border-[#B4691E] hover:bg-[#FEF6E3] hover:text-[#6E3F10]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#B4691E]" aria-hidden="true" />
          <span>
            {t(
              "Añadir cápsula del día (momento, frase o canción)",
              "Add day capsule (moment, quote, or song)",
            )}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="relative mb-5 rounded-2xl border border-dashed border-[#D6B78A] bg-gradient-to-r from-[#FDF7EB] via-[#FFFDF8] to-[#FAF2E2] px-4 py-3.5 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <span className="font-stamp inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E5322]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>{t("Cápsula del día", "Day capsule")}</span>
          </span>

          {capsule?.highlight && (
            <p className="font-editorial text-sm font-bold leading-snug text-[#2E2017] sm:text-base">
              {capsule.highlight}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5E4937]">
            {capsule?.quoteOrSong && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4CFAF] bg-[#FFFDF8] px-2.5 py-0.5 font-medium text-[#5A3A1E]">
                <Music className="h-3 w-3 shrink-0 text-[#B4691E]" aria-hidden="true" />
                <span>{capsule.quoteOrSong}</span>
              </span>
            )}
            {capsule?.moodNote && (
              <span className="font-journal inline-flex items-center gap-1 italic text-[#6D5642]">
                <Feather className="h-3 w-3 shrink-0 text-[#8E6F4E]" aria-hidden="true" />
                <span>{capsule.moodNote}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleOpenEdit}
            aria-label="Editar cápsula del día"
            title="Editar cápsula del día"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E0CAA8] bg-[#FFFDF8] text-[#6B5440] hover:border-[#B4691E] hover:text-[#8E4F1D]"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSave(date, undefined)}
            aria-label="Quitar cápsula del día"
            title="Quitar cápsula del día"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5D3B8] bg-[#FFFDF8] text-[#8B735B] hover:border-rose-300 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
