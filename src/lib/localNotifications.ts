import type {
  ReminderTimingState,
  TravelReminder,
} from "@/types/travel";

export type DeviceNotificationPermission =
  | "granted"
  | "denied"
  | "default"
  | "unsupported";

export interface LocalNotificationPayload {
  id: number;
  title: string;
  body: string;
  scheduledAtIso: string;
  extra: {
    reminderId: string;
    linkedWalletPassId?: string;
    linkedEntryId?: string;
    linkedTripDate?: string;
  };
}

const UPCOMING_WINDOW_MS = 72 * 60 * 60 * 1000; // 72 horas

/**
 * Parsea fecha (YYYY-MM-DD) y hora (HH:mm) en hora local del dispositivo.
 * Debe invocarse únicamente en el cliente tras montar (cuando nowMs !== null) para evitar diferencias de hidratación.
 */
export function parseReminderLocalTimestamp(
  remindDate: string,
  remindTime: string,
): number {
  const [yearRaw, monthRaw, dayRaw] = remindDate.split("-").map(Number);
  const [hourRaw, minuteRaw] = remindTime.split(":").map(Number);

  const year = Number.isFinite(yearRaw) && yearRaw > 0 ? yearRaw : 2026;
  const month =
    Number.isFinite(monthRaw) && monthRaw >= 1 && monthRaw <= 12 ? monthRaw : 1;
  const day =
    Number.isFinite(dayRaw) && dayRaw >= 1 && dayRaw <= 31 ? dayRaw : 1;
  const hour =
    Number.isFinite(hourRaw) && hourRaw >= 0 && hourRaw <= 23 ? hourRaw : 9;
  const minute =
    Number.isFinite(minuteRaw) && minuteRaw >= 0 && minuteRaw <= 59
      ? minuteRaw
      : 0;

  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
}

export function evaluateReminderTiming(
  reminder: TravelReminder,
  nowMs: number | null,
): ReminderTimingState {
  if (reminder.status === "hecho") {
    return "completado";
  }
  if (nowMs === null) {
    return "programado";
  }
  const targetMs = parseReminderLocalTimestamp(
    reminder.remindDate,
    reminder.remindTime,
  );
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return "vencido";
  }
  if (diff <= UPCOMING_WINDOW_MS) {
    return "proximo";
  }
  return "programado";
}

export function formatRelativeReminderTime(
  remindDate: string,
  remindTime: string,
  nowMs: number | null,
): string | null {
  if (nowMs === null) return null;
  const targetMs = parseReminderLocalTimestamp(remindDate, remindTime);
  const diffMs = targetMs - nowMs;
  const absMinutes = Math.max(1, Math.round(Math.abs(diffMs) / 60_000));

  const describeSpan = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.round(minutes / 60);
    if (hours < 48) {
      return `${hours} h`;
    }
    const days = Math.round(hours / 24);
    return `${days} ${days === 1 ? "día" : "días"}`;
  };

  if (diffMs <= 0) {
    return `Vencido hace ${describeSpan(absMinutes)}`;
  }
  return `Faltan ${describeSpan(absMinutes)}`;
}

/**
 * Construye el payload estándar preparado para @capacitor/local-notifications
 * (sin requerir aún el plugin nativo ni llamadas a servicios externos).
 */
export function buildLocalNotificationPayload(
  reminder: TravelReminder,
): LocalNotificationPayload {
  let numericHash = 0;
  for (let i = 0; i < reminder.id.length; i += 1) {
    numericHash = (numericHash * 31 + reminder.id.charCodeAt(i)) % 2_000_000_000;
  }

  const bodyParts = [reminder.message];
  if (reminder.amountOrRef) {
    bodyParts.push(`Ref/Importe: ${reminder.amountOrRef}`);
  }

  return {
    id: Math.abs(numericHash) + 1,
    title: reminder.title,
    body: bodyParts.join(" · "),
    scheduledAtIso: `${reminder.remindDate}T${reminder.remindTime}:00`,
    extra: {
      reminderId: reminder.id,
      linkedWalletPassId: reminder.linkedWalletPassId,
      linkedEntryId: reminder.linkedEntryId,
      linkedTripDate: reminder.linkedTripDate,
    },
  };
}

export function getDeviceNotificationPermission(): DeviceNotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return window.Notification.permission;
}

export async function requestDeviceNotificationPermission(): Promise<DeviceNotificationPermission> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return "denied";
  }
}

export function triggerLocalBrowserNotification(
  reminder: TravelReminder,
): boolean {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    window.Notification.permission !== "granted"
  ) {
    return false;
  }

  try {
    const payload = buildLocalNotificationPayload(reminder);
    new window.Notification(payload.title, {
      body: payload.body,
      tag: `diario-viajes-reminder-${reminder.id}`,
    });
    return true;
  } catch {
    return false;
  }
}
