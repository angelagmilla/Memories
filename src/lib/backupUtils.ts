import type { Trip } from "@/types/travel";

export interface LocalBackupEnvelope {
  schema: "diario-viajes-backup";
  version: 1;
  exportedAt: string;
  scope: "all" | "single";
  activeTripId?: string;
  trips: Trip[];
}

export interface ParsedBackupResult {
  ok: true;
  trips: Partial<Trip>[];
  activeTripId?: string;
  scope: "all" | "single";
  exportedAt?: string;
}

export interface ParsedBackupError {
  ok: false;
  error: string;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function looksLikeTrip(value: unknown): value is Partial<Trip> {
  if (!isObjectRecord(value)) return false;
  const hasIdentity =
    typeof value.title === "string" || typeof value.id === "string";
  const hasEntries =
    value.entries === undefined || Array.isArray(value.entries);
  return hasIdentity && hasEntries;
}

export function buildBackupJson(
  trips: Trip[],
  activeTripId: string,
  scope: "all" | "single",
): string {
  const envelope: LocalBackupEnvelope = {
    schema: "diario-viajes-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    scope,
    activeTripId,
    trips,
  };
  return JSON.stringify(envelope, null, 2);
}

export function dataUrlToBlob(
  dataUrl: string,
  fallbackMime = "application/octet-stream",
): Blob | null {
  try {
    if (!dataUrl.startsWith("data:")) return null;
    const commaIndex = dataUrl.indexOf(",");
    if (commaIndex === -1) return null;

    const header = dataUrl.slice(5, commaIndex);
    const mimeMatch = header.match(/^([^;]+)/);
    const mimeType = mimeMatch?.[1] || fallbackMime;
    const isBase64 = header.includes(";base64");
    const payload = dataUrl.slice(commaIndex + 1);

    if (isBase64) {
      const binary = window.atob(payload);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new Blob([bytes], { type: mimeType });
    }

    return new Blob([decodeURIComponent(payload)], { type: mimeType });
  } catch {
    return null;
  }
}

export function canUseNativeFileShare(mimeType = "application/pdf"): boolean {
  if (typeof navigator === "undefined" || typeof File === "undefined") {
    return false;
  }
  if (typeof navigator.share !== "function") {
    return false;
  }
  if (typeof navigator.canShare !== "function") {
    return false;
  }
  try {
    const probe = new File(["ok"], "probe", { type: mimeType });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

/**
 * Usa la hoja nativa de compartir de iOS / Android (Web Share API Level 2)
 * cuando está disponible, ideal para guardar archivos en Archivos / Drive o abrir PDFs.
 */
export async function shareLocalFile(
  blob: Blob,
  filename: string,
  title?: string,
): Promise<"shared" | "cancelled" | "unsupported"> {
  if (typeof navigator === "undefined" || typeof File === "undefined") {
    return "unsupported";
  }
  if (typeof navigator.share !== "function") {
    return "unsupported";
  }

  try {
    const file = new File([blob], filename, {
      type: blob.type || "application/octet-stream",
    });
    if (
      typeof navigator.canShare === "function" &&
      !navigator.canShare({ files: [file] })
    ) {
      return "unsupported";
    }
    await navigator.share({
      files: [file],
      title: title || filename,
    });
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return "cancelled";
    }
    return "unsupported";
  }
}

/**
 * Descarga un Blob mediante URL temporal con margen amplio de revocación (60 s)
 * para evitar cortes en iOS Safari, Android Chrome y WebViews de Capacitor.
 */
export function downloadBlobFile(blob: Blob, filename: string): boolean {
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.rel = "noopener noreferrer";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return true;
  } catch {
    return false;
  }
}

export function downloadBackupFile(jsonContent: string, filename: string): boolean {
  const blob = new Blob([jsonContent], {
    type: "application/json;charset=utf-8",
  });
  return downloadBlobFile(blob, filename);
}

export function slugifyFilename(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 42) || "cuaderno"
  );
}

export function parseAndValidateBackup(
  rawText: string,
): ParsedBackupResult | ParsedBackupError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error:
        "El archivo no es un JSON válido. Selecciona una copia generada por la aplicación.",
    };
  }

  // Formato v1 estándar de copia de seguridad o estado guardado v2
  if (isObjectRecord(parsed) && Array.isArray(parsed.trips)) {
    const validTrips = parsed.trips.filter(looksLikeTrip);
    if (validTrips.length === 0) {
      return {
        ok: false,
        error: "La copia no contiene ningún cuaderno válido para importar.",
      };
    }
    return {
      ok: true,
      trips: validTrips,
      activeTripId:
        typeof parsed.activeTripId === "string"
          ? parsed.activeTripId
          : undefined,
      scope: parsed.scope === "single" ? "single" : "all",
      exportedAt:
        typeof parsed.exportedAt === "string" ? parsed.exportedAt : undefined,
    };
  }

  // Retrocompatibilidad: archivo con un único cuaderno raíz
  if (looksLikeTrip(parsed)) {
    return {
      ok: true,
      trips: [parsed],
      activeTripId: typeof parsed.id === "string" ? parsed.id : undefined,
      scope: "single",
    };
  }

  // Retrocompatibilidad: array directo de cuadernos
  if (Array.isArray(parsed)) {
    const validTrips = parsed.filter(looksLikeTrip);
    if (validTrips.length > 0) {
      return {
        ok: true,
        trips: validTrips,
        scope: validTrips.length === 1 ? "single" : "all",
      };
    }
  }

  return {
    ok: false,
    error: "No se reconoció el formato de copia de seguridad de Diario de Viajes.",
  };
}

/**
 * Abre un PDF guardado en local mediante Blob URL con fallback compatible
 * cuando un navegador móvil o WebView bloquea window.open.
 */
export function openPdfDataUrlInNewTab(dataUrl: string): boolean {
  try {
    let targetUrl = dataUrl;
    let shouldRevoke = false;

    if (dataUrl.startsWith("data:")) {
      const blob = dataUrlToBlob(dataUrl, "application/pdf");
      if (!blob) return false;
      targetUrl = URL.createObjectURL(blob);
      shouldRevoke = true;
    }

    const opened = window.open(targetUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      // Fallback en navegadores móviles / WebViews que bloquean window.open
      const link = document.createElement("a");
      link.href = targetUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    if (shouldRevoke) {
      window.setTimeout(() => URL.revokeObjectURL(targetUrl), 60_000);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Descarga un archivo local guardado como data URL convirtiéndolo primero a Blob
 * para evitar límites de URL largos en iOS Safari y Android Chrome/WebView.
 */
export function downloadDataUrlFile(
  dataUrl: string,
  filename: string,
  fallbackMime = "application/pdf",
): boolean {
  const blob = dataUrlToBlob(dataUrl, fallbackMime);
  if (blob) {
    return downloadBlobFile(blob, filename);
  }
  try {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.rel = "noopener noreferrer";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
