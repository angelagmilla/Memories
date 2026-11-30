"use client";

import { useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
} from "lucide-react";
import { EssentialTypeIcon } from "@/components/AddEssentialModal";
import { getDayOffset } from "@/lib/dateUtils";
import { localizeEssentialCategoryMeta, useLocale } from "@/lib/i18n";
import { buildDirectionsUrl } from "@/lib/mapLinks";
import {
  ESSENTIAL_CATEGORIES,
  getEssentialCategoryMeta,
  type EssentialCategory,
  type TravelEntry,
  type TravelEssential,
} from "@/types/travel";

interface EssentialsViewProps {
  essentials: TravelEssential[];
  entries: TravelEntry[];
  tripStartDate: string;
  tripDestination?: string;
  onAddEssential: () => void;
  onEditEssential: (essential: TravelEssential) => void;
  onToggleRepeat: (essentialId: string) => void;
  onDeleteEssential: (essentialId: string) => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
  onOpenPrintable: () => void;
}

type EssentialFilter = EssentialCategory | "todos" | "repetir";

export function EssentialsView({
  essentials,
  entries,
  tripStartDate,
  tripDestination,
  onAddEssential,
  onEditEssential,
  onToggleRepeat,
  onDeleteEssential,
  onJumpToTimeline,
  onOpenPrintable,
}: EssentialsViewProps) {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<EssentialFilter>("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const entryById = useMemo(() => {
    const map = new Map<string, TravelEntry>();
    for (const entry of entries) {
      map.set(entry.id, entry);
    }
    return map;
  }, [entries]);

  const counts = useMemo(() => {
    const byCat: Record<EssentialCategory, number> = {
      cafe: 0,
      restaurante: 0,
      mirador: 0,
      tienda: 0,
      rincon: 0,
    };
    let repeatCount = 0;
    for (const item of essentials) {
      byCat[item.category] += 1;
      if (item.wouldRepeat) repeatCount += 1;
    }
    return { byCat, repeatCount };
  }, [essentials]);

  const visibleItems = useMemo(() => {
    const cleanQuery = searchQuery.trim().toLowerCase();
    return essentials.filter((item) => {
      if (filter === "repetir" && !item.wouldRepeat) return false;
      if (
        filter !== "todos" &&
        filter !== "repetir" &&
        item.category !== filter
      ) {
        return false;
      }
      if (!cleanQuery) return true;
      const haystack =
        `${item.name} ${item.address} ${item.recommendation}`.toLowerCase();
      return haystack.includes(cleanQuery);
    });
  }, [essentials, filter, searchQuery]);

  const handleCopyAddress = async (item: TravelEssential) => {
    try {
      await navigator.clipboard.writeText(`${item.name} — ${item.address}`);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 2000);
    } catch {
      // Sin acción si el portapapeles no está disponible
    }
  };

  return (
    <section
      aria-label="Imprescindibles y direcciones del viaje"
      className="space-y-6"
    >
      {/* Cabecera tipo libreta de direcciones vintage */}
      <div className="paper-kraft relative overflow-hidden rounded-2xl border border-[#CEBA9E] p-4 shadow-sm sm:p-5">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#9B5B24]/50"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#9B5B24] text-[#FFFDF8] shadow-xs">
              <Bookmark className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {t("Imprescindibles y direcciones", "Essentials & addresses")}
              </h2>
              <p className="text-xs text-[#5E4E41] sm:text-sm">
                {t(
                  "Tu libreta personal de cafés, restaurantes, miradores, tiendas y rincones para repetir o recomendar sin conexión.",
                  "Your personal notebook of cafés, restaurants, viewpoints, shops, and hidden spots to revisit or recommend offline.",
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPrintable}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4D3D31] transition-colors hover:bg-[#EFE5D5]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t("Incluir en PDF", "Include in PDF")}</span>
            </button>

            <button
              type="button"
              onClick={onAddEssential}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#7E4716] bg-[#9B5B24] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#824B1C]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t("Añadir dirección", "Add place")}</span>
            </button>
          </div>
        </div>

        {/* Buscador local + filtros táctiles */}
        <div className="mt-4 space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7768]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t(
                "Buscar por nombre, barrio, calle o recomendación...",
                "Search by name, neighborhood, street, or tip...",
              )}
              aria-label={t(
                "Buscar imprescindibles y direcciones",
                "Search essentials and addresses",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-3.5 text-sm text-[#2B211B] placeholder:text-[#968475] focus:border-[#9B5B24] focus:outline-none focus:ring-2 focus:ring-[#9B5B24]/20"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilter("todos")}
              aria-pressed={filter === "todos"}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                filter === "todos"
                  ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8]"
                  : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
              }`}
            >
              {t("Todos", "All")} ({essentials.length})
            </button>

            <button
              type="button"
              onClick={() => setFilter("repetir")}
              aria-pressed={filter === "repetir"}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                filter === "repetir"
                  ? "border-[#9B4125] bg-[#B85334] text-white"
                  : "border-[#DFADA2] bg-[#FCEEE8] text-[#7D311E] hover:bg-[#F7DCD2]"
              }`}
            >
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {t("Para repetir", "Would repeat")} ({counts.repeatCount})
              </span>
            </button>

            {ESSENTIAL_CATEGORIES.map((rawCat) => {
              const cat = localizeEssentialCategoryMeta(rawCat, locale);
              const selected = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  aria-pressed={selected}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    selected
                      ? cat.activeChipClasses
                      : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                  }`}
                >
                  <EssentialTypeIcon category={cat.id} className="h-3.5 w-3.5" />
                  <span>{cat.shortLabel}</span>
                  <span
                    className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      selected
                        ? "bg-white/20 text-white"
                        : "bg-[#EFE6D7] text-[#665447]"
                    }`}
                  >
                    {counts.byCat[cat.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fichas de direcciones e imprescindibles */}
      {visibleItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleItems.map((item) => {
            const meta = localizeEssentialCategoryMeta(
              getEssentialCategoryMeta(item.category),
              locale,
            );
            const linkedEntry = item.linkedEntryId
              ? entryById.get(item.linkedEntryId)
              : undefined;
            const tripDayNumber = item.linkedTripDate
              ? getDayOffset(tripStartDate, item.linkedTripDate)
              : null;
            const isCopied = copiedId === item.id;
            const directionsHref = buildDirectionsUrl({
              customUrl: item.directionsUrl,
              location: item.address,
              destination: tripDestination,
            });

            return (
              <article
                key={item.id}
                className="paper-sheet relative flex flex-col overflow-hidden rounded-2xl border border-[#D8C8B2] transition-all hover:shadow-md"
              >
                <div aria-hidden="true" className={`h-1.5 w-full ${meta.barClasses}`} />

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1 text-xs font-semibold ${meta.badgeClasses}`}
                      >
                        <EssentialTypeIcon
                          category={item.category}
                          className="h-3.5 w-3.5"
                        />
                        {meta.label}
                      </span>

                      {item.wouldRepeat && (
                        <span className="font-stamp inline-flex items-center gap-1 rounded-full border border-[#D99B88] bg-[#FCEEE8] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8C3722]">
                          <Heart
                            className="h-3 w-3 fill-[#B85334] text-[#B85334]"
                            aria-hidden="true"
                          />
                          {t("Para repetir", "Would repeat")}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditEssential(item)}
                        aria-label={`Editar ${item.name}`}
                        title="Editar imprescindible"
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#6F5D4E] transition-colors hover:bg-[#EFE5D5] hover:text-[#2B211B]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEssential(item.id)}
                        aria-label={`Eliminar ${item.name}`}
                        title="Eliminar imprescindible"
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#8A7769] transition-colors hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-editorial mt-2.5 text-lg font-bold leading-snug text-[#241B15]">
                    {item.name}
                  </h3>

                  {/* Dirección clara + botón copiar */}
                  <div className="mt-2 flex items-start justify-between gap-2 rounded-xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] px-3 py-2">
                    <span className="inline-flex items-start gap-1.5 text-xs font-semibold text-[#473A30] sm:text-sm">
                      <MapPin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B85334]"
                        aria-hidden="true"
                      />
                      <span>{item.address}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyAddress(item)}
                      aria-label={`Copiar dirección de ${item.name}`}
                      className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg border border-[#CDBBA3] bg-[#FFFDF8] px-2 text-[11px] font-semibold text-[#544437] hover:bg-[#EFE5D5]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#3C6C50]" aria-hidden="true" />
                          <span>{t("Copiada", "Copied")}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t("Copiar", "Copy")}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="font-journal mt-3 whitespace-pre-line text-sm leading-relaxed text-[#463930]">
                    {item.recommendation}
                  </p>

                  {/* Acciones inferiores: toggle repetir + enlace al recuerdo/día */}
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dashed border-[#D6C5AE] pt-4">
                    <button
                      type="button"
                      onClick={() => onToggleRepeat(item.id)}
                      aria-pressed={item.wouldRepeat}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        item.wouldRepeat
                          ? "border-[#D79A87] bg-[#FCEEE8] text-[#7D311E] hover:bg-[#F7DCD2]"
                          : "border-[#D4C3AC] bg-[#FFFDF8] text-[#5C4B3E] hover:bg-[#EFE5D5]"
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          item.wouldRepeat ? "fill-[#B85334] text-[#B85334]" : ""
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {item.wouldRepeat
                          ? t("Para repetir", "Would repeat")
                          : t("Marcar favorito", "Favorite")}
                      </span>
                    </button>

                    {directionsHref && (
                      <a
                        href={directionsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(
                          `Cómo llegar a ${item.name}`,
                          `Directions to ${item.name}`,
                        )}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[#8FB79A] bg-[#EDF6EE] px-3 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#D9ECDD]"
                      >
                        <Navigation
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t("Cómo llegar", "Directions")}</span>
                      </a>
                    )}

                    {(linkedEntry || item.linkedTripDate) && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToTimeline(
                            linkedEntry?.date ??
                              item.linkedTripDate ??
                              tripStartDate,
                            linkedEntry?.id,
                          )
                        }
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2B211B] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#3F3128]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {linkedEntry
                            ? t("Ver en el diario", "View in diary")
                            : tripDayNumber && tripDayNumber > 0
                              ? t(`Ir al Día ${tripDayNumber}`, `Go to Day ${tripDayNumber}`)
                              : t("Ir al diario", "Go to diary")}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="paper-sheet rounded-3xl border border-dashed border-[#C9B79F] p-8 text-center">
          <p className="font-editorial text-lg font-bold text-[#3A2D24]">
            {t(
              "No hay direcciones que coincidan con este filtro",
              "No addresses match this filter",
            )}
          </p>
          <p className="mt-1 text-sm text-[#68574A]">
            {t(
              "Añade cafés, restaurantes, miradores, tiendas o rincones especiales para guardarlos en tu libreta de viaje.",
              "Add cafés, restaurants, viewpoints, shops, or hidden gems to save in your travel notebook.",
            )}
          </p>
          <button
            type="button"
            onClick={onAddEssential}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9B5B24] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#824B1C]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t("Añadir primera dirección", "Add first place")}</span>
          </button>
        </div>
      )}
    </section>
  );
}
