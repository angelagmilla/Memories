"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { Check, Receipt, Users, X } from "lucide-react";
import { formatAmount } from "@/lib/expenseCalculator";
import { localizeExpenseCategoryMeta, useLocale } from "@/lib/i18n";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CURRENCIES,
  type DayGroup,
  type ExpenseCategory,
  type ExpenseCurrency,
  type NewSharedExpenseInput,
  type SharedExpense,
  type TripParticipant,
} from "@/types/travel";

interface AddExpenseModalProps {
  isOpen: boolean;
  defaultDate: string;
  participants: TripParticipant[];
  dayGroups: DayGroup[];
  editingExpense: SharedExpense | null;
  onClose: () => void;
  onSubmit: (input: NewSharedExpenseInput, editingId?: string) => void;
}

export function AddExpenseModal({
  isOpen,
  defaultDate,
  participants,
  dayGroups,
  editingExpense,
  onClose,
  onSubmit,
}: AddExpenseModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [title, setTitle] = useState("");
  const [amountRaw, setAmountRaw] = useState("");
  const [currency, setCurrency] = useState<ExpenseCurrency>("EUR");
  const [category, setCategory] = useState<ExpenseCategory>("comida");
  const [paidById, setPaidById] = useState("");
  const [splitBetweenIds, setSplitBetweenIds] = useState<string[]>([]);
  const [date, setDate] = useState(defaultDate);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const allIds = participants.map((p) => p.id);

    if (editingExpense) {
      setTitle(editingExpense.title);
      setAmountRaw(String(editingExpense.amount).replace(".", ","));
      setCurrency(editingExpense.currency);
      setCategory(editingExpense.category);
      setPaidById(
        allIds.includes(editingExpense.paidById)
          ? editingExpense.paidById
          : (allIds[0] ?? ""),
      );
      const validSplits = editingExpense.splitBetweenIds.filter((id) =>
        allIds.includes(id),
      );
      setSplitBetweenIds(validSplits.length > 0 ? validSplits : allIds);
      setDate(editingExpense.date ?? "");
      setNotes(editingExpense.notes ?? "");
    } else {
      setTitle("");
      setAmountRaw("");
      setCurrency("EUR");
      setCategory("comida");
      setPaidById(allIds[0] ?? "");
      setSplitBetweenIds(allIds);
      setDate(defaultDate);
      setNotes("");
    }
    setErrorMessage(null);
  }, [isOpen, defaultDate, participants, editingExpense]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parsedAmount = Number.parseFloat(amountRaw.trim().replace(",", "."));
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const perPersonShare =
    validAmount && splitBetweenIds.length > 0
      ? parsedAmount / splitBetweenIds.length
      : null;

  const toggleSplitParticipant = (id: string) => {
    setSplitBetweenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAllSplit = () => {
    setSplitBetweenIds(participants.map((p) => p.id));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage("Escribe un concepto breve para el gasto.");
      return;
    }
    if (!validAmount) {
      setErrorMessage("Introduce un importe válido mayor que 0.");
      return;
    }
    if (!paidById) {
      setErrorMessage("Selecciona quién realizó el pago.");
      return;
    }
    if (splitBetweenIds.length === 0) {
      setErrorMessage(
        "Selecciona al menos un participante entre quienes se reparte el gasto.",
      );
      return;
    }

    const roundedAmount = Math.round(parsedAmount * 100) / 100;

    onSubmit(
      {
        title: cleanTitle,
        amount: roundedAmount,
        currency,
        category,
        paidById,
        splitBetweenIds,
        date: date.trim() || undefined,
        notes: notes.trim() || undefined,
      },
      editingExpense?.id,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#231912]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="safe-bottom paper-sheet relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] bg-[#3C6C50]/55"
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3C6C50] text-[#FFFDF8] shadow-xs">
              <Receipt className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
              >
                {editingExpense
                  ? t("Editar gasto compartido", "Edit shared expense")
                  : t("Nuevo gasto compartido", "New shared expense")}
              </h2>
              <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
                {t(
                  "Se reparte al instante y actualiza el balance sin conexión.",
                  "Splits immediately and updates group balances offline.",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar modal de gastos", "Close expenses modal")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Concepto */}
          <div>
            <label
              htmlFor="expense-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Concepto *", "Description *")}
            </label>
            <input
              id="expense-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t(
                "Ej. Cena en Chiado, entradas museo, taxi al aeropuerto...",
                "e.g. Dinner in Chiado, museum tickets, airport taxi...",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
            />
          </div>

          {/* Importe y moneda */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="expense-amount"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Importe *", "Amount *")}
              </label>
              <input
                id="expense-amount"
                type="text"
                inputMode="decimal"
                required
                value={amountRaw}
                onChange={(event) => setAmountRaw(event.target.value)}
                placeholder={t("Ej. 42,50", "e.g. 42.50")}
                className="font-stamp min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-base font-bold text-[#2B211B] placeholder:font-sans placeholder:font-normal placeholder:text-[#9D8C7D] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
              />
            </div>

            <div>
              <label
                htmlFor="expense-currency"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Moneda", "Currency")}
              </label>
              <select
                id="expense-currency"
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value as ExpenseCurrency)
                }
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm font-semibold text-[#2B211B] focus:border-[#3C6C50] focus:outline-none"
              >
                {EXPENSE_CURRENCIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Categoría */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {t("Categoría", "Category")}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {EXPENSE_CATEGORIES.map((rawItem) => {
                const item = localizeExpenseCategoryMeta(rawItem, locale);
                const selected = item.id === category;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    aria-pressed={selected}
                    className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-all ${
                      selected
                        ? item.activeChipClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#F5EFE4]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Quién pagó */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              {t("Pagado por *", "Paid by *")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {participants.map((p) => {
                const selected = p.id === paidById;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaidById(p.id)}
                    aria-pressed={selected}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-all sm:text-sm ${
                      selected
                        ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8] shadow-xs"
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#F5EFE4]"
                    }`}
                  >
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Reparto entre participantes */}
          <fieldset className="rounded-2xl border border-dashed border-[#B8D2BF] bg-[#F4FAF5] p-3.5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <legend className="font-stamp inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#224A33]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {t("Repartir entre", "Split between")} ({splitBetweenIds.length})
                </span>
              </legend>

              <button
                type="button"
                onClick={handleSelectAllSplit}
                className="text-xs font-semibold text-[#224A33] underline decoration-dotted underline-offset-2 hover:text-[#173524]"
              >
                {t("Partes iguales (todos)", "Equal split (everyone)")}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {participants.map((p) => {
                const checked = splitBetweenIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleSplitParticipant(p.id)}
                    aria-pressed={checked}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      checked
                        ? "border-[#2C573E] bg-[#3C6C50] text-white shadow-2xs"
                        : "border-[#C6D8CB] bg-white text-[#4A6252] hover:bg-[#E7F3EA]"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>

            {perPersonShare !== null && (
              <p className="mt-2.5 text-xs font-semibold text-[#224A33]">
                {t("Parte por persona:", "Per person:")}{" "}
                <span className="font-stamp">
                  {formatAmount(perPersonShare, currency)}
                </span>
              </p>
            )}
          </fieldset>

          {/* Fecha / día opcional */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="expense-date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                {t("Fecha (opcional)", "Date (optional)")}
              </label>
              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2B211B] focus:border-[#3C6C50] focus:outline-none"
              />
            </div>

            {dayGroups.length > 0 && (
              <div>
                <label
                  htmlFor="expense-day-preset"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
                >
                  {t("O elegir día del cuaderno", "Or choose a notebook day")}
                </label>
                <select
                  id="expense-day-preset"
                  value={dayGroups.some((g) => g.date === date) ? date : ""}
                  onChange={(event) => {
                    if (event.target.value) setDate(event.target.value);
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2 text-sm text-[#2B211B] focus:border-[#3C6C50] focus:outline-none"
                >
                  <option value="">{t("Elegir jornada...", "Choose day...")}</option>
                  {dayGroups.map((group) => (
                    <option key={group.date} value={group.date}>
                      {group.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Nota breve */}
          <div>
            <label
              htmlFor="expense-notes"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              {t("Nota breve (opcional)", "Short note (optional)")}
            </label>
            <input
              id="expense-notes"
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={t(
                "Ej. Pagado con tarjeta compartida, incluye propina...",
                "e.g. Paid with shared card, tip included...",
              )}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20"
            />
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
              className="min-h-[46px] rounded-xl border border-[#2C573E] bg-[#3C6C50] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#2E563F]"
            >
              {editingExpense
                ? t("Guardar cambios", "Save changes")
                : t("Guardar gasto", "Save expense")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
