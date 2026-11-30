"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { BellRing, CalendarClock, CreditCard, Sparkles, X } from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import { localizeReminderTypeMeta, useLocale } from "@/lib/i18n";
import {
  REMINDER_TYPES,
  getReminderTypeMeta,
  inferReminderTypeFromPass,
  type DayGroup,
  type NewReminderInput,
  type ReminderType,
  type TravelEntry,
  type TravelReminder,
  type WalletPass,
} from "@/types/travel";

interface AddReminderModalProps {
  isOpen: boolean;
  defaultDate: string;
  entries: TravelEntry[];
  walletPasses: WalletPass[];
  dayGroups: DayGroup[];
  editingReminder?: TravelReminder | null;
  prefillPass?: WalletPass | null;
  onClose: () => void;
  onSubmit: (input: NewReminderInput, editingId?: string) => void;
}

function ReminderTypeIcon({
  type,
  className = "h-4 w-4",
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

export function AddReminderModal({
  isOpen,
  defaultDate,
  entries,
  walletPasses,
  dayGroups,
  editingReminder,
  prefillPass,
  onClose,
  onSubmit,
}: AddReminderModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [type, setType] = useState<ReminderType>("pago");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [amountOrRef, setAmountOrRef] = useState("");
  const [remindDate, setRemindDate] = useState(defaultDate);
  const [remindTime, setRemindTime] = useState("10:00");
  const [linkedWalletPassId, setLinkedWalletPassId] = useState("");
  const [linkedEntryId, setLinkedEntryId] = useState("");
  const [linkedTripDate, setLinkedTripDate] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingReminder) {
      setType(editingReminder.type);
      setTitle(editingReminder.title);
      setMessage(editingReminder.message);
      setAmountOrRef(editingReminder.amountOrRef ?? "");
      setRemindDate(editingReminder.remindDate);
      setRemindTime(editingReminder.remindTime);
      setLinkedWalletPassId(editingReminder.linkedWalletPassId ?? "");
      setLinkedEntryId(editingReminder.linkedEntryId ?? "");
      setLinkedTripDate(editingReminder.linkedTripDate ?? "");
    } else if (prefillPass) {
      setType(inferReminderTypeFromPass(prefillPass.type));
      setTitle(
        prefillPass.type === "reserva"
          ? `Confirmar pago o check-in: ${prefillPass.title}`
          : `Revisar pase: ${prefillPass.title}`,
      );
      setMessage(
        prefillPass.notes ??
          "Comprobar confirmación, pago previo y captura disponible sin conexión.",
      );
      setAmountOrRef(prefillPass.bookingCode ?? "");
      setRemindDate(prefillPass.date);
      setRemindTime(prefillPass.time ?? "10:00");
      setLinkedWalletPassId(prefillPass.id);
      setLinkedEntryId(prefillPass.linkedEntryId ?? "");
      setLinkedTripDate(prefillPass.date);
    } else {
      setType("pago");
      setTitle("");
      setMessage("");
      setAmountOrRef("");
      setRemindDate(defaultDate);
      setRemindTime("10:00");
      setLinkedWalletPassId("");
      setLinkedEntryId("");
      setLinkedTripDate("");
    }
    setErrorMessage(null);
  }, [isOpen, defaultDate, editingReminder, prefillPass]);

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

  const activeMeta = localizeReminderTypeMeta(getReminderTypeMeta(type), locale);
  const isEditing = Boolean(editingReminder);

  const handlePassSelect = (passId: string) => {
    setLinkedWalletPassId(passId);
    const found = walletPasses.find((item) => item.id === passId);
    if (!found) return;
    if (!amountOrRef.trim() && found.bookingCode) {
      setAmountOrRef(found.bookingCode);
    }
    if (!linkedEntryId && found.linkedEntryId) {
      setLinkedEntryId(found.linkedEntryId);
    }
    if (!linkedTripDate) {
      setLinkedTripDate(found.date);
    }
  };

  const handleEntrySelect = (entryId: string) => {
    setLinkedEntryId(entryId);
    const found = entries.find((item) => item.id === entryId);
    if (!found) return;
    if (!linkedTripDate) {
      setLinkedTripDate(found.date);
    }
    if (!amountOrRef.trim() && found.bookingCode) {
      setAmountOrRef(found.bookingCode);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (!cleanTitle) {
      setErrorMessage(
        t(
          "Escribe un título breve para este recordatorio.",
          "Write a short title for this reminder.",
        ),
      );
      return;
    }
    if (!cleanMessage) {
      setErrorMessage(
        t(
          "Añade un mensaje o nota personalizada para saber qué hacer.",
          "Add a message or custom note so you know what to do.",
        ),
      );
      return;
    }
    if (!remindDate || !remindTime) {
      setErrorMessage(
        t(
          "Indica la fecha y la hora exacta del aviso.",
          "Enter the exact date and time for the alert.",
        ),
      );
      return;
    }

    onSubmit(
      {
        type,
        title: cleanTitle,
        message: cleanMessage,
        amountOrRef: amountOrRef.trim() || undefined,
        remindDate,
        remindTime,
        linkedWalletPassId: linkedWalletPassId || undefined,
        linkedEntryId: linkedEntryId || undefined,
        linkedTripDate: linkedTripDate || undefined,
      },
      editingReminder?.id,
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
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] bg-[#C6862E]/55"
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B4691E] text-[#FFFDF8]">
              <BellRing className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
              >
                {isEditing
                  ? t("Editar recordatorio", "Edit reminder")
                  : t("Nuevo recordatorio de viaje", "New notebook reminder")}
              </h2>
              <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
                {t(
                  "Programa un aviso local para pagos previos o reservas pendientes.",
                  "Schedule a local alert for advance payments or pending bookings.",
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de recordatorio"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Motivo / tipo */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {t("Motivo del recordatorio", "Reminder type")}
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {REMINDER_TYPES.map((rawItem) => {
                const item = localizeReminderTypeMeta(rawItem, locale);
                const selected = item.id === type;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all ${
                      selected
                        ? item.activeChipClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:border-[#BFA88E] hover:bg-[#F6EFE2]"
                    }`}
                  >
                    <ReminderTypeIcon type={item.id} className="h-4 w-4" />
                    <span>{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Título */}
          <div>
            <label
              htmlFor="reminder-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Título del aviso *", "Reminder title *")}
            </label>
            <input
              id="reminder-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={activeMeta.placeholderTitle}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
            />
          </div>

          {/* Mensaje o nota personalizada */}
          <div>
            <label
              htmlFor="reminder-message"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Mensaje o nota personalizada *", "Message or custom note *")}
            </label>
            <textarea
              id="reminder-message"
              rows={2}
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={activeMeta.placeholderMessage}
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
            />
          </div>

          {/* Fecha y hora exacta del aviso */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reminder-date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Fecha del aviso *", "Alert date *")}
              </label>
              <input
                id="reminder-date"
                type="date"
                required
                value={remindDate}
                onChange={(event) => setRemindDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
              />
            </div>

            <div>
              <label
                htmlFor="reminder-time"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Hora exacta *", "Exact time *")}
              </label>
              <input
                id="reminder-time"
                type="time"
                required
                value={remindTime}
                onChange={(event) => setRemindTime(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
              />
            </div>
          </div>

          {/* Importe o referencia opcional */}
          <div>
            <label
              htmlFor="reminder-amount"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Importe o referencia (opcional)", "Amount or reference (optional)")}
            </label>
            <input
              id="reminder-amount"
              type="text"
              value={amountOrRef}
              onChange={(event) => setAmountOrRef(event.target.value)}
              placeholder={t("Ej. 280 € · CBA-8492", "e.g. €280 · CBA-8492")}
              className="font-stamp min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:font-sans placeholder:text-[#9D8C7D] focus:border-[#B4691E] focus:outline-none focus:ring-2 focus:ring-[#B4691E]/20"
            />
          </div>

          {/* Vínculos opcionales: Wallet, Evento y Día */}
          <div className="space-y-3 rounded-2xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] p-3.5">
            <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] text-[#746151]">
              {t("Vínculos opcionales con tu cuaderno", "Optional notebook links")}
            </p>

            <div>
              <label
                htmlFor="reminder-pass"
                className="mb-1 block text-xs font-semibold text-[#5E4D40]"
              >
                {t("Pase de la Wallet", "Wallet pass")}
              </label>
              <select
                id="reminder-pass"
                value={linkedWalletPassId}
                onChange={(event) => handlePassSelect(event.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#B4691E] focus:outline-none"
              >
                <option value="">{t("Sin pase vinculado", "No linked pass")}</option>
                {walletPasses.map((pass) => (
                  <option key={pass.id} value={pass.id}>
                    {formatShortDate(pass.date, locale)} — {pass.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reminder-entry"
                  className="mb-1 block text-xs font-semibold text-[#5E4D40]"
                >
                  {t("Evento del álbum", "Album entry")}
                </label>
                <select
                  id="reminder-entry"
                  value={linkedEntryId}
                  onChange={(event) => handleEntrySelect(event.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#B4691E] focus:outline-none"
                >
                  <option value="">{t("Sin evento concreto", "No specific entry")}</option>
                  {sortedEntries.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {formatShortDate(entry.date, locale)} — {entry.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="reminder-day"
                  className="mb-1 block text-xs font-semibold text-[#5E4D40]"
                >
                  {t("Día del cuaderno", "Notebook day")}
                </label>
                <select
                  id="reminder-day"
                  value={linkedTripDate}
                  onChange={(event) => setLinkedTripDate(event.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#B4691E] focus:outline-none"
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
              className="min-h-[46px] rounded-xl border border-[#945415] bg-[#B4691E] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#9C5917] active:scale-[0.99]"
            >
              {isEditing
                ? t("Guardar cambios", "Save changes")
                : t("Programar recordatorio", "Schedule reminder")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
