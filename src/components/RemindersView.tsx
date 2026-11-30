"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  ExternalLink,
  Pencil,
  Pin,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatLongDate, getDayOffset } from "@/lib/dateUtils";
import { localizeReminderTypeMeta, useLocale, type AppLocale } from "@/lib/i18n";
import {
  evaluateReminderTiming,
  formatRelativeReminderTime,
  type DeviceNotificationPermission,
} from "@/lib/localNotifications";
import {
  getReminderTypeMeta,
  type ReminderTimingState,
  type ReminderType,
  type TravelEntry,
  type TravelReminder,
  type WalletPass,
} from "@/types/travel";

interface RemindersViewProps {
  reminders: TravelReminder[];
  walletPasses: WalletPass[];
  entries: TravelEntry[];
  tripStartDate: string;
  nowMs: number | null;
  notificationPermission: DeviceNotificationPermission;
  onRequestNotifications: () => void;
  onCreateReminder: () => void;
  onEditReminder: (reminder: TravelReminder) => void;
  onToggleStatus: (reminderId: string) => void;
  onTogglePinReminder: (reminderId: string) => void;
  onDeleteReminder: (reminderId: string) => void;
  onOpenWalletPass: (pass: WalletPass) => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
}

type ReminderFilter = "todos" | "vencido" | "proximo" | "pendiente" | "hecho";

function TypeIcon({
  type,
  className = "h-3.5 w-3.5",
}: {
  type: ReminderType;
  className?: string;
}) {
  switch (type) {
    case "pago":
      return <CreditCard className={className} aria-hidden="true" />;
    case "reserva":
      return <CalendarClock className={className} aria-hidden="true" />;
    case "pago_reserva":
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

function getTimingVisual(
  state: ReminderTimingState,
  locale: AppLocale,
): {
  label: string;
  cardClasses: string;
  pillClasses: string;
  barClasses: string;
} {
  const en = locale === "en";
  switch (state) {
    case "vencido":
      return {
        label: en ? "OVERDUE" : "VENCIDO",
        cardClasses:
          "border-[#D98A7A] bg-[#FDECE8] shadow-[0_4px_12px_rgba(166,58,38,0.12)]",
        pillClasses: "border-[#C45943] bg-[#C45943] text-white",
        barClasses: "bg-[#C45943]",
      };
    case "proximo":
      return {
        label: en ? "UPCOMING" : "PRÓXIMO",
        cardClasses:
          "border-[#DEB35F] bg-[#FEF6DF] shadow-[0_4px_12px_rgba(170,112,22,0.12)]",
        pillClasses: "border-[#B4691E] bg-[#B4691E] text-white",
        barClasses: "bg-[#C98526]",
      };
    case "completado":
      return {
        label: en ? "DONE" : "HECHO",
        cardClasses:
          "border-[#A3C5AC] bg-[#EEF7F0] shadow-[0_2px_8px_rgba(44,82,58,0.08)]",
        pillClasses: "border-[#3C6C50] bg-[#3C6C50] text-white",
        barClasses: "bg-[#3C6C50]",
      };
    case "programado":
      return {
        label: en ? "PENDING" : "PENDIENTE",
        cardClasses:
          "border-[#D3C2AA] bg-[#FAF4E8] shadow-[0_3px_10px_rgba(88,66,44,0.09)]",
        pillClasses: "border-[#7A6654] bg-[#7A6654] text-white",
        barClasses: "bg-[#8A735D]",
      };
  }
}

export function RemindersView({
  reminders,
  walletPasses,
  entries,
  tripStartDate,
  nowMs,
  notificationPermission,
  onRequestNotifications,
  onCreateReminder,
  onEditReminder,
  onToggleStatus,
  onTogglePinReminder,
  onDeleteReminder,
  onOpenWalletPass,
  onJumpToTimeline,
}: RemindersViewProps) {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<ReminderFilter>("todos");

  const passById = useMemo(() => {
    const map = new Map<string, WalletPass>();
    for (const pass of walletPasses) {
      map.set(pass.id, pass);
    }
    return map;
  }, [walletPasses]);

  const entryById = useMemo(() => {
    const map = new Map<string, TravelEntry>();
    for (const entry of entries) {
      map.set(entry.id, entry);
    }
    return map;
  }, [entries]);

  const evaluated = useMemo(() => {
    const orderWeight: Record<ReminderTimingState, number> = {
      vencido: 0,
      proximo: 1,
      programado: 2,
      completado: 3,
    };

    return reminders
      .map((reminder) => ({
        reminder,
        timing: evaluateReminderTiming(reminder, nowMs),
      }))
      .sort((a, b) => {
        if (a.reminder.status !== b.reminder.status) {
          return a.reminder.status === "pendiente" ? -1 : 1;
        }
        if (Boolean(a.reminder.pinned) !== Boolean(b.reminder.pinned)) {
          return a.reminder.pinned ? -1 : 1;
        }
        if (orderWeight[a.timing] !== orderWeight[b.timing]) {
          return orderWeight[a.timing] - orderWeight[b.timing];
        }
        const dtA = `${a.reminder.remindDate}T${a.reminder.remindTime}`;
        const dtB = `${b.reminder.remindDate}T${b.reminder.remindTime}`;
        return dtA.localeCompare(dtB);
      });
  }, [reminders, nowMs]);

  const summary = useMemo(() => {
    let overdue = 0;
    let upcoming = 0;
    let pending = 0;
    let done = 0;
    for (const item of evaluated) {
      if (item.timing === "vencido") overdue += 1;
      if (item.timing === "proximo") upcoming += 1;
      if (item.reminder.status === "pendiente") pending += 1;
      if (item.reminder.status === "hecho") done += 1;
    }
    return { overdue, upcoming, pending, done };
  }, [evaluated]);

  const visibleItems = useMemo(() => {
    switch (filter) {
      case "vencido":
        return evaluated.filter((item) => item.timing === "vencido");
      case "proximo":
        return evaluated.filter((item) => item.timing === "proximo");
      case "pendiente":
        return evaluated.filter((item) => item.reminder.status === "pendiente");
      case "hecho":
        return evaluated.filter((item) => item.reminder.status === "hecho");
      default:
        return evaluated;
    }
  }, [evaluated, filter]);

  return (
    <section aria-label="Recordatorios de pagos y reservas" className="space-y-6">
      {/* Panel superior en cartulina kraft */}
      <div className="paper-kraft relative overflow-hidden rounded-2xl border border-[#CEBA9E] p-4 shadow-sm sm:p-5">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#C6862E]/55"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B4691E] text-[#FFFDF8] shadow-xs">
              <BellRing className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#2B211B] sm:text-xl">
                {t(
                  "Recordatorios de pagos y reservas",
                  "Payment & booking reminders",
                )}
              </h2>
              <p className="text-xs text-[#5E4E41] sm:text-sm">
                {t(
                  "Controla pagos previos, check-ins y fechas límite en local, vinculados a tu Wallet y a cada jornada del álbum.",
                  "Track advance payments, check-ins, and deadlines locally, linked to your Wallet and album days.",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCreateReminder}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#945415] bg-[#B4691E] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#9C5917]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t("Nuevo recordatorio", "New reminder")}</span>
          </button>
        </div>

        {/* Estado de notificaciones locales en dispositivo (sin servicios de pago) */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-dashed border-[#C7B398] bg-[#FFFDF8]/85 px-3.5 py-2.5 text-xs text-[#4F4035]">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 shrink-0 text-[#B4691E]" aria-hidden="true" />
            <span>
              {notificationPermission === "granted" &&
                t(
                  "Avisos locales del dispositivo activos (y preparados para Capacitor en Android/iOS).",
                  "Local device alerts enabled (and Capacitor-ready for Android/iOS).",
                )}
              {notificationPermission === "default" &&
                t(
                  "Avisos visuales activos en la app. Puedes activar también avisos locales del navegador/dispositivo.",
                  "In-app visual alerts are active. You can also enable local browser/device notifications.",
                )}
              {notificationPermission === "denied" &&
                t(
                  "Notificaciones del navegador bloqueadas; seguirás viendo los avisos visuales dentro de la app.",
                  "Browser notifications are blocked; in-app visual alerts remain active.",
                )}
              {notificationPermission === "unsupported" &&
                t(
                  "Avisos visuales activos dentro de la app (base preparada para notificaciones locales en Capacitor).",
                  "In-app visual alerts active (ready for Capacitor local notifications).",
                )}
            </span>
          </div>

          {notificationPermission === "default" && (
            <button
              type="button"
              onClick={onRequestNotifications}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-[#C6862E] bg-[#FEF6DF] px-3 text-xs font-semibold text-[#6E3F10] transition-colors hover:bg-[#FBE8B7]"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("Activar avisos locales", "Enable local alerts")}</span>
            </button>
          )}
        </div>

        {/* Filtros táctiles por estado */}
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
            {t("Todos", "All")} ({reminders.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter("vencido")}
            aria-pressed={filter === "vencido"}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              filter === "vencido"
                ? "border-[#A8432E] bg-[#C45943] text-white"
                : "border-[#DFADA2] bg-[#FFFDF8] text-[#8E3524] hover:bg-[#FDECE8]"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Vencidos", "Overdue")} ({summary.overdue})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("proximo")}
            aria-pressed={filter === "proximo"}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              filter === "proximo"
                ? "border-[#945415] bg-[#B4691E] text-white"
                : "border-[#E1BD7A] bg-[#FFFDF8] text-[#7D4B12] hover:bg-[#FEF6DF]"
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Próximos", "Upcoming")} ({summary.upcoming})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilter("pendiente")}
            aria-pressed={filter === "pendiente"}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              filter === "pendiente"
                ? "border-[#635142] bg-[#7A6654] text-white"
                : "border-[#D4C4AE] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
            }`}
          >
            {t("Pendientes", "Pending")} ({summary.pending})
          </button>

          <button
            type="button"
            onClick={() => setFilter("hecho")}
            aria-pressed={filter === "hecho"}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              filter === "hecho"
                ? "border-[#2C573E] bg-[#3C6C50] text-white"
                : "border-[#A5C6AE] bg-[#FFFDF8] text-[#28523A] hover:bg-[#EEF7F0]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {t("Hechos", "Done")} ({summary.done})
            </span>
          </button>
        </div>
      </div>

      {/* Lista de recordatorios */}
      {visibleItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleItems.map(({ reminder, timing }) => {
            const typeMeta = localizeReminderTypeMeta(
              getReminderTypeMeta(reminder.type),
              locale,
            );
            const visual = getTimingVisual(timing, locale);
            const relativeText =
              reminder.status === "pendiente"
                ? formatRelativeReminderTime(
                    reminder.remindDate,
                    reminder.remindTime,
                    nowMs,
                  )
                : null;
            const linkedPass = reminder.linkedWalletPassId
              ? passById.get(reminder.linkedWalletPassId)
              : undefined;
            const linkedEntry = reminder.linkedEntryId
              ? entryById.get(reminder.linkedEntryId)
              : undefined;
            const tripDayNumber = reminder.linkedTripDate
              ? getDayOffset(tripStartDate, reminder.linkedTripDate)
              : null;

            return (
              <article
                key={reminder.id}
                className={`relative flex flex-col overflow-hidden rounded-2xl border transition-all ${visual.cardClasses}`}
              >
                <div aria-hidden="true" className={`h-1.5 w-full ${visual.barClasses}`} />

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  {/* Cabecera con estado temporal, motivo y acciones editar/eliminar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-stamp inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wider ${visual.pillClasses}`}
                      >
                        {visual.label}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-md border border-dashed px-2 py-0.5 text-xs font-semibold ${typeMeta.badgeClasses}`}
                      >
                        <TypeIcon type={reminder.type} />
                        {typeMeta.shortLabel}
                      </span>

                      {reminder.pinned && (
                        <span className="font-stamp inline-flex items-center gap-1 rounded-full bg-[#B4691E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          <Pin className="h-3 w-3" aria-hidden="true" />
                          {t("Anclado", "Pinned")}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onTogglePinReminder(reminder.id)}
                        aria-pressed={Boolean(reminder.pinned)}
                        aria-label={
                          reminder.pinned
                            ? `Desanclar aviso ${reminder.title}`
                            : `Anclar aviso urgente ${reminder.title}`
                        }
                        title={
                          reminder.pinned
                            ? "Quitar del acceso rápido"
                            : "Anclar aviso urgente"
                        }
                        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors ${
                          reminder.pinned
                            ? "bg-[#B4691E] text-white hover:bg-[#9C5917]"
                            : "text-[#6F5D4E] hover:bg-white/80 hover:text-[#B4691E]"
                        }`}
                      >
                        <Pin className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEditReminder(reminder)}
                        aria-label={`Editar recordatorio ${reminder.title}`}
                        title="Editar recordatorio"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#6F5D4E] transition-colors hover:bg-white/80 hover:text-[#2B211B]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReminder(reminder.id)}
                        aria-label={`Eliminar recordatorio ${reminder.title}`}
                        title="Eliminar recordatorio"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#8A7769] transition-colors hover:bg-white/80 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Título y mensaje */}
                  <h3
                    className={`font-editorial mt-2.5 text-lg font-bold leading-snug text-[#241B15] ${
                      reminder.status === "hecho" ? "line-through opacity-75" : ""
                    }`}
                  >
                    {reminder.title}
                  </h3>

                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#463930]">
                    {reminder.message}
                  </p>

                  {/* Fecha/hora exacta + cuenta relativa + importe/referencia */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C3AC] bg-[#FFFDF8] px-2.5 py-1 font-semibold text-[#3C2F26]">
                      <CalendarClock
                        className="h-3.5 w-3.5 text-[#B4691E]"
                        aria-hidden="true"
                      />
                      {formatLongDate(reminder.remindDate, locale)} · {reminder.remindTime}
                    </span>

                    {relativeText && (
                      <span
                        className={`font-stamp rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          timing === "vencido"
                            ? "bg-[#C45943]/15 text-[#9B3623]"
                            : timing === "proximo"
                              ? "bg-[#B4691E]/15 text-[#7C460E]"
                              : "bg-[#EFE6D7] text-[#5E4D3F]"
                        }`}
                      >
                        {relativeText}
                      </span>
                    )}

                    {reminder.amountOrRef && (
                      <span className="font-stamp rounded-lg border border-dashed border-[#C7B398] bg-[#FFFDF8] px-2.5 py-1 text-xs font-bold text-[#4A3A2E]">
                        {reminder.amountOrRef}
                      </span>
                    )}
                  </div>

                  {/* Enlaces a Wallet y al Diario */}
                  {(linkedPass || linkedEntry || reminder.linkedTripDate) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {linkedPass && (
                        <button
                          type="button"
                          onClick={() => onOpenWalletPass(linkedPass)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#8EB5CC] bg-[#EDF5F9] px-3 text-xs font-semibold text-[#1E445D] transition-colors hover:bg-[#DCEBF3]"
                        >
                          <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {t("Pase:", "Pass:")} {linkedPass.title}
                          </span>
                        </button>
                      )}

                      {(linkedEntry || reminder.linkedTripDate) && (
                        <button
                          type="button"
                          onClick={() =>
                            onJumpToTimeline(
                              linkedEntry?.date ??
                                reminder.linkedTripDate ??
                                tripStartDate,
                              linkedEntry?.id,
                            )
                          }
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#CDBBA3] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#544437] transition-colors hover:bg-[#EFE5D5]"
                        >
                          <ExternalLink
                            className="h-3.5 w-3.5 text-[#B85334]"
                            aria-hidden="true"
                          />
                          <span>
                            {linkedEntry
                              ? t("Ver en diario", "View in diary")
                              : tripDayNumber && tripDayNumber > 0
                                ? t(`Ir al Día ${tripDayNumber}`, `Go to Day ${tripDayNumber}`)
                                : t("Ir al diario", "Go to diary")}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Acción principal: marcar como hecho / pendiente */}
                  <div className="mt-auto border-t border-dashed border-[#CDBBA3] pt-4">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(reminder.id)}
                      className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
                        reminder.status === "hecho"
                          ? "border border-[#9BC0A4] bg-[#FFFDF8] text-[#2B573C] hover:bg-[#E4F1E7]"
                          : "bg-[#2B211B] text-[#FFFDF8] hover:bg-[#3F3128]"
                      }`}
                    >
                      {reminder.status === "hecho" ? (
                        <>
                          <Circle className="h-4 w-4" aria-hidden="true" />
                          <span>{t("Marcar como pendiente", "Mark as pending")}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t("Marcar como hecho", "Mark as done")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="paper-sheet rounded-3xl border border-dashed border-[#C9B79F] p-8 text-center">
          <p className="font-editorial text-lg font-bold text-[#3A2D24]">
            {t("No hay recordatorios en esta vista", "No reminders in this view")}
          </p>
          <p className="mt-1 text-sm text-[#68574A]">
            {t(
              "Crea avisos con fecha y hora para no olvidar ningún pago previo ni reserva pendiente.",
              "Create dated alerts so you never forget an advance payment or pending booking.",
            )}
          </p>
          <button
            type="button"
            onClick={onCreateReminder}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#B4691E] px-4 text-sm font-semibold text-white shadow-xs hover:bg-[#9C5917]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{t("Crear recordatorio", "Create reminder")}</span>
          </button>
        </div>
      )}
    </section>
  );
}
