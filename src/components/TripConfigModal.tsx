"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Baby, Compass, Mountain, Sparkles, Users, X } from "lucide-react";
import { localizeTripKindMeta, useLocale } from "@/lib/i18n";
import {
  TRIP_KINDS,
  getTripKindMeta,
  type Trip,
  type TripFormInput,
  type TripKind,
} from "@/types/travel";

interface TripConfigModalProps {
  isOpen: boolean;
  mode: "create" | "edit";
  initialTrip?: Trip | null;
  onClose: () => void;
  onSubmit: (input: TripFormInput) => void;
}

export function TripConfigModal({
  isOpen,
  mode,
  initialTrip,
  onClose,
  onSubmit,
}: TripConfigModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [kind, setKind] = useState<TripKind>("clasico");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("2026-06-19");
  const [endDate, setEndDate] = useState("2026-06-21");
  const [travelers, setTravelers] = useState("");
  const [useSampleTemplate, setUseSampleTemplate] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (mode === "edit" && initialTrip) {
      setKind(initialTrip.kind);
      setTitle(initialTrip.title);
      setSubtitle(initialTrip.subtitle);
      setDestination(initialTrip.destination);
      setStartDate(initialTrip.startDate);
      setEndDate(initialTrip.endDate);
      setTravelers(initialTrip.travelers);
      setUseSampleTemplate(false);
    } else {
      setKind("reto_personal");
      setTitle("");
      setSubtitle("");
      setDestination("");
      setStartDate("2026-06-19");
      setEndDate("2026-06-21");
      setTravelers("");
      setUseSampleTemplate(true);
    }
    setErrorMessage(null);
  }, [isOpen, mode, initialTrip]);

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

  const kindMeta = localizeTripKindMeta(getTripKindMeta(kind), locale);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage("Escribe un nombre para este cuaderno.");
      return;
    }
    if (!startDate || !endDate) {
      setErrorMessage("Indica las fechas de inicio y fin aproximadas.");
      return;
    }

    const defaultSubtitle =
      kind === "baby_trip"
        ? "Cuaderno personal desde el embarazo hasta los grandes hitos del bebé"
        : kind === "reto_personal"
          ? "Bitácora de etapas, logros, avituallamientos y meta superada"
          : kind === "quedada"
            ? "Encuentro entre amigos con reparto de compras, fotos y cancionero"
            : "Álbum de recuerdos, reservas y pequeños momentos del viaje";

    const defaultDestination =
      kind === "baby_trip"
        ? "Del embarazo al primer año"
        : kind === "reto_personal"
          ? "Ruta o meta personal"
          : kind === "quedada"
            ? "Lugar del encuentro"
            : "Destino por definir";

    const defaultTravelers =
      kind === "baby_trip"
        ? "Familia"
        : kind === "reto_personal"
          ? "Reto personal"
          : kind === "quedada"
            ? "Grupo de amigos"
            : "Viajeros";

    onSubmit({
      kind,
      title: cleanTitle,
      subtitle: subtitle.trim() || defaultSubtitle,
      destination: destination.trim() || defaultDestination,
      startDate,
      endDate: endDate < startDate ? startDate : endDate,
      travelers: travelers.trim() || defaultTravelers,
      useSampleTemplate: mode === "create" ? useSampleTemplate : false,
    });

    onClose();
  };

  const tapeClass =
    kind === "baby_trip"
      ? "bg-[#9E6B84]/55"
      : kind === "reto_personal"
        ? "bg-[#4B7B5D]/55"
        : kind === "quedada"
          ? "bg-[#C97B3D]/60"
          : "bg-[#D8B26E]/65";

  const submitBtnClass =
    kind === "baby_trip"
      ? "border-[#5D3248] bg-[#73425B] hover:bg-[#5F354B]"
      : kind === "reto_personal"
        ? "border-[#254B35] bg-[#2F5E43] hover:bg-[#244A34]"
        : kind === "quedada"
          ? "border-[#8E3C20] bg-[#A64B2A] hover:bg-[#8E3C20]"
          : "border-[#9B4125] bg-[#B85334] hover:bg-[#A1462A]";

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
      <div className="safe-bottom paper-sheet relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className={`washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] ${tapeClass}`}
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div>
            <h2
              id={titleId}
              className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
            >
              {mode === "edit"
                ? t("Configurar cuaderno", "Notebook settings")
                : t("Crear nuevo cuaderno", "Create new notebook")}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
              {t(
                "Elige entre viaje clásico, Baby trip, retos personales o quedadas con amigos.",
                "Choose between Classic trip, Baby trip, Personal challenge, or Friends meetup.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar configuración del viaje", "Close notebook settings")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Selector táctil de 4 tipos de cuaderno */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {t("Tipo de cuaderno", "Notebook type")}
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TRIP_KINDS.map((rawItem) => {
                const item = localizeTripKindMeta(rawItem, locale);
                const selected = item.id === kind;
                const isBaby = item.id === "baby_trip";
                const isChallenge = item.id === "reto_personal";
                const isMeetup = item.id === "quedada";

                const selectedStyles = isBaby
                  ? "border-[#73425B] bg-[#F8EFF3] text-[#3F2030] shadow-xs ring-2 ring-[#73425B]/25"
                  : isChallenge
                    ? "border-[#2F5E43] bg-[#EDF6EE] text-[#1F422D] shadow-xs ring-2 ring-[#2F5E43]/25"
                    : isMeetup
                      ? "border-[#A64B2A] bg-[#FBECE2] text-[#4E2212] shadow-xs ring-2 ring-[#A64B2A]/25"
                      : "border-[#B85334] bg-[#FCEEE8] text-[#4E2316] shadow-xs ring-2 ring-[#B85334]/25";

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setKind(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[78px] flex-col items-start justify-between rounded-2xl border p-3 text-left transition-all ${
                      selected
                        ? selectedStyles
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#F6EFE2]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                      {isBaby ? (
                        <Baby className="h-4 w-4 shrink-0 text-[#73425B]" aria-hidden="true" />
                      ) : isChallenge ? (
                        <Mountain className="h-4 w-4 shrink-0 text-[#2F5E43]" aria-hidden="true" />
                      ) : isMeetup ? (
                        <Users className="h-4 w-4 shrink-0 text-[#A64B2A]" aria-hidden="true" />
                      ) : (
                        <Compass className="h-4 w-4 shrink-0 text-[#B85334]" aria-hidden="true" />
                      )}
                      <span>{item.shortLabel}</span>
                    </span>
                    <span className="mt-1 text-[11px] leading-snug opacity-85">
                      {isBaby
                        ? t(
                            "Embarazo, ecografías e hitos del bebé",
                            "Pregnancy, ultrasounds & baby milestones",
                          )
                        : isChallenge
                          ? t(
                              "Rutas, travesías, etapas y metas",
                              "Trails, treks, stages & goals",
                            )
                          : isMeetup
                            ? t(
                                "Reuniones, quién compra qué y cancionero",
                                "Hangouts, shopping split & songbook",
                              )
                            : t(
                                "Destinos, vuelos, estancias y visitas",
                                "Destinations, flights, stays & sights",
                              )}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Título */}
          <div>
            <label
              htmlFor="trip-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Nombre del cuaderno *", "Notebook name *")}
            </label>
            <input
              id="trip-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={kindMeta.titlePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
            />
          </div>

          {/* Subtítulo */}
          <div>
            <label
              htmlFor="trip-subtitle"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Subtítulo o lema
            </label>
            <input
              id="trip-subtitle"
              type="text"
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              placeholder={kindMeta.subtitlePlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
            />
          </div>

          {/* Destino/Meta y Viajeros/Participantes */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trip-destination"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {kindMeta.destinationLabel}
              </label>
              <input
                id="trip-destination"
                type="text"
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder={kindMeta.destinationPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>

            <div>
              <label
                htmlFor="trip-travelers"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {kindMeta.travelersLabel}
              </label>
              <input
                id="trip-travelers"
                type="text"
                value={travelers}
                onChange={(event) => setTravelers(event.target.value)}
                placeholder={kindMeta.travelersPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>
          </div>

          {/* Fechas */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trip-start"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {kind === "baby_trip"
                  ? "Fecha de inicio / embarazo *"
                  : kind === "reto_personal"
                    ? "Fecha inicio del reto *"
                    : kind === "quedada"
                      ? "Fecha inicio quedada *"
                      : "Fecha inicio *"}
              </label>
              <input
                id="trip-start"
                type="date"
                required
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>

            <div>
              <label
                htmlFor="trip-end"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {kind === "baby_trip"
                  ? "Horizonte / fecha fin *"
                  : kind === "reto_personal"
                    ? "Fecha objetivo / meta *"
                    : "Fecha fin *"}
              </label>
              <input
                id="trip-end"
                type="date"
                required
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20"
              />
            </div>
          </div>

          {/* Opción de plantilla inicial al crear */}
          {mode === "create" && (
            <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-2xl border border-dashed border-[#CDBBA3] bg-[#FAF4E8] p-3.5 text-xs text-[#4F4035]">
              <input
                type="checkbox"
                checked={useSampleTemplate}
                onChange={(event) => setUseSampleTemplate(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#2F5E43]"
              />
              <span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#2B211B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#B4691E]" aria-hidden="true" />
                  Empezar con una plantilla sugerida
                </span>
                <span className="mt-0.5 block text-[#6A584A]">
                  {kind === "baby_trip"
                    ? "Incluye hitos iniciales de ejemplo (ecografía, nota, volante en Wallet y aviso) para personalizar."
                    : kind === "reto_personal"
                      ? "Incluye etapa inicial, dorsal/credencial de ejemplo en la Wallet y recordatorio de preparativos."
                      : kind === "quedada"
                        ? "Incluye punto de encuentro, reserva en Wallet, lista inicial de compras y una canción de ejemplo."
                        : "Incluye un esquema inicial con primer recuerdo, pase de ejemplo y recordatorio."}
                </span>
              </span>
            </label>
          )}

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
              className={`min-h-[46px] rounded-xl border px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors active:scale-[0.99] ${submitBtnClass}`}
            >
              {mode === "edit"
                ? t("Guardar configuración", "Save settings")
                : t("Crear cuaderno", "Create notebook")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
