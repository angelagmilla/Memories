"use client";

import { useMemo, useState } from "react";
import {
  BellPlus,
  BellRing,
  Clock,
  ExternalLink,
  FileText,
  Maximize2,
  MapPin,
  Pin,
  Plane,
  Plus,
  ReceiptText,
  Stamp,
  Ticket,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatLongDate, formatShortDate, getDayOffset } from "@/lib/dateUtils";
import { localizeWalletPassMeta, useLocale } from "@/lib/i18n";
import {
  WALLET_PASS_TYPES,
  getWalletPassMeta,
  isPdfAttachment,
  type TravelEntry,
  type TravelReminder,
  type TripKind,
  type WalletPass,
  type WalletPassType,
} from "@/types/travel";

interface WalletViewProps {
  passes: WalletPass[];
  entries: TravelEntry[];
  reminders: TravelReminder[];
  tripStartDate: string;
  tripKind?: TripKind;
  onAddPass: () => void;
  onViewPass: (pass: WalletPass) => void;
  onTogglePinPass: (passId: string) => void;
  onDeletePass: (passId: string) => void;
  onCreateReminderFromPass: (pass: WalletPass) => void;
  onOpenReminders: () => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
}

type WalletFilter = WalletPassType | "todos";

function PassIcon({
  type,
  className = "h-4 w-4",
}: {
  type: WalletPassType;
  className?: string;
}) {
  switch (type) {
    case "embarque":
      return <Plane className={className} aria-hidden="true" />;
    case "entrada":
      return <Ticket className={className} aria-hidden="true" />;
    case "reserva":
      return <ReceiptText className={className} aria-hidden="true" />;
  }
}

export function WalletView({
  passes,
  entries,
  reminders,
  tripStartDate,
  tripKind = "clasico",
  onAddPass,
  onViewPass,
  onTogglePinPass,
  onDeletePass,
  onCreateReminderFromPass,
  onOpenReminders,
  onJumpToTimeline,
}: WalletViewProps) {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<WalletFilter>("todos");

  const entryById = useMemo(() => {
    const map = new Map<string, TravelEntry>();
    for (const entry of entries) {
      map.set(entry.id, entry);
    }
    return map;
  }, [entries]);

  const pendingRemindersByPassId = useMemo(() => {
    const map = new Map<string, TravelReminder[]>();
    for (const reminder of reminders) {
      if (!reminder.linkedWalletPassId || reminder.status === "hecho") continue;
      const list = map.get(reminder.linkedWalletPassId);
      if (list) {
        list.push(reminder);
      } else {
        map.set(reminder.linkedWalletPassId, [reminder]);
      }
    }
    return map;
  }, [reminders]);

  const counts = useMemo(() => {
    const result: Record<WalletPassType, number> = {
      embarque: 0,
      entrada: 0,
      reserva: 0,
    };
    for (const pass of passes) {
      result[pass.type] += 1;
    }
    return result;
  }, [passes]);

  const groupedByDay = useMemo(() => {
    const filtered =
      filter === "todos" ? passes : passes.filter((pass) => pass.type === filter);

    const sorted = [...filtered].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      const timeA = a.time ?? "99:99";
      const timeB = b.time ?? "99:99";
      if (timeA !== timeB) return timeA.localeCompare(timeB);
      return a.createdAt.localeCompare(b.createdAt);
    });

    const map = new Map<string, WalletPass[]>();
    for (const pass of sorted) {
      const list = map.get(pass.date);
      if (list) {
        list.push(pass);
      } else {
        map.set(pass.date, [pass]);
      }
    }

    return Array.from(map.entries()).map(([date, dayPasses]) => ({
      date,
      dayNumber: getDayOffset(tripStartDate, date),
      heading: formatLongDate(date, locale),
      shortDate: formatShortDate(date, locale),
      passes: dayPasses,
    }));
  }, [passes, filter, tripStartDate, locale]);

  return (
    <section aria-label="Wallet de pases y reservas" className="space-y-6">
      {/* Encabezado tipo tarjetero vintage de viaje */}
      <div className="paper-kraft relative overflow-hidden rounded-2xl border border-[#CEBA9E] p-4 shadow-sm sm:p-5">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#2B5B78]/45"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2B5B78] text-[#FFFDF8] shadow-xs">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {tripKind === "baby_trip"
                  ? t(
                      "Wallet de citas, volantes y reservas",
                      "Checkups, ultrasound slips & bookings Wallet",
                    )
                  : tripKind === "reto_personal"
                    ? t(
                        "Wallet de dorsales, credenciales y refugios",
                        "Race bibs, credentials & huts Wallet",
                      )
                    : t("Wallet de viaje sin conexión", "Offline travel Wallet")}
              </h2>
              <p className="text-xs text-[#5E4E41] sm:text-sm">
                {tripKind === "baby_trip"
                  ? t(
                      "Volantes de ecografías, citas médicas, sesiones y reservas listos en pantalla grande y enlazados al álbum.",
                      "Ultrasound slips, checkups, sessions, and bookings ready full-screen and linked to the album.",
                    )
                  : tripKind === "reto_personal"
                    ? t(
                        "Dorsales, credenciales de etapa, inscripciones y reservas de refugio accesibles sin cobertura y enlazados a tu bitácora.",
                        "Race bibs, stage passes, registrations, and hut bookings available offline and linked to your logbook.",
                      )
                    : t(
                        "Tarjetas de embarque, entradas y reservas listas para mostrar en pantalla grande, con recordatorios de pago y enlace al álbum.",
                        "Boarding passes, tickets, and bookings ready full-screen with payment reminders and album links.",
                      )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onAddPass}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#1E4760] bg-[#2B5B78] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#224A63]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t("Añadir pase", "Add pass")}</span>
          </button>
        </div>

        {/* Filtros táctiles por tipo de documento */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilter("todos")}
            aria-pressed={filter === "todos"}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              filter === "todos"
                ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8]"
                : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
            }`}
          >
            {t("Todos", "All")} ({passes.length})
          </button>

          {WALLET_PASS_TYPES.map((rawItem) => {
            const item = localizeWalletPassMeta(
              getWalletPassMeta(rawItem.id, tripKind),
              tripKind,
              locale,
            );
            const selected = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                aria-pressed={selected}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  selected
                    ? item.activeChipClasses
                    : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                }`}
              >
                <PassIcon type={item.id} className="h-3.5 w-3.5" />
                <span>{item.shortLabel}</span>
                <span
                  className={`font-stamp rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    selected ? "bg-white/20 text-white" : "bg-[#EFE6D7] text-[#665447]"
                  }`}
                >
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pases agrupados por día de viaje */}
      {groupedByDay.length > 0 ? (
        <div className="space-y-8">
          {groupedByDay.map((group) => (
            <div key={group.date} className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="album-day-tab inline-flex items-center gap-2 bg-[#2B5B78] px-3.5 py-1.5 text-[#FFFDF8]">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#F3EADC]"
                  />
                  <span className="font-stamp text-xs font-bold uppercase tracking-wider">
                    {group.dayNumber > 0
                      ? `${t("Día", "Day")} ${group.dayNumber}`
                      : t("Viaje", "Trip")}
                  </span>
                </span>
                <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
                  {group.heading}
                </h3>
                <div
                  aria-hidden="true"
                  className="hidden h-px flex-1 border-t-2 border-dashed border-[#CDBBA3] sm:block"
                />
                <button
                  type="button"
                  onClick={() => onJumpToTimeline(group.date)}
                  className="ml-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-dashed border-[#C7B299] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#5C4A3D] hover:border-[#B85334] hover:text-[#B85334] sm:ml-0"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("Ver día en diario", "View day in diary")}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.passes.map((pass) => {
                  const meta = localizeWalletPassMeta(
                    getWalletPassMeta(pass.type, tripKind),
                    tripKind,
                    locale,
                  );
                  const linkedEntry = pass.linkedEntryId
                    ? entryById.get(pass.linkedEntryId)
                    : undefined;
                  const pendingReminders =
                    pendingRemindersByPassId.get(pass.id) ?? [];

                  return (
                    <article
                      key={pass.id}
                      className={`relative flex flex-col overflow-hidden rounded-2xl border ${meta.cardClasses}`}
                    >
                      {pass.type === "embarque" && (
                        <div aria-hidden="true" className="airmail-bar h-1.5 w-full" />
                      )}

                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        {/* Cabecera de la tarjeta */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1 text-xs font-semibold ${meta.badgeClasses}`}
                            >
                              <PassIcon type={pass.type} className="h-3.5 w-3.5" />
                              {meta.shortLabel}
                            </span>
                            {pass.time && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-[#473A30]">
                                <Clock className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                                {pass.time}
                              </span>
                            )}
                            {pass.pinned && (
                              <span className="font-stamp inline-flex items-center gap-1 rounded-full bg-[#2B5B78] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                <Pin className="h-3 w-3" aria-hidden="true" />
                                Anclado
                              </span>
                            )}
                            {pendingReminders.length > 0 && (
                              <button
                                type="button"
                                onClick={onOpenReminders}
                                className="inline-flex items-center gap-1 rounded-full border border-[#D9A958] bg-[#FEF6DF] px-2.5 py-0.5 text-[11px] font-bold text-[#7A4710] hover:bg-[#FBE8B7]"
                              >
                                <BellRing className="h-3 w-3" aria-hidden="true" />
                                <span>
                                  {pendingReminders.length}{" "}
                                  {pendingReminders.length === 1 ? "aviso" : "avisos"}
                                </span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onTogglePinPass(pass.id)}
                              aria-pressed={Boolean(pass.pinned)}
                              aria-label={
                                pass.pinned
                                  ? `Desanclar pase ${pass.title}`
                                  : `Anclar pase ${pass.title} en acceso rápido`
                              }
                              title={
                                pass.pinned
                                  ? "Quitar del acceso rápido"
                                  : "Anclar en acceso rápido"
                              }
                              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors ${
                                pass.pinned
                                  ? "bg-[#2B5B78] text-white hover:bg-[#204861]"
                                  : "text-[#6D5B4E] hover:bg-white/80 hover:text-[#2B5B78]"
                              }`}
                            >
                              <Pin className="h-4 w-4" aria-hidden="true" />
                            </button>

                            <button
                              type="button"
                              onClick={() => onDeletePass(pass.id)}
                              aria-label={`Eliminar pase ${pass.title}`}
                              title="Eliminar pase"
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#8A7769] transition-colors hover:bg-white/80 hover:text-rose-700"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {/* Título y código destacado */}
                        <h4 className="font-editorial mt-2.5 text-lg font-bold leading-snug text-[#241B15]">
                          {pass.title}
                        </h4>

                        {pass.location && (
                          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#4A3D33] sm:text-sm">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-[#B85334]"
                              aria-hidden="true"
                            />
                            <span>{pass.location}</span>
                          </p>
                        )}

                        {pass.bookingCode && (
                          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-dashed border-[#BFA98E] bg-[#FFFDF9] px-3 py-2">
                            <span className="font-stamp text-[10px] font-bold uppercase tracking-widest text-[#7A6859]">
                              Código
                            </span>
                            <span className="font-stamp inline-flex items-center gap-1.5 text-sm font-extrabold tracking-widest text-[#241B15]">
                              <Stamp className="h-3.5 w-3.5 text-[#2B5B78]" aria-hidden="true" />
                              {pass.bookingCode}
                            </span>
                          </div>
                        )}

                        {/* Miniatura clicable de la captura o documento PDF */}
                        {pass.attachmentUrl && (
                          <button
                            type="button"
                            onClick={() => onViewPass(pass)}
                            className="group/thumb mt-3 overflow-hidden rounded-xl border border-[#D8C9B4] bg-white p-2 text-left transition-shadow hover:shadow-md"
                          >
                            {isPdfAttachment(
                              pass.attachmentUrl,
                              pass.attachmentMimeType,
                            ) ? (
                              <div className="flex items-center gap-3 rounded-lg border border-dashed border-[#B7C7D2] bg-[#F4F8FB] px-3 py-3">
                                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B5B78] text-white">
                                  <FileText className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-bold text-[#1E445D] sm:text-sm">
                                    {pass.attachmentFileName || "Documento PDF adjunto"}
                                  </p>
                                  <p className="text-[11px] text-[#546E80]">
                                    PDF local · Toca para previsualizar, abrir o descargar
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <img
                                src={pass.attachmentUrl}
                                alt={`Vista previa de ${pass.title}`}
                                loading="lazy"
                                className="aspect-[16/9] w-full rounded-lg object-cover transition-transform duration-200 group-hover/thumb:scale-[1.01]"
                              />
                            )}
                          </button>
                        )}

                        {pass.notes && (
                          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#4E4036] sm:text-sm">
                            {pass.notes}
                          </p>
                        )}

                        {/* Acciones táctiles: Mostrar en grande + Crear recordatorio + Enlace al diario */}
                        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dashed border-[#CDBBA3] pt-4">
                          <button
                            type="button"
                            onClick={() => onViewPass(pass)}
                            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#2B211B] px-3.5 text-xs font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#3F3128]"
                          >
                            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Ver en grande</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onCreateReminderFromPass(pass)}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#D9A958] bg-[#FEF6DF] px-3 text-xs font-semibold text-[#6E3F10] transition-colors hover:bg-[#FBE8B7]"
                            title="Programar recordatorio de pago o reserva para este pase"
                          >
                            <BellPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Aviso</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              onJumpToTimeline(pass.date, linkedEntry?.id)
                            }
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#C7B398] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#4E3F34] transition-colors hover:bg-[#F3EADC]"
                            title={
                              linkedEntry
                                ? `Ir al recuerdo: ${linkedEntry.title}`
                                : `Ir al Día ${group.dayNumber}`
                            }
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-[#B85334]" aria-hidden="true" />
                            <span>
                              {linkedEntry ? "Diario" : `Día ${group.dayNumber}`}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="paper-sheet rounded-3xl border border-dashed border-[#C9B79F] p-8 text-center">
          <p className="font-editorial text-lg font-bold text-[#3A2D24]">
            No hay pases guardados en esta sección
          </p>
          <p className="mt-1 text-sm text-[#68574A]">
            Añade tarjetas de embarque, entradas o capturas de reservas para tenerlas a mano sin conexión.
          </p>
          <button
            type="button"
            onClick={onAddPass}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2B5B78] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#224A63]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Guardar primer pase</span>
          </button>
        </div>
      )}
    </section>
  );
}
