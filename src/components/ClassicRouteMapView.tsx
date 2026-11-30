"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  Compass,
  ExternalLink,
  Map as MapIcon,
  MapPin,
  Navigation,
  Printer,
  Star,
} from "lucide-react";
import { CategoryBadge } from "@/components/CategoryBadge";
import { formatShortDate, getDayOffset } from "@/lib/dateUtils";
import {
  localizeCategoryMeta,
  useLocale,
  type AppLocale,
} from "@/lib/i18n";
import { buildDirectionsUrl } from "@/lib/mapLinks";
import {
  ENTRY_CATEGORIES,
  type AlbumPrintStyle,
  type EntryCategory,
  type TravelEntry,
  type Trip,
} from "@/types/travel";

const CATEGORY_HEX: Record<EntryCategory, { fill: string; soft: string }> = {
  vuelo: { fill: "#2B5B78", soft: "#DCEBF3" },
  alojamiento: { fill: "#73425B", soft: "#EFE0E8" },
  restaurante: { fill: "#B4691E", soft: "#FBE9C4" },
  actividad: { fill: "#3C6C50", soft: "#DCEEE0" },
  foto: { fill: "#B85334", soft: "#F8DFD6" },
  nota: { fill: "#886638", soft: "#F2E4C4" },
};

export interface RouteStop {
  entry: TravelEntry;
  order: number;
  dayNumber: number;
  shortDate: string;
}

export function buildChronologicalStops(
  entries: TravelEntry[],
  tripStartDate: string,
  locale: AppLocale = "es",
): RouteStop[] {
  const sorted = [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    const timeA = a.time ?? "99:99";
    const timeB = b.time ?? "99:99";
    if (timeA !== timeB) return timeA.localeCompare(timeB);
    return a.createdAt.localeCompare(b.createdAt);
  });

  return sorted.map((entry, index) => ({
    entry,
    order: index + 1,
    dayNumber: getDayOffset(tripStartDate, entry.date),
    shortDate: formatShortDate(entry.date, locale),
  }));
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

function MiniCategoryGlyph({ category }: { category: EntryCategory }) {
  switch (category) {
    case "vuelo":
      return (
        <path
          d="M-6 2 L0 -1 L4 -6 L6 -4 L2 1 L5 6 L3 7 L-1 3 L-5 5 L-7 3 L-3 0 L-7 -3 L-5 -5 Z"
          fill="#FFFDF8"
        />
      );
    case "alojamiento":
      return (
        <path
          d="M-7 0 L0 -6 L7 0 V6 H-7 Z M-2 6 V2 H2 V6"
          fill="#FFFDF8"
          stroke="#FFFDF8"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      );
    case "restaurante":
      return (
        <g stroke="#FFFDF8" strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M-4 -5 V5 M-6 -5 V-1 M-2 -5 V-1" />
          <path d="M4 -5 V5 M4 -5 C6 -3 6 0 4 1" />
        </g>
      );
    case "actividad":
      return (
        <polygon
          points="0,-7 2,-2 7,0 2,2 0,7 -2,2 -7,0 -2,-2"
          fill="#FFFDF8"
        />
      );
    case "foto":
      return (
        <g fill="#FFFDF8">
          <rect x="-7" y="-4" width="14" height="9" rx="2" />
          <rect x="-3" y="-6" width="6" height="2.5" rx="1" />
          <circle cx="0" cy="0.5" r="2.3" fill="#B85334" />
        </g>
      );
    case "nota":
      return (
        <g stroke="#FFFDF8" strokeWidth="1.4" strokeLinecap="round">
          <line x1="-5" y1="-4" x2="5" y2="-4" />
          <line x1="-5" y1="0" x2="5" y2="0" />
          <line x1="-5" y1="4" x2="2" y2="4" />
        </g>
      );
  }
}

interface RouteMapCanvasProps {
  tripTitle: string;
  destination: string;
  stops: RouteStop[];
  style?: AlbumPrintStyle;
  interactive?: boolean;
  onSelectStop?: (stop: RouteStop) => void;
}

export function RouteMapCanvas({
  tripTitle,
  destination,
  stops,
  style = "scrapbook",
  interactive = true,
  onSelectStop,
}: RouteMapCanvasProps) {
  const { locale, t } = useLocale();
  const svgWidth = 820;
  const cols = 3;
  const colXs = [150, 410, 670];
  const topPad = 104;
  const rowHeight = 158;
  const bottomPad = 68;

  const totalRows = Math.max(1, Math.ceil(stops.length / cols));
  const svgHeight = topPad + (totalRows - 1) * rowHeight + bottomPad;

  const nodes = stops.map((stop, idx) => {
    const row = Math.floor(idx / cols);
    const posInRow = idx % cols;
    const col = row % 2 === 0 ? posInRow : cols - 1 - posInRow;
    const x = colXs[col];
    const y = topPad + row * rowHeight;
    return { stop, x, y, row, col };
  });

  // Construcción determinista de la ruta punteada en serpentín suave
  const routePathD = useMemo(() => {
    if (nodes.length < 2) return "";
    let d = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i += 1) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      if (prev.row === curr.row) {
        const midX = (prev.x + curr.x) / 2;
        const arcOffset = i % 2 === 0 ? -18 : 18;
        d += ` Q ${midX} ${prev.y + arcOffset} ${curr.x} ${curr.y}`;
      } else {
        const bend = prev.col === cols - 1 ? 66 : -66;
        d += ` C ${prev.x + bend} ${prev.y + 38}, ${curr.x + bend} ${curr.y - 38}, ${curr.x} ${curr.y}`;
      }
    }
    return d;
  }, [nodes]);

  const bgFill =
    style === "minimalista"
      ? "#FFFFFF"
      : style === "editorial"
        ? "#FFFDF8"
        : "#F6EFE1";
  const gridStroke =
    style === "minimalista"
      ? "#ECECEC"
      : style === "editorial"
        ? "#EBE4D6"
        : "#E4D6BE";
  const borderStroke =
    style === "minimalista"
      ? "#D4D4D8"
      : style === "editorial"
        ? "#CFC6B6"
        : "#C7B293";
  const routeStroke =
    style === "minimalista"
      ? "#52525B"
      : style === "editorial"
        ? "#6E5D4B"
        : "#9D4B30";

  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        style === "minimalista"
          ? "border-zinc-200 bg-white"
          : style === "editorial"
            ? "border-[#D6CEC0] bg-[#FFFDF8]"
            : "border-[#CEB99B] bg-[#F6EFE1] shadow-sm"
      }`}
    >
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        role="img"
        aria-label={`Mapa ilustrado de la ruta de ${tripTitle} con ${stops.length} paradas`}
        className="block h-auto w-full"
      >
        {/* Fondo cartográfico vintage */}
        <rect width={svgWidth} height={svgHeight} fill={bgFill} />

        {/* Cuadrícula de coordenadas suaves */}
        <g stroke={gridStroke} strokeWidth="1">
          {[110, 230, 350, 470, 590, 710].map((gx) => (
            <line key={`vx-${gx}`} x1={gx} y1={16} x2={gx} y2={svgHeight - 16} />
          ))}
          {Array.from({ length: totalRows + 1 }).map((_, idx) => {
            const gy = 68 + idx * rowHeight;
            return (
              <line
                key={`hy-${gy}`}
                x1={16}
                y1={gy}
                x2={svgWidth - 16}
                y2={gy}
              />
            );
          })}
        </g>

        {/* Relieve suave decorativo de mapa artesanal (solo en scrapbook / editorial) */}
        {style !== "minimalista" && (
          <g opacity="0.22" fill="none" stroke="#B79E7D" strokeWidth="1.2">
            <path d="M36 90 Q110 62 190 95 T340 88" />
            <path
              d={`M480 ${svgHeight - 44} Q580 ${svgHeight - 72} 690 ${svgHeight - 40} T790 ${svgHeight - 54}`}
            />
          </g>
        )}

        {/* Marco cartográfico doble */}
        <rect
          x="12"
          y="12"
          width={svgWidth - 24}
          height={svgHeight - 24}
          rx="14"
          fill="none"
          stroke={borderStroke}
          strokeWidth="1.6"
        />
        {style !== "minimalista" && (
          <rect
            x="18"
            y="18"
            width={svgWidth - 36}
            height={svgHeight - 36}
            rx="10"
            fill="none"
            stroke={borderStroke}
            strokeWidth="1"
            strokeDasharray="5 4"
            opacity="0.7"
          />
        )}

        {/* Cartela superior de mapa y rosa de los vientos */}
        <g transform="translate(34, 42)">
          <text
            x="0"
            y="0"
            fill={style === "minimalista" ? "#52525B" : "#7A624B"}
            fontFamily="Courier New, monospace"
            fontSize="11"
            fontWeight="bold"
            letterSpacing="2"
          >
            {t("ITINERARIO ILUSTRADO", "ILLUSTRATED ROUTE")} · {destination.toUpperCase()}
          </text>
        </g>

        <g transform={`translate(${svgWidth - 52}, 48)`} opacity="0.82">
          <circle
            cx="0"
            cy="0"
            r="18"
            fill={style === "minimalista" ? "#FAFAFA" : "#FFFDF8"}
            stroke={borderStroke}
            strokeWidth="1.2"
          />
          <path
            d="M0 -13 L3 -3 L13 0 L3 3 L0 13 L-3 3 L-13 0 L-3 -3 Z"
            fill={routeStroke}
            opacity="0.85"
          />
          <text
            x="0"
            y="-20"
            textAnchor="middle"
            fill={style === "minimalista" ? "#52525B" : "#6A5441"}
            fontFamily="Courier New, monospace"
            fontSize="9"
            fontWeight="bold"
          >
            N
          </text>
        </g>

        {/* Trazado punteado de la ruta */}
        {routePathD && (
          <>
            <path
              d={routePathD}
              fill="none"
              stroke={bgFill}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d={routePathD}
              fill="none"
              stroke={routeStroke}
              strokeWidth="3"
              strokeDasharray="7 6"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Paradas / etapas conectadas */}
        {nodes.map(({ stop, x, y }) => {
          const palette = CATEGORY_HEX[stop.entry.category];
          const isFeatured = Boolean(stop.entry.featuredOnRoute);
          const primaryLabel = truncateText(
            stop.entry.location ?? stop.entry.title,
            24,
          );
          const secondaryLabel = truncateText(stop.entry.title, 26);

          return (
            <g
              key={stop.entry.id}
              transform={`translate(${x}, ${y})`}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={
                interactive
                  ? `Parada ${stop.order}: ${stop.entry.title}. Ir al recuerdo en el diario`
                  : undefined
              }
              className={interactive ? "cursor-pointer outline-none" : undefined}
              onClick={
                interactive && onSelectStop ? () => onSelectStop(stop) : undefined
              }
              onKeyDown={
                interactive && onSelectStop
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onSelectStop(stop);
                      }
                    }
                  : undefined
              }
            >
              {/* Halo dorado si la parada está marcada como destacada */}
              {isFeatured && (
                <circle
                  cx="0"
                  cy="0"
                  r="27"
                  fill="none"
                  stroke="#D99B38"
                  strokeWidth="2.4"
                  strokeDasharray="4 3"
                />
              )}

              {/* Chincheta circular con color por categoría */}
              <circle
                cx="0"
                cy="0"
                r="21"
                fill={palette.soft}
                stroke={palette.fill}
                strokeWidth="2"
              />
              <circle cx="0" cy="0" r="15" fill={palette.fill} />
              <MiniCategoryGlyph category={stop.entry.category} />

              {/* Insignia de número de parada */}
              <g transform="translate(18, -16)">
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill="#2B211B"
                  stroke="#FFFDF8"
                  strokeWidth="2"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill="#FFFDF8"
                  fontFamily="Courier New, monospace"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {stop.order}
                </text>
              </g>

              {/* Estrellita en paradas destacadas */}
              {isFeatured && (
                <g transform="translate(-19, -16)">
                  <circle
                    cx="0"
                    cy="0"
                    r="9"
                    fill="#E3A53B"
                    stroke="#FFFDF8"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points="0,-5 1.4,-1.6 5,-1.2 2.2,1.2 3,4.8 0,2.9 -3,4.8 -2.2,1.2 -5,-1.2 -1.4,-1.6"
                    fill="#FFFDF8"
                  />
                </g>
              )}

              {/* Etiqueta de día + lugar + título debajo del pin */}
              <g transform="translate(0, 32)">
                <rect
                  x="-108"
                  y="0"
                  width="216"
                  height="52"
                  rx="10"
                  fill="#FFFDF9"
                  stroke={isFeatured ? "#D99B38" : borderStroke}
                  strokeWidth={isFeatured ? "1.6" : "1.1"}
                />
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fill={palette.fill}
                  fontFamily="Courier New, monospace"
                  fontSize="9.5"
                  fontWeight="bold"
                >
                  {stop.dayNumber > 0
                    ? t(`DÍA ${stop.dayNumber}`, `DAY ${stop.dayNumber}`)
                    : t("ETAPA", "STAGE")}{" "}
                  · {stop.shortDate.toUpperCase()}
                </text>
                <text
                  x="0"
                  y="30"
                  textAnchor="middle"
                  fill="#241B15"
                  fontFamily="Georgia, serif"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {primaryLabel}
                </text>
                <text
                  x="0"
                  y="44"
                  textAnchor="middle"
                  fill="#68574A"
                  fontFamily="sans-serif"
                  fontSize="10"
                >
                  {secondaryLabel}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Leyenda compacta de categorías */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-[11px] ${
          style === "minimalista"
            ? "border-zinc-200 bg-zinc-50 text-zinc-600"
            : "border-dashed border-[#D3C0A5] bg-[#EFE5D4]/70 text-[#5C4B3E]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          {ENTRY_CATEGORIES.map((rawCat) => {
            const cat = localizeCategoryMeta(rawCat, "clasico", locale);
            return (
              <span key={cat.id} className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${cat.dotClasses}`}
                  aria-hidden="true"
                />
                <span>{cat.label}</span>
              </span>
            );
          })}
        </div>
        {interactive && (
          <span className="font-stamp text-[10px] uppercase tracking-wider opacity-80">
            {t("Toca una parada para ir al recuerdo", "Tap a stop to jump to the memory")}
          </span>
        )}
      </div>
    </div>
  );
}

interface ClassicRouteMapViewProps {
  trip: Trip;
  onToggleFeaturedStop: (entryId: string) => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
  onOpenPrintable: () => void;
}

export function ClassicRouteMapView({
  trip,
  onToggleFeaturedStop,
  onJumpToTimeline,
  onOpenPrintable,
}: ClassicRouteMapViewProps) {
  const { locale, t } = useLocale();
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>("todos");

  const allStops = useMemo(
    () => buildChronologicalStops(trip.entries, trip.startDate, locale),
    [trip.entries, trip.startDate, locale],
  );

  const uniqueDays = useMemo(() => {
    const map = new Map<string, { date: string; dayNumber: number; shortDate: string }>();
    for (const stop of allStops) {
      if (!map.has(stop.entry.date)) {
        map.set(stop.entry.date, {
          date: stop.entry.date,
          dayNumber: stop.dayNumber,
          shortDate: stop.shortDate,
        });
      }
    }
    return Array.from(map.values());
  }, [allStops]);

  const featuredCount = useMemo(
    () => allStops.filter((stop) => stop.entry.featuredOnRoute).length,
    [allStops],
  );

  const visibleStops = useMemo(() => {
    return allStops.filter((stop) => {
      if (onlyFeatured && !stop.entry.featuredOnRoute) return false;
      if (selectedDay !== "todos" && stop.entry.date !== selectedDay) return false;
      return true;
    });
  }, [allStops, onlyFeatured, selectedDay]);

  return (
    <section aria-label="Mapa y ruta visual del viaje" className="space-y-6">
      {/* Cabecera y controles táctiles */}
      <div className="paper-kraft relative overflow-hidden rounded-2xl border border-[#CEBA9E] p-4 shadow-sm sm:p-5">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#3C6C50]/50"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3C6C50] text-[#FFFDF8] shadow-xs">
              <MapIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {t("Mapa y ruta visual de etapas y paradas", "Visual route map & stops")}
              </h2>
              <p className="text-xs text-[#5E4E41] sm:text-sm">
                {t(
                  `Generado automáticamente en local desde tus recuerdos cronológicos (${allStops.length} ${allStops.length === 1 ? "parada" : "paradas"} · ${uniqueDays.length} ${uniqueDays.length === 1 ? "día" : "días"}). Marca tus paradas clave o pulsa cualquiera para ir al diario.`,
                  `Built locally from your chronological memories (${allStops.length} ${allStops.length === 1 ? "stop" : "stops"} · ${uniqueDays.length} ${uniqueDays.length === 1 ? "day" : "days"}). Star key stops or tap any pin to jump to the diary.`,
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPrintable}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#2B211B] bg-[#2B211B] px-4 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#3F3128] sm:text-sm"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{t("Incluir en Álbum PDF", "Include in PDF Album")}</span>
          </button>
        </div>

        {/* Filtros por destacadas y por día */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyFeatured(false)}
            aria-pressed={!onlyFeatured}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              !onlyFeatured
                ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8]"
                : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Todas", "All")} ({allStops.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyFeatured(true)}
            aria-pressed={onlyFeatured}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              onlyFeatured
                ? "border-[#A66A14] bg-[#C6862E] text-[#FFFDF8]"
                : "border-[#E1BD7A] bg-[#FEF6DF] text-[#6E3F10] hover:bg-[#FBE8B7]"
            }`}
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Destacadas", "Featured")} ({featuredCount})
            </span>
          </button>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[#CDBBA3] sm:inline-block"
          />

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedDay("todos")}
              aria-pressed={selectedDay === "todos"}
              className={`min-h-[40px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                selectedDay === "todos"
                  ? "border-[#3C6C50] bg-[#3C6C50] text-white"
                  : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
              }`}
            >
              {t("Todos los días", "All days")}
            </button>

            {uniqueDays.map((day) => {
              const selected = selectedDay === day.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDay(day.date)}
                  aria-pressed={selected}
                  className={`min-h-[40px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-[#3C6C50] bg-[#3C6C50] text-white"
                      : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                  }`}
                >
                  {day.dayNumber > 0
                    ? t(`Día ${day.dayNumber}`, `Day ${day.dayNumber}`)
                    : day.shortDate}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mapa ilustrado SVG 100 % local */}
      {visibleStops.length > 0 ? (
        <>
          <RouteMapCanvas
            tripTitle={trip.title}
            destination={trip.destination}
            stops={visibleStops}
            style="scrapbook"
            interactive
            onSelectStop={(stop) =>
              onJumpToTimeline(stop.entry.date, stop.entry.id)
            }
          />

          {/* Listado táctil de paradas para gestionar destacadas y navegar rápido */}
          <div className="space-y-3">
            <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
              {t("Paradas del itinerario", "Itinerary stops")} ({visibleStops.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {visibleStops.map((stop) => {
                const isFeatured = Boolean(stop.entry.featuredOnRoute);
                const directionsHref = buildDirectionsUrl({
                  customUrl: stop.entry.directionsUrl,
                  location: stop.entry.location,
                  destination: trip.destination,
                });
                return (
                  <article
                    key={stop.entry.id}
                    className={`paper-sheet flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all ${
                      isFeatured
                        ? "border-[#DDA94F] bg-[#FFFBF0] ring-1 ring-[#DDA94F]/40"
                        : "border-[#D8C9B4]"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-stamp inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#2B211B] text-xs font-bold text-[#FFFDF8]">
                            {stop.order}
                          </span>
                          <span className="font-stamp rounded-md bg-[#EFE5D5] px-2 py-0.5 text-[11px] font-bold text-[#5C4B3E]">
                            {stop.dayNumber > 0
                              ? `${t(`Día ${stop.dayNumber}`, `Day ${stop.dayNumber}`)} · ${stop.shortDate}`
                              : stop.shortDate}
                          </span>
                          <CategoryBadge
                            category={stop.entry.category}
                            tripKind="clasico"
                          />
                        </div>

                        {stop.entry.time && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6A584A]">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {stop.entry.time}
                          </span>
                        )}
                      </div>

                      <h4 className="font-editorial mt-2.5 text-base font-bold text-[#241B15]">
                        {stop.entry.title}
                      </h4>

                      {stop.entry.location && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#54463B]">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-[#B85334]"
                            aria-hidden="true"
                          />
                          <span>{stop.entry.location}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-dashed border-[#DFD1BC] pt-3">
                      <button
                        type="button"
                        onClick={() => onToggleFeaturedStop(stop.entry.id)}
                        aria-pressed={isFeatured}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          isFeatured
                            ? "border-[#C6862E] bg-[#FEF6DF] text-[#7A4710]"
                            : "border-[#D4C3AC] bg-[#FFFDF8] text-[#5C4B3E] hover:bg-[#F3EADC]"
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            isFeatured ? "fill-[#C6862E] text-[#C6862E]" : ""
                          }`}
                          aria-hidden="true"
                        />
                        <span>
                          {isFeatured
                            ? t("Destacada", "Featured")
                            : t("Destacar", "Star")}
                        </span>
                      </button>

                      {directionsHref && (
                        <a
                          href={directionsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t(
                            `Cómo llegar a ${stop.entry.location ?? stop.entry.title}`,
                            `Directions to ${stop.entry.location ?? stop.entry.title}`,
                          )}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#8FB79A] bg-[#EDF6EE] px-3 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#D9ECDD]"
                        >
                          <Navigation
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{t("Cómo llegar", "Directions")}</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onJumpToTimeline(stop.entry.date, stop.entry.id)
                        }
                        className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2B211B] px-3 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#3F3128]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("Ver en el diario", "View in diary")}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="paper-sheet rounded-3xl border border-dashed border-[#C9B79F] p-8 text-center">
          <p className="font-editorial text-lg font-bold text-[#3A2D24]">
            {onlyFeatured
              ? t(
                  "Todavía no has destacado ninguna parada",
                  "No featured stops yet",
                )
              : t(
                  "No hay paradas para este filtro",
                  "No stops match this filter",
                )}
          </p>
          <p className="mt-1 text-sm text-[#68574A]">
            {onlyFeatured
              ? t(
                  "Pulsa «Todas» y toca la estrella en tus paradas favoritas para crear un mapa resumido.",
                  "Tap 'All' and star your favorite stops to build a curated highlight map.",
                )
              : t(
                  "Añade recuerdos con lugar y fecha en el diario para generar la ruta automáticamente.",
                  "Add memories with a place and date in the diary to build your route automatically.",
                )}
          </p>
          {onlyFeatured && (
            <button
              type="button"
              onClick={() => setOnlyFeatured(false)}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2B211B] px-4 text-sm font-semibold text-white hover:bg-[#3F3128]"
            >
              <span>{t("Ver todas las paradas", "Show all stops")}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
