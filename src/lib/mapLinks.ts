/**
 * Utilidades 100 % locales para generar y validar enlaces de «Cómo llegar»
 * sin APIs externas de pago ni llamadas en segundo plano.
 */

export function sanitizeCustomDirectionsUrl(
  rawUrl?: string,
): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("geo:")
  ) {
    return trimmed;
  }

  // Bloquea esquemas inseguros (javascript:, data:, vbscript:, etc.)
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return undefined;
  }

  // Permite pegar dominios de mapas sin protocolo (ej. maps.google.com/...)
  if (trimmed.includes(".") && !trimmed.includes(" ")) {
    return `https://${trimmed}`;
  }

  return undefined;
}

export interface DirectionsLinkOptions {
  customUrl?: string;
  location?: string;
  destination?: string;
}

export function buildDirectionsUrl({
  customUrl,
  location,
  destination,
}: DirectionsLinkOptions): string | null {
  const safeCustom = sanitizeCustomDirectionsUrl(customUrl);
  if (safeCustom) {
    return safeCustom;
  }

  const cleanLocation = location?.trim();
  if (!cleanLocation) {
    return null;
  }

  const cleanDestination = destination
    ?.replaceAll("·", ",")
    .replace(/\s+/g, " ")
    .trim();

  // Si la ubicación ya parece incluir ciudad/zona (contiene coma), se usa tal cual;
  // si es corta (ej. "Chiado" o "Miradouro da Senhora do Monte"), añadimos el contexto del destino.
  const query =
    cleanDestination &&
    !cleanLocation.includes(",") &&
    !cleanLocation.toLowerCase().includes(cleanDestination.toLowerCase())
      ? `${cleanLocation}, ${cleanDestination}`
      : cleanLocation;

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}
