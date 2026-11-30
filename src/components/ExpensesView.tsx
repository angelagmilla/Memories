"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Pencil,
  Plus,
  Printer,
  Receipt,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { formatShortDate, getDayOffset } from "@/lib/dateUtils";
import { localizeExpenseCategoryMeta, useLocale } from "@/lib/i18n";
import {
  buildSettlementShareText,
  calculateCurrencySummaries,
  formatAmount,
  formatCents,
} from "@/lib/expenseCalculator";
import {
  EXPENSE_CATEGORIES,
  getExpenseCategoryMeta,
  type ExpenseCategory,
  type SharedExpense,
  type TripKind,
  type TripParticipant,
} from "@/types/travel";

interface ExpensesViewProps {
  tripTitle: string;
  tripStartDate: string;
  tripKind?: TripKind;
  participants: TripParticipant[];
  expenses: SharedExpense[];
  onAddParticipant: (name: string) => void;
  onRenameParticipant?: (participantId: string, nextName: string) => void;
  onRemoveParticipant: (participantId: string) => void;
  onAddExpense: () => void;
  onEditExpense: (expense: SharedExpense) => void;
  onDeleteExpense: (expenseId: string) => void;
  onOpenPrintable: () => void;
}

type ExpenseFilter = "todos" | ExpenseCategory;

export function ExpensesView({
  tripTitle,
  tripStartDate,
  tripKind = "clasico",
  participants,
  expenses,
  onAddParticipant,
  onRenameParticipant,
  onRemoveParticipant,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onOpenPrintable,
}: ExpensesViewProps) {
  const { locale, t } = useLocale();
  const isMeetupTrip = tripKind === "quedada";
  const [newParticipantName, setNewParticipantName] = useState("");
  const [editingParticipantId, setEditingParticipantId] = useState<
    string | null
  >(null);
  const [editingParticipantName, setEditingParticipantName] = useState("");
  const [participantNotice, setParticipantNotice] = useState<string | null>(
    null,
  );
  const [categoryFilter, setCategoryFilter] = useState<ExpenseFilter>("todos");
  const [payerFilter, setPayerFilter] = useState<string>("todos");
  const [copiedSummary, setCopiedSummary] = useState(false);

  const participantNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of participants) {
      map.set(p.id, p.name);
    }
    return map;
  }, [participants]);

  const summaries = useMemo(
    () => calculateCurrencySummaries(participants, expenses),
    [participants, expenses],
  );

  const usedParticipantIds = useMemo(() => {
    const used = new Set<string>();
    for (const exp of expenses) {
      used.add(exp.paidById);
      for (const pid of exp.splitBetweenIds) {
        used.add(pid);
      }
    }
    return used;
  }, [expenses]);

  const sortedExpenses = useMemo(
    () =>
      [...expenses].sort((a, b) => {
        const dateA = a.date ?? "9999-99-99";
        const dateB = b.date ?? "9999-99-99";
        if (dateA !== dateB) return dateB.localeCompare(dateA);
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [expenses],
  );

  const visibleExpenses = useMemo(() => {
    return sortedExpenses.filter((exp) => {
      if (categoryFilter !== "todos" && exp.category !== categoryFilter) {
        return false;
      }
      if (payerFilter !== "todos" && exp.paidById !== payerFilter) {
        return false;
      }
      return true;
    });
  }, [sortedExpenses, categoryFilter, payerFilter]);

  const handleCreateParticipant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = newParticipantName.trim();
    if (!clean) return;
    if (
      participants.some(
        (item) => item.name.toLowerCase() === clean.toLowerCase(),
      )
    ) {
      setParticipantNotice(
        t(
          `«${clean}» ya está en la lista de participantes.`,
          `"${clean}" is already in the participants list.`,
        ),
      );
      return;
    }
    onAddParticipant(clean);
    setNewParticipantName("");
    setParticipantNotice(null);
  };

  const handleTryRemoveParticipant = (p: TripParticipant) => {
    if (participants.length <= 1) {
      setParticipantNotice(
        isMeetupTrip
          ? t(
              "Debe quedar al menos un asistente en la quedada.",
              "At least one attendee must remain in the meetup.",
            )
          : t(
              "Debe quedar al menos un participante en el viaje.",
              "At least one participant must remain in the trip.",
            ),
      );
      return;
    }
    if (usedParticipantIds.has(p.id)) {
      setParticipantNotice(
        t(
          `No se puede quitar a ${p.name} mientras participe en algún gasto guardado.`,
          `Cannot remove ${p.name} while included in a saved expense.`,
        ),
      );
      return;
    }
    onRemoveParticipant(p.id);
    if (editingParticipantId === p.id) {
      setEditingParticipantId(null);
      setEditingParticipantName("");
    }
    setParticipantNotice(null);
  };

  const handleStartRenameParticipant = (p: TripParticipant) => {
    setEditingParticipantId(p.id);
    setEditingParticipantName(p.name);
    setParticipantNotice(null);
  };

  const handleCommitRenameParticipant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingParticipantId || !onRenameParticipant) return;
    const clean = editingParticipantName.trim();
    if (!clean) {
      setParticipantNotice("El nombre no puede quedar vacío.");
      return;
    }
    const duplicate = participants.some(
      (item) =>
        item.id !== editingParticipantId &&
        item.name.toLowerCase() === clean.toLowerCase(),
    );
    if (duplicate) {
      setParticipantNotice(`Ya existe un participante llamado «${clean}».`);
      return;
    }
    onRenameParticipant(editingParticipantId, clean);
    setEditingParticipantId(null);
    setEditingParticipantName("");
    setParticipantNotice(null);
  };

  const handleCopySummary = async () => {
    try {
      const text = buildSettlementShareText(tripTitle, summaries);
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Sin acción si el portapapeles no está disponible
    }
  };

  const primarySummary = summaries[0];

  return (
    <section
      aria-label="Gastos compartidos y liquidación del viaje"
      className="space-y-6"
    >
      {/* Cabecera estilo libreta de cuentas vintage */}
      <div className="paper-kraft relative overflow-hidden rounded-2xl border border-[#C6D8CB] bg-[#EFF7F1] p-4 shadow-sm sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none absolute -top-2.5 right-8 h-4 w-20 rotate-2 bg-[#3C6C50]/50"
        />

        <div className="flex flex-col gap-3 border-b border-dashed border-[#BBD4C2] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3C6C50] text-[#FFFDF8] shadow-xs">
              <Coins className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-editorial text-lg font-bold text-[#223B2C] sm:text-xl">
                {isMeetupTrip
                  ? t(
                      "Gastos compartidos de la quedada",
                      "Shared meetup expenses",
                    )
                  : t(
                      "Gastos compartidos y cuentas del viaje",
                      "Shared trip expenses & split",
                    )}
              </h2>
              <p className="text-xs text-[#3F5D4A] sm:text-sm">
                {isMeetupTrip
                  ? t(
                      "Reparte casa, compra, bebidas o extras entre el grupo y calcula al instante quién paga a quién sin conexión.",
                      "Split the house, groceries, drinks, or extras across the group and see who owes whom offline.",
                    )
                  : t(
                      "Reparte pagos entre participantes a partes iguales o seleccionadas y consulta al instante cómo equilibrar cuentas sin conexión.",
                      "Split payments equally or among selected participants and see how to settle up offline.",
                    )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenPrintable}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#B8D2BF] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#224A33] transition-colors hover:bg-[#E2F0E5]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{t("Resumen en PDF", "Summary in PDF")}</span>
            </button>

            <button
              type="button"
              onClick={onAddExpense}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#2C573E] bg-[#3C6C50] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#2E563F]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t("Añadir gasto", "Add expense")}</span>
            </button>
          </div>
        </div>

        {/* Gestión rápida de participantes */}
        <div className="mt-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-stamp inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#224A33]">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isMeetupTrip
                    ? t("Asistentes", "Attendees")
                    : t("Participantes", "Participants")}{" "}
                  ({participants.length})
                </span>
              </span>
              {isMeetupTrip && (
                <span className="text-[11px] font-medium text-[#3F5D4A]">
                  ·{" "}
                  {t(
                    "Sincronizados con la pestaña Compras",
                    "Synced with the Shopping tab",
                  )}
                </span>
              )}
            </div>

            {primarySummary && primarySummary.expenseCount > 0 && (
              <span className="font-stamp rounded-full border border-[#A5C6AE] bg-[#FFFDF8] px-3 py-0.5 text-xs font-bold text-[#224A33]">
                Total:{" "}
                {summaries
                  .filter((s) => s.expenseCount > 0)
                  .map((s) => formatCents(s.totalCents, s.currency))
                  .join(" · ")}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {participants.map((p) => {
              const isEditingThis = editingParticipantId === p.id;
              if (isEditingThis) {
                return (
                  <form
                    key={p.id}
                    onSubmit={handleCommitRenameParticipant}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#3C6C50] bg-[#FFFDF8] px-2 py-1 shadow-xs"
                  >
                    <input
                      type="text"
                      value={editingParticipantName}
                      onChange={(event) =>
                        setEditingParticipantName(event.target.value)
                      }
                      aria-label={`Editar nombre de ${p.name}`}
                      autoFocus
                      className="min-h-[34px] w-28 rounded-full px-2 text-base text-[#223B2C] focus:outline-none sm:w-32 sm:text-xs"
                    />
                    <button
                      type="submit"
                      aria-label="Guardar nombre"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#3C6C50] text-white hover:bg-[#2E563F]"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingParticipantId(null);
                        setEditingParticipantName("");
                      }}
                      aria-label="Cancelar edición"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5E7466] hover:bg-[#E2F0E5]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </form>
                );
              }

              return (
                <span
                  key={p.id}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#A5C6AE] bg-[#FFFDF8] pl-3.5 pr-1.5 text-xs font-semibold text-[#223B2C]"
                >
                  <span>{p.name}</span>
                  {onRenameParticipant && (
                    <button
                      type="button"
                      onClick={() => handleStartRenameParticipant(p)}
                      aria-label={`Editar nombre de ${p.name}`}
                      title={`Editar nombre de ${p.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5E7466] transition-colors hover:bg-[#E2F0E5] hover:text-[#224A33]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {participants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleTryRemoveParticipant(p)}
                      aria-label={`Quitar a ${p.name}`}
                      title={`Quitar a ${p.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#7A8E80] transition-colors hover:bg-rose-50 hover:text-rose-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </span>
              );
            })}

            <form
              onSubmit={handleCreateParticipant}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={newParticipantName}
                onChange={(event) => setNewParticipantName(event.target.value)}
                placeholder={t("Añadir persona...", "Add person...")}
                aria-label={t(
                  "Nombre de nuevo participante",
                  "New participant name",
                )}
                className="min-h-[44px] w-40 rounded-full border border-[#B8D2BF] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] placeholder:text-[#7E9284] focus:border-[#3C6C50] focus:outline-none focus:ring-2 focus:ring-[#3C6C50]/20 sm:w-44 sm:text-xs"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#2B211B] px-3.5 text-xs font-semibold text-[#FFFDF8] transition-colors hover:bg-[#3F3128]"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("Añadir", "Add")}</span>
              </button>
            </form>
          </div>

          {participantNotice && (
            <p
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900"
            >
              {participantNotice}
            </p>
          )}
        </div>
      </div>

      {/* Balance por participante y liquidación sencilla (por divisa si hay más de una) */}
      {summaries.map((summary) => (
        <div
          key={summary.currency}
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {/* Balance individual */}
          <div className="paper-sheet rounded-2xl border border-[#D8C8B2] p-4 shadow-xs sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-dashed border-[#DFD2BE] pb-2.5">
              <h3 className="font-editorial text-base font-bold text-[#2B211B]">
                {t("Balance por participante", "Balance per participant")} ({summary.currency})
              </h3>
              <span className="font-stamp rounded-full bg-[#F3EADC] px-2.5 py-0.5 text-xs font-bold text-[#4A3B2F]">
                {formatCents(summary.totalCents, summary.currency)}
              </span>
            </div>

            <div className="space-y-2.5">
              {summary.balances.map((item) => {
                const isPositive = item.netCents > 0;
                const isNegative = item.netCents < 0;
                return (
                  <div
                    key={item.participantId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5DAC8] bg-[#FFFDF9] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="font-editorial text-sm font-bold text-[#241B15]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6B5A4D]">
                        {t("Pagó", "Paid")}{" "}
                        <strong className="font-stamp">
                          {formatCents(item.paidCents, summary.currency)}
                        </strong>{" "}
                        · {t("Le corresponde", "Share")}{" "}
                        <strong className="font-stamp">
                          {formatCents(item.shareCents, summary.currency)}
                        </strong>
                      </p>
                    </div>

                    <span
                      className={`font-stamp rounded-full px-3 py-1 text-xs font-bold ${
                        isPositive
                          ? "bg-[#D9ECDD] text-[#224A33]"
                          : isNegative
                            ? "bg-[#F7DCD2] text-[#7D311E]"
                            : "bg-[#EFE6D7] text-[#5B4A3C]"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      {formatCents(item.netCents, summary.currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Liquidación sugerida */}
          <div className="paper-sheet flex flex-col justify-between rounded-2xl border border-[#DFC9A4] bg-[#FFFDF8] p-4 shadow-xs sm:p-5">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#DFD2BE] pb-2.5">
                <h3 className="font-editorial text-base font-bold text-[#2B211B]">
                  {t("Cómo equilibrar cuentas", "How to settle up")}
                </h3>

                {expenses.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D4C3AC] bg-[#FAF4E8] px-2.5 text-xs font-semibold text-[#4E3F34] transition-colors hover:bg-[#EFE5D5]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5 text-[#3C6C50]"
                          aria-hidden="true"
                        />
                        <span>{t("Copiado", "Copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("Copiar resumen", "Copy summary")}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {summary.transfers.length > 0 ? (
                <ul className="space-y-2.5">
                  {summary.transfers.map((transfer, idx) => (
                    <li
                      key={`${transfer.fromId}-${transfer.toId}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#D8B982] bg-[#FEF9ED] px-3.5 py-3"
                    >
                      <span className="inline-flex flex-wrap items-center gap-2 text-sm font-semibold text-[#2B211B]">
                        <span className="rounded-md bg-[#F7DCD2] px-2 py-0.5 text-xs font-bold text-[#7D311E]">
                          {transfer.fromName}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[#8C6C46]"
                          aria-hidden="true"
                        />
                        <span className="rounded-md bg-[#D9ECDD] px-2 py-0.5 text-xs font-bold text-[#224A33]">
                          {transfer.toName}
                        </span>
                      </span>

                      <span className="font-stamp text-sm font-bold text-[#2B211B]">
                        {formatCents(transfer.amountCents, summary.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-[#B8D2BF] bg-[#F4FAF5] p-4 text-xs text-[#224A33] sm:text-sm">
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#3C6C50]"
                    aria-hidden="true"
                  />
                  <span>
                    {summary.expenseCount === 0
                      ? t(
                          "Añade el primer gasto compartido para calcular automáticamente las cuentas.",
                          "Add the first shared expense to calculate balances automatically.",
                        )
                      : t(
                          "¡Cuentas perfectamente equilibradas! No hace falta ninguna transferencia.",
                          "All settled up! No transfers needed.",
                        )}
                  </span>
                </div>
              )}
            </div>

            <p className="mt-3 text-[11px] text-[#756355]">
              {t(
                "Cálculo automático en local con el menor número posible de transferencias.",
                "Calculated locally with the fewest possible transfers.",
              )}
            </p>
          </div>
        </div>
      ))}

      {/* Lista de gastos compartidos */}
      <div className="paper-sheet rounded-2xl border border-[#D8C8B2] p-4 shadow-xs sm:p-5">
        <div className="mb-4 flex flex-col gap-3 border-b border-dashed border-[#DFD2BE] pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#3C6C50]" aria-hidden="true" />
            <h3 className="font-editorial text-base font-bold text-[#2B211B] sm:text-lg">
              {t("Gastos registrados", "Recorded expenses")} ({visibleExpenses.length})
            </h3>
          </div>

          {/* Filtros rápidos por categoría y pagador */}
          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={payerFilter}
              onChange={(event) => setPayerFilter(event.target.value)}
              aria-label={t(
                "Filtrar gastos por quién pagó",
                "Filter expenses by payer",
              )}
              className="min-h-[36px] rounded-xl border border-[#D4C3AC] bg-[#FFFDF9] px-3 text-xs font-semibold text-[#4E3F34] focus:border-[#3C6C50] focus:outline-none"
            >
              <option value="todos">{t("Pagado por: todos", "Paid by: everyone")}</option>
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(`Pagó ${p.name}`, `Paid by ${p.name}`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter("todos")}
            aria-pressed={categoryFilter === "todos"}
            className={`min-h-[36px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              categoryFilter === "todos"
                ? "border-[#2B211B] bg-[#2B211B] text-[#FFFDF8]"
                : "border-[#D4C3AC] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
            }`}
          >
            {t("Todos", "All")} ({expenses.length})
          </button>
          {EXPENSE_CATEGORIES.map((rawCat) => {
            const cat = localizeExpenseCategoryMeta(rawCat, locale);
            const selected = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={selected}
                className={`min-h-[36px] shrink-0 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  selected
                    ? cat.activeChipClasses
                    : "border-[#D4C3AC] bg-[#FFFDF8] text-[#4E3F34] hover:bg-[#EFE5D6]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {visibleExpenses.length > 0 ? (
          <div className="space-y-3">
            {visibleExpenses.map((exp) => {
              const catMeta = localizeExpenseCategoryMeta(
                getExpenseCategoryMeta(exp.category),
                locale,
              );
              const payerName =
                participantNameById.get(exp.paidById) ??
                t("Participante", "Participant");
              const splitNames = exp.splitBetweenIds
                .map((id) => participantNameById.get(id))
                .filter((name): name is string => Boolean(name));
              const isAllSplit =
                splitNames.length === participants.length &&
                participants.length > 1;
              const dayNum = exp.date
                ? getDayOffset(tripStartDate, exp.date)
                : null;

              return (
                <article
                  key={exp.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[#DFD2BE] bg-[#FFFDF9] p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border border-dashed px-2 py-0.5 text-[11px] font-semibold ${catMeta.badgeClasses}`}
                      >
                        {catMeta.label}
                      </span>
                      {exp.date && (
                        <span className="font-stamp text-[11px] font-semibold text-[#6E5C4E]">
                          {dayNum && dayNum > 0
                            ? `${t(`Día ${dayNum}`, `Day ${dayNum}`)} · `
                            : ""}
                          {formatShortDate(exp.date, locale)}
                        </span>
                      )}
                    </div>

                    <h4 className="font-editorial mt-1.5 text-base font-bold text-[#241B15]">
                      {exp.title}
                    </h4>

                    <p className="mt-1 text-xs text-[#54463B]">
                      {t("Pagó", "Paid by")} <strong>{payerName}</strong> ·{" "}
                      {t("Reparto:", "Split:")}{" "}
                      {isAllSplit
                        ? t("Todos a partes iguales", "Everyone equally")
                        : splitNames.length > 0
                          ? splitNames.join(", ")
                          : payerName}
                    </p>

                    {exp.notes && (
                      <p className="font-journal mt-1 text-xs italic text-[#6D5B4E]">
                        {exp.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#E6DAC8] pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                    <span className="font-stamp text-lg font-bold text-[#241B15]">
                      {formatAmount(exp.amount, exp.currency)}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(exp)}
                        aria-label={`Editar gasto ${exp.title}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#D8C9B4] bg-white text-[#5C4B3E] hover:bg-[#EFE5D5]"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp.id)}
                        aria-label={`Eliminar gasto ${exp.title}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#D8C9B4] bg-white text-[#8A7769] hover:border-rose-300 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#C9B79F] bg-[#FFFDF8] p-6 text-center">
            <p className="font-editorial text-sm font-bold text-[#3A2D24]">
              {t("No hay gastos con este filtro", "No expenses match this filter")}
            </p>
            <p className="mt-1 text-xs text-[#68574A]">
              {t(
                "Añade cenas, alojamientos, transporte o entradas para llevar las cuentas compartidas sin complicaciones.",
                "Add dinners, lodging, transport, or tickets to track shared costs effortlessly.",
              )}
            </p>
            <button
              type="button"
              onClick={onAddExpense}
              className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#3C6C50] px-4 text-xs font-semibold text-white hover:bg-[#2E563F]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t("Registrar gasto", "Record expense")}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
