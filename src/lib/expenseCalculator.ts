import type {
  ExpenseCurrency,
  SharedExpense,
  TripParticipant,
} from "@/types/travel";

export interface ParticipantBalance {
  participantId: string;
  name: string;
  paidCents: number;
  shareCents: number;
  netCents: number; // positivo = le deben, negativo = debe
}

export interface SettlementTransfer {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amountCents: number;
}

export interface CurrencyExpenseSummary {
  currency: ExpenseCurrency;
  expenseCount: number;
  totalCents: number;
  balances: ParticipantBalance[];
  transfers: SettlementTransfer[];
}

const CURRENCY_SYMBOLS: Record<ExpenseCurrency, string> = {
  EUR: "€",
  USD: "$",
  GBP: "£",
};

/**
 * Formateo determinista (sin depender de Intl/ICU) para garantizar
 * 0 diferencias entre SSR y cliente en cualquier navegador o WebView.
 */
export function formatCents(
  cents: number,
  currency: ExpenseCurrency = "EUR",
): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const euros = Math.floor(abs / 100);
  const dec = String(abs % 100).padStart(2, "0");
  const grouped = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const symbol = CURRENCY_SYMBOLS[currency] ?? "€";
  return `${sign}${grouped},${dec} ${symbol}`;
}

export function formatAmount(
  amount: number,
  currency: ExpenseCurrency = "EUR",
): string {
  return formatCents(Math.round(amount * 100), currency);
}

export function calculateCurrencySummaries(
  participants: TripParticipant[],
  expenses: SharedExpense[],
): CurrencyExpenseSummary[] {
  if (expenses.length === 0) {
    return [
      {
        currency: "EUR",
        expenseCount: 0,
        totalCents: 0,
        balances: participants.map((p) => ({
          participantId: p.id,
          name: p.name,
          paidCents: 0,
          shareCents: 0,
          netCents: 0,
        })),
        transfers: [],
      },
    ];
  }

  const byCurrency = new Map<ExpenseCurrency, SharedExpense[]>();
  for (const exp of expenses) {
    const list = byCurrency.get(exp.currency);
    if (list) {
      list.push(exp);
    } else {
      byCurrency.set(exp.currency, [exp]);
    }
  }

  const summaries: CurrencyExpenseSummary[] = [];

  for (const [currency, currencyExpenses] of byCurrency.entries()) {
    const participantMap = new Map<string, TripParticipant>();
    for (const p of participants) {
      participantMap.set(p.id, p);
    }

    const paidByMap = new Map<string, number>();
    const shareByMap = new Map<string, number>();
    for (const p of participants) {
      paidByMap.set(p.id, 0);
      shareByMap.set(p.id, 0);
    }

    let totalCents = 0;

    for (const exp of currencyExpenses) {
      const amountCents = Math.max(0, Math.round(exp.amount * 100));
      if (amountCents <= 0) continue;
      totalCents += amountCents;

      // Quién pagó
      if (!participantMap.has(exp.paidById)) {
        participantMap.set(exp.paidById, {
          id: exp.paidById,
          name: "Participante",
        });
        paidByMap.set(exp.paidById, 0);
        shareByMap.set(exp.paidById, 0);
      }
      paidByMap.set(exp.paidById, (paidByMap.get(exp.paidById) ?? 0) + amountCents);

      // Entre quiénes se reparte
      const validSplitIds = exp.splitBetweenIds.filter((id) =>
        participantMap.has(id),
      );
      const targets =
        validSplitIds.length > 0 ? validSplitIds : [exp.paidById];
      const baseShare = Math.floor(amountCents / targets.length);
      const remainder = amountCents - baseShare * targets.length;

      targets.forEach((pid, idx) => {
        const extra = idx < remainder ? 1 : 0;
        shareByMap.set(pid, (shareByMap.get(pid) ?? 0) + baseShare + extra);
      });
    }

    const balances: ParticipantBalance[] = Array.from(participantMap.values()).map(
      (p) => {
        const paidCents = paidByMap.get(p.id) ?? 0;
        const shareCents = shareByMap.get(p.id) ?? 0;
        return {
          participantId: p.id,
          name: p.name,
          paidCents,
          shareCents,
          netCents: paidCents - shareCents,
        };
      },
    );

    // Liquidación mínima greedy (emparejando mayor deudor con mayor acreedor)
    const debtors = balances
      .filter((b) => b.netCents < 0)
      .map((b) => ({ id: b.participantId, name: b.name, cents: -b.netCents }))
      .sort((a, b) => b.cents - a.cents);

    const creditors = balances
      .filter((b) => b.netCents > 0)
      .map((b) => ({ id: b.participantId, name: b.name, cents: b.netCents }))
      .sort((a, b) => b.cents - a.cents);

    const transfers: SettlementTransfer[] = [];
    let dIdx = 0;
    let cIdx = 0;

    while (dIdx < debtors.length && cIdx < creditors.length) {
      const debtor = debtors[dIdx];
      const creditor = creditors[cIdx];
      const settled = Math.min(debtor.cents, creditor.cents);

      if (settled > 0) {
        transfers.push({
          fromId: debtor.id,
          fromName: debtor.name,
          toId: creditor.id,
          toName: creditor.name,
          amountCents: settled,
        });
      }

      debtor.cents -= settled;
      creditor.cents -= settled;

      if (debtor.cents === 0) dIdx += 1;
      if (creditor.cents === 0) cIdx += 1;
    }

    summaries.push({
      currency,
      expenseCount: currencyExpenses.length,
      totalCents,
      balances,
      transfers,
    });
  }

  return summaries;
}

export function buildSettlementShareText(
  tripTitle: string,
  summaries: CurrencyExpenseSummary[],
): string {
  const lines: string[] = [`Resumen de cuentas · ${tripTitle}`];

  for (const summary of summaries) {
    if (summary.expenseCount === 0) continue;
    lines.push(
      `\nTotal (${summary.currency}): ${formatCents(summary.totalCents, summary.currency)}`,
    );
    for (const b of summary.balances) {
      const netPrefix = b.netCents > 0 ? "+" : "";
      lines.push(
        `- ${b.name}: pagó ${formatCents(b.paidCents, summary.currency)} · balance ${netPrefix}${formatCents(b.netCents, summary.currency)}`,
      );
    }
    if (summary.transfers.length > 0) {
      lines.push("Liquidación sugerida:");
      for (const t of summary.transfers) {
        lines.push(
          `• ${t.fromName} → ${t.toName}: ${formatCents(t.amountCents, summary.currency)}`,
        );
      }
    } else {
      lines.push("Cuentas equilibradas (0 transferencias pendientes).");
    }
  }

  return lines.join("\n");
}
