"use client";

import { useState, type FormEvent } from "react";
import {
  BookHeart,
  Feather,
  Music,
  Pencil,
  Printer,
  Trash2,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import {
  hasTripEpilogue,
  type TripEpilogue,
  type TripKind,
} from "@/types/travel";

interface TripEpilogueCardProps {
  tripKind: TripKind;
  epilogue?: TripEpilogue;
  onSave: (nextEpilogue?: TripEpilogue) => void;
  onOpenPrintable: () => void;
}

export function TripEpilogueCard({
  tripKind,
  epilogue,
  onSave,
  onOpenPrintable,
}: TripEpilogueCardProps) {
  const { t } = useLocale();
  const [isEditing, setIsEditing] = useState(false);
  const [summary, setSummary] = useState(epilogue?.summary ?? "");
  const [closingSongOrPhrase, setClosingSongOrPhrase] = useState(
    epilogue?.closingSongOrPhrase ?? "",
  );
  const [farewell, setFarewell] = useState(epilogue?.farewell ?? "");

  const hasContent = hasTripEpilogue(epilogue);

  const handleOpenEdit = () => {
    setSummary(epilogue?.summary ?? "");
    setClosingSongOrPhrase(epilogue?.closingSongOrPhrase ?? "");
    setFarewell(epilogue?.farewell ?? "");
    setIsEditing(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const candidate: TripEpilogue = {
      summary: summary.trim() || undefined,
      closingSongOrPhrase: closingSongOrPhrase.trim() || undefined,
      farewell: farewell.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    onSave(hasTripEpilogue(candidate) ? candidate : undefined);
    setIsEditing(false);
  };

  const accent =
    tripKind === "baby_trip"
      ? {
          tape: "bg-[#9E6B84]/55",
          border: "border-[#D4B4C3]",
          bg: "bg-[#FCF4EC]",
          badge: "bg-[#73425B] text-[#FFFDF8]",
          button: "bg-[#73425B] hover:bg-[#5E344A]",
        }
      : tripKind === "reto_personal"
        ? {
            tape: "bg-[#2F5E43]/55",
            border: "border-[#A5C6AE]",
            bg: "bg-[#F3F9F4]",
            badge: "bg-[#2F5E43] text-[#FFFDF8]",
            button: "bg-[#2F5E43] hover:bg-[#234833]",
          }
        : tripKind === "quedada"
          ? {
              tape: "bg-[#A64B2A]/55",
              border: "border-[#D9A789]",
              bg: "bg-[#FDF4EC]",
              badge: "bg-[#A64B2A] text-[#FFFDF8]",
              button: "bg-[#A64B2A] hover:bg-[#8E3C20]",
            }
          : {
              tape: "bg-[#C8843B]/55",
              border: "border-[#D4BE9E]",
              bg: "bg-[#FAF3E6]",
              badge: "bg-[#9B5B24] text-[#FFFDF8]",
              button: "bg-[#9B5B24] hover:bg-[#824B1C]",
            };

  return (
    <section
      aria-label="Cierre o epílogo del cuaderno"
      className={`relative mt-10 rounded-3xl border-2 border-dashed p-5 shadow-xs sm:p-6 ${accent.border} ${accent.bg}`}
    >
      <span
        aria-hidden="true"
        className={`washi-tape pointer-events-none absolute -top-2.5 left-1/2 h-4 w-24 -translate-x-1/2 -rotate-1 rounded-[2px] ${accent.tape}`}
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs ${accent.badge}`}
          >
            <BookHeart className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.16em] text-[#6D5A4C]">
              {t("Última página · Epílogo", "Final page · Epilogue")}
            </p>
            <h2 className="font-editorial text-lg font-bold text-[#241B15] sm:text-xl">
              {t("Cierre o epílogo del cuaderno", "Notebook closing & epilogue")}
            </h2>
          </div>
        </div>

        {!isEditing && hasContent && (
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              type="button"
              onClick={onOpenPrintable}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4E3F34] hover:bg-[#EFE5D5] sm:flex-none"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t("Ver en PDF", "View in PDF")}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenEdit}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4E3F34] hover:bg-[#EFE5D5] sm:flex-none"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>{t("Editar", "Edit")}</span>
            </button>
            <button
              type="button"
              onClick={() => onSave(undefined)}
              aria-label={t("Eliminar cierre o epílogo", "Delete epilogue")}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] text-[#8A7769] hover:border-rose-300 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="epilogue-summary"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t(
                "Balance, aprendizaje o resumen final",
                "Reflection, takeaway, or final summary",
              )}
            </label>
            <textarea
              id="epilogue-summary"
              rows={3}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder={t(
                "Qué te llevas de esta experiencia, el mejor recuerdo o aquello que no quieres olvidar...",
                "What you take away from this experience, your favorite memory, or what you never want to forget...",
              )}
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-base text-[#2B211B] placeholder:text-sm placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="epilogue-song"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t(
                "Canción o frase de cierre (opcional)",
                "Closing song or quote (optional)",
              )}
            </label>
            <input
              id="epilogue-song"
              type="text"
              value={closingSongOrPhrase}
              onChange={(event) => setClosingSongOrPhrase(event.target.value)}
              placeholder={t(
                "Ej. «Volveremos a los tejados de Alfama» · Canción: Lisboa Menina e Moça",
                "e.g. “We’ll come back to these rooftops” · Closing song",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2 text-base text-[#2B211B] placeholder:text-sm placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="epilogue-farewell"
              className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t(
                "Dedicatoria o despedida (opcional)",
                "Dedication or farewell (optional)",
              )}
            </label>
            <textarea
              id="epilogue-farewell"
              rows={2}
              value={farewell}
              onChange={(event) => setFarewell(event.target.value)}
              placeholder={t(
                "Una despedida breve para cerrar este cuaderno o dedicarlo al regalar el álbum...",
                "A short farewell to close this notebook or dedicate it as a gift...",
              )}
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-base text-[#2B211B] placeholder:text-sm placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20 sm:text-sm"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-end">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="min-h-[46px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF8] px-4 text-sm font-semibold text-[#554539] hover:bg-[#EFE5D6] sm:w-auto sm:text-xs"
            >
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className={`min-h-[46px] w-full rounded-xl px-5 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors sm:w-auto sm:text-xs ${accent.button}`}
            >
              {t("Guardar epílogo", "Save epilogue")}
            </button>
          </div>
        </form>
      ) : hasContent && epilogue ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-[#E2D4C0] bg-[#FFFDF9] p-4 sm:p-5">
          {epilogue.summary && (
            <p className="font-journal whitespace-pre-line text-sm leading-relaxed text-[#3B2E26] sm:text-[15px]">
              {epilogue.summary}
            </p>
          )}

          {epilogue.closingSongOrPhrase && (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#D6C3A8] bg-[#FAF4E8] px-3 py-2 text-xs font-semibold text-[#554132]">
              <Music className="h-3.5 w-3.5 shrink-0 text-[#B4691E]" aria-hidden="true" />
              <span>{epilogue.closingSongOrPhrase}</span>
            </div>
          )}

          {epilogue.farewell && (
            <p className="font-editorial border-t border-dashed border-[#E2D4C0] pt-3 text-sm italic text-[#59473A]">
              — {epilogue.farewell}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-[#645346] sm:text-sm">
            {t(
              "Añade un balance final, una canción o frase especial y una dedicatoria de despedida para cerrar este cuaderno (y mostrarlo opcionalmente en el Álbum PDF).",
              "Add a final reflection, a special song or quote, and a closing dedication for this notebook (and optionally show it in the Printable PDF Album).",
            )}
          </p>
          <button
            type="button"
            onClick={handleOpenEdit}
            className={`inline-flex min-h-[46px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors sm:w-auto sm:text-xs ${accent.button}`}
          >
            <Feather className="h-4 w-4" aria-hidden="true" />
            <span>{t("Escribir epílogo", "Write epilogue")}</span>
          </button>
        </div>
      )}
    </section>
  );
}
