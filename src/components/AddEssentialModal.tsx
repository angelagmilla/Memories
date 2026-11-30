"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import {
  Bookmark,
  Coffee,
  Eye,
  Heart,
  MapPin,
  ShoppingBag,
  Utensils,
  X,
} from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import { localizeEssentialCategoryMeta, useLocale } from "@/lib/i18n";
import { sanitizeCustomDirectionsUrl } from "@/lib/mapLinks";
import {
  ESSENTIAL_CATEGORIES,
  getEssentialCategoryMeta,
  type DayGroup,
  type EssentialCategory,
  type NewEssentialInput,
  type TravelEntry,
  type TravelEssential,
} from "@/types/travel";

interface AddEssentialModalProps {
  isOpen: boolean;
  entries: TravelEntry[];
  dayGroups: DayGroup[];
  editingEssential?: TravelEssential | null;
  onClose: () => void;
  onSubmit: (input: NewEssentialInput, editingId?: string) => void;
}

export function EssentialTypeIcon({
  category,
  className = "h-4 w-4",
}: {
  category: EssentialCategory;
  className?: string;
}) {
  switch (category) {
    case "cafe":
      return <Coffee className={className} aria-hidden="true" />;
    case "restaurante":
      return <Utensils className={className} aria-hidden="true" />;
    case "mirador":
      return <Eye className={className} aria-hidden="true" />;
    case "tienda":
      return <ShoppingBag className={className} aria-hidden="true" />;
    case "rincon":
      return <MapPin className={className} aria-hidden="true" />;
  }
}

export function AddEssentialModal({
  isOpen,
  entries,
  dayGroups,
  editingEssential,
  onClose,
  onSubmit,
}: AddEssentialModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [category, setCategory] = useState<EssentialCategory>("cafe");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [directionsUrl, setDirectionsUrl] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [wouldRepeat, setWouldRepeat] = useState(true);
  const [linkedEntryId, setLinkedEntryId] = useState("");
  const [linkedTripDate, setLinkedTripDate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingEssential) {
      setCategory(editingEssential.category);
      setName(editingEssential.name);
      setAddress(editingEssential.address);
      setDirectionsUrl(editingEssential.directionsUrl ?? "");
      setRecommendation(editingEssential.recommendation);
      setWouldRepeat(editingEssential.wouldRepeat);
      setLinkedEntryId(editingEssential.linkedEntryId ?? "");
      setLinkedTripDate(editingEssential.linkedTripDate ?? "");
    } else {
      setCategory("cafe");
      setName("");
      setAddress("");
      setDirectionsUrl("");
      setRecommendation("");
      setWouldRepeat(true);
      setLinkedEntryId("");
      setLinkedTripDate("");
    }
    setErrorMessage(null);
  }, [isOpen, editingEssential]);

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

  const activeMeta = localizeEssentialCategoryMeta(
    getEssentialCategoryMeta(category),
    locale,
  );
  const isEditing = Boolean(editingEssential);

  const handleEntrySelect = (entryId: string) => {
    setLinkedEntryId(entryId);
    const found = entries.find((item) => item.id === entryId);
    if (!found) return;
    if (!linkedTripDate) setLinkedTripDate(found.date);
    if (!address.trim() && found.location) setAddress(found.location);
    if (!directionsUrl.trim() && found.directionsUrl) {
      setDirectionsUrl(found.directionsUrl);
    }
    if (!name.trim()) setName(found.title);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanAddress = address.trim();
    const cleanRec = recommendation.trim();

    if (!cleanName) {
      setErrorMessage("Escribe el nombre del lugar o rincón.");
      return;
    }
    if (!cleanAddress) {
      setErrorMessage("Añade una dirección o zona para poder volver o recomendarlo.");
      return;
    }
    if (!cleanRec) {
      setErrorMessage("Escribe una breve nota o recomendación.");
      return;
    }

    let cleanDirectionsUrl: string | undefined;
    if (directionsUrl.trim()) {
      const sanitized = sanitizeCustomDirectionsUrl(directionsUrl);
      if (!sanitized) {
        setErrorMessage(
          "El enlace de «Cómo llegar» debe ser una URL válida (por ejemplo, https://maps.google.com/...).",
        );
        return;
      }
      cleanDirectionsUrl = sanitized;
    }

    onSubmit(
      {
        name: cleanName,
        category,
        address: cleanAddress,
        directionsUrl: cleanDirectionsUrl,
        recommendation: cleanRec,
        wouldRepeat,
        linkedEntryId: linkedEntryId || undefined,
        linkedTripDate: linkedTripDate || undefined,
      },
      editingEssential?.id,
    );

    onClose();
  };

  const sortedEntries = [...entries].sort((a, b) =>
    a.date !== b.date
      ? a.date.localeCompare(b.date)
      : (a.time ?? "99:99").localeCompare(b.time ?? "99:99"),
  );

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
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 rotate-1 rounded-[2px] bg-[#9B5B24]/50"
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9B5B24] text-[#FFFDF8]">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
              >
                {isEditing
                  ? t("Editar imprescindible", "Edit essential")
                  : t("Nuevo imprescindible o dirección", "New essential or address")}
              </h2>
              <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
                {t(
                  "Guarda sitios especiales para volver, compartir o incluir en tu álbum PDF.",
                  "Save special spots to revisit, share, or include in your PDF album.",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar modal de direcciones", "Close addresses modal")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Tipo / etiqueta */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {t("Tipo de lugar", "Place type")}
            </legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {ESSENTIAL_CATEGORIES.map((rawItem) => {
                const item = localizeEssentialCategoryMeta(rawItem, locale);
                const selected = item.id === category;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-all ${
                      selected
                        ? item.activeChipClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:border-[#BFA88E] hover:bg-[#F6EFE2]"
                    }`}
                  >
                    <EssentialTypeIcon category={item.id} className="h-4 w-4" />
                    <span className="truncate">{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Nombre */}
          <div>
            <label
              htmlFor="essential-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Nombre del lugar *", "Place name *")}
            </label>
            <input
              id="essential-name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={activeMeta.placeholderName}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20"
            />
          </div>

          {/* Dirección o zona */}
          <div>
            <label
              htmlFor="essential-address"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Dirección o zona *", "Address or area *")}
            </label>
            <input
              id="essential-address"
              type="text"
              required
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder={t(
                "Ej. Rua Garrett 73, Chiado, Lisboa",
                "e.g. Rua Garrett 73, Chiado, Lisbon",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20"
            />
          </div>

          {/* Enlace personalizado «Cómo llegar» (opcional) */}
          <div>
            <label
              htmlFor="essential-directions-url"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t(
                "Enlace «Cómo llegar» personalizado (opcional)",
                "Custom 'Directions' link (optional)",
              )}
            </label>
            <input
              id="essential-directions-url"
              type="url"
              value={directionsUrl}
              onChange={(event) => setDirectionsUrl(event.target.value)}
              placeholder={t(
                "https://maps.google.com/... (si se deja vacío, se genera desde la dirección)",
                "https://maps.google.com/... (auto-generated from address if empty)",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
            />
          </div>

          {/* Nota / recomendación */}
          <div>
            <label
              htmlFor="essential-rec"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Nota o recomendación *", "Note or tip *")}
            </label>
            <textarea
              id="essential-rec"
              rows={3}
              required
              value={recommendation}
              onChange={(event) => setRecommendation(event.target.value)}
              placeholder={t(
                "Qué pedir, mejor hora para ir, detalle especial o por qué merece la pena repetir...",
                "What to order, best time to go, special tip, or why it's worth repeating...",
              )}
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20"
            />
          </div>

          {/* Para repetir / recomendar */}
          <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-[#D6B098] bg-[#FBF2EC] px-3.5 py-2.5 text-xs text-[#542D1F]">
            <input
              type="checkbox"
              checked={wouldRepeat}
              onChange={(event) => setWouldRepeat(event.target.checked)}
              className="h-4 w-4 rounded accent-[#B85334]"
            />
            <Heart
              className={`h-4 w-4 shrink-0 ${
                wouldRepeat ? "fill-[#B85334] text-[#B85334]" : "text-[#9C7B6E]"
              }`}
              aria-hidden="true"
            />
            <span>
              <strong className="block text-sm font-semibold text-[#2B211B]">
                {t(
                  "Marcar como «Para repetir / recomendar»",
                  "Mark as 'Would repeat / recommend'",
                )}
              </strong>
              <span>
                {t(
                  "Destacará con sello propio en tu libreta y en el álbum PDF.",
                  "Highlighted with its own stamp in your notebook and PDF album.",
                )}
              </span>
            </span>
          </label>

          {/* Vínculo opcional con día o recuerdo */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] p-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="essential-entry"
                className="mb-1 block text-xs font-semibold text-[#5E4D40]"
              >
                {t("Recuerdo vinculado (opcional)", "Linked memory (optional)")}
              </label>
              <select
                id="essential-entry"
                value={linkedEntryId}
                onChange={(event) => handleEntrySelect(event.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#9B5B24] focus:outline-none"
              >
                <option value="">{t("Sin recuerdo vinculado", "No linked memory")}</option>
                {sortedEntries.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {formatShortDate(entry.date, locale)} — {entry.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="essential-day"
                className="mb-1 block text-xs font-semibold text-[#5E4D40]"
              >
                {t("Día del viaje (opcional)", "Trip day (optional)")}
              </label>
              <select
                id="essential-day"
                value={linkedTripDate}
                onChange={(event) => setLinkedTripDate(event.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#9B5B24] focus:outline-none"
              >
                <option value="">{t("Sin día asignado", "No assigned day")}</option>
                {dayGroups.map((group) => (
                  <option key={group.date} value={group.date}>
                    {group.shortLabel}
                  </option>
                ))}
              </select>
            </div>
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
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl border border-[#7E4716] bg-[#9B5B24] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#824B1C] active:scale-[0.99]"
            >
              {isEditing
                ? t("Guardar cambios", "Save changes")
                : t("Guardar dirección", "Save place")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
