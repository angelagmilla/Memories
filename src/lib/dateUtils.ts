import type { AppLocale } from "@/lib/i18n";
import type { DayGroup, TravelEntry } from "@/types/travel";

const MS_PER_DAY = 86_400_000;

const WEEKDAYS_ES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
] as const;

const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTHS_LONG_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const MONTHS_LONG_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const MONTHS_SHORT_ES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
] as const;

const MONTHS_SHORT_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

interface CalendarParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  utcMs: number;
  weekdayIndex: number; // 0-6 (UTC)
}

/**
 * Parsea una fecha YYYY-MM-DD en calendario UTC puro para garantizar salida 100 % determinista
 * entre SSR (Node.js) y cualquier navegador o WebView (sin diferencias de zona horaria ni ICU).
 */
function parseIsoDateParts(isoDate: string): CalendarParts {
  const parts = isoDate.split("-").map(Number);
  const year = Number.isFinite(parts[0]) && parts[0] > 0 ? parts[0] : 2026;
  const month =
    Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 1;
  const day =
    Number.isFinite(parts[2]) && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 1;

  const utcMs = Date.UTC(year, month - 1, day);
  const utcDate = new Date(utcMs);

  return {
    year: utcDate.getUTCFullYear(),
    month: utcDate.getUTCMonth() + 1,
    day: utcDate.getUTCDate(),
    utcMs,
    weekdayIndex: utcDate.getUTCDay(),
  };
}

export function formatLongDate(
  isoDate: string,
  locale: AppLocale = "es",
): string {
  const { day, month, weekdayIndex } = parseIsoDateParts(isoDate);
  if (locale === "en") {
    const weekday = WEEKDAYS_EN[weekdayIndex] ?? "Day";
    const monthName = MONTHS_LONG_EN[month - 1] ?? "";
    return `${weekday}, ${monthName} ${day}`;
  }
  const weekday = WEEKDAYS_ES[weekdayIndex] ?? "Día";
  const monthName = MONTHS_LONG_ES[month - 1] ?? "";
  return `${weekday}, ${day} de ${monthName}`;
}

export function formatShortDate(
  isoDate: string,
  locale: AppLocale = "es",
): string {
  const { day, month } = parseIsoDateParts(isoDate);
  if (locale === "en") {
    const monthShort = MONTHS_SHORT_EN[month - 1] ?? "";
    return `${monthShort} ${day}`;
  }
  const monthShort = MONTHS_SHORT_ES[month - 1] ?? "";
  return `${day} ${monthShort}`;
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  locale: AppLocale = "es",
): string {
  const start = parseIsoDateParts(startDate);
  const end = parseIsoDateParts(endDate);
  const sameMonth = start.year === end.year && start.month === end.month;

  if (locale === "en") {
    if (sameMonth) {
      const monthName = MONTHS_LONG_EN[end.month - 1] ?? "";
      return `${monthName} ${start.day} – ${end.day}, ${end.year}`;
    }
    return `${formatShortDate(startDate, "en")} – ${formatShortDate(endDate, "en")}, ${end.year}`;
  }

  if (sameMonth) {
    const monthName = MONTHS_LONG_ES[end.month - 1] ?? "";
    return `${start.day} – ${end.day} de ${monthName} de ${end.year}`;
  }

  return `${formatShortDate(startDate, "es")} – ${formatShortDate(endDate, "es")} de ${end.year}`;
}

export function getDayOffset(baseDate: string, targetDate: string): number {
  const base = parseIsoDateParts(baseDate).utcMs;
  const target = parseIsoDateParts(targetDate).utcMs;
  return Math.round((target - base) / MS_PER_DAY) + 1;
}

export function groupEntriesByDay(
  entries: TravelEntry[],
  tripStartDate: string,
  locale: AppLocale = "es",
): DayGroup[] {
  const sorted = [...entries].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date.localeCompare(b.date);
    }
    const timeA = a.time ?? "99:99";
    const timeB = b.time ?? "99:99";
    if (timeA !== timeB) {
      return timeA.localeCompare(timeB);
    }
    return a.createdAt.localeCompare(b.createdAt);
  });

  const map = new Map<string, TravelEntry[]>();
  for (const entry of sorted) {
    const list = map.get(entry.date);
    if (list) {
      list.push(entry);
    } else {
      map.set(entry.date, [entry]);
    }
  }

  const dayWord = locale === "en" ? "Day" : "Día";
  const groups: DayGroup[] = [];
  for (const [date, dayEntries] of map.entries()) {
    const dayNumber = getDayOffset(tripStartDate, date);
    groups.push({
      date,
      dayNumber,
      heading: formatLongDate(date, locale),
      shortLabel:
        dayNumber > 0
          ? `${dayWord} ${dayNumber} · ${formatShortDate(date, locale)}`
          : formatShortDate(date, locale),
      entries: dayEntries,
    });
  }

  return groups;
}
