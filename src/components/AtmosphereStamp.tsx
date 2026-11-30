"use client";

import {
  CloudRain,
  Coffee,
  Compass,
  Laugh,
  Sparkles,
  Sun,
  Sunset,
  UtensilsCrossed,
} from "lucide-react";
import { localizeAtmosphereTagMeta, useLocale } from "@/lib/i18n";
import {
  getAtmosphereTagMeta,
  type AtmosphereTag,
} from "@/types/travel";

interface AtmosphereIconProps {
  tag: AtmosphereTag;
  className?: string;
}

export function AtmosphereIcon({
  tag,
  className = "h-3.5 w-3.5",
}: AtmosphereIconProps) {
  switch (tag) {
    case "sol":
      return <Sun className={className} aria-hidden="true" />;
    case "lluvia":
      return <CloudRain className={className} aria-hidden="true" />;
    case "atardecer":
      return <Sunset className={className} aria-hidden="true" />;
    case "risas":
      return <Laugh className={className} aria-hidden="true" />;
    case "relax":
      return <Coffee className={className} aria-hidden="true" />;
    case "descubrimiento":
      return <Compass className={className} aria-hidden="true" />;
    case "magia":
      return <Sparkles className={className} aria-hidden="true" />;
    case "gastronomia":
      return <UtensilsCrossed className={className} aria-hidden="true" />;
  }
}

interface AtmosphereStampProps {
  tag: AtmosphereTag;
  compact?: boolean;
  minimal?: boolean;
}

/**
 * Sello / retazo artesanal local de ambiente o emoción (0 llamadas externas).
 */
export function AtmosphereStamp({
  tag,
  compact = false,
  minimal = false,
}: AtmosphereStampProps) {
  const { locale } = useLocale();
  const meta = localizeAtmosphereTagMeta(getAtmosphereTagMeta(tag), locale);

  if (minimal) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
        <AtmosphereIcon tag={tag} className="h-3 w-3 text-zinc-500" />
        <span>{meta.label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-dashed font-semibold tracking-wide shadow-[0_1px_2px_rgba(43,33,27,0.06)] ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      } ${meta.badgeClasses}`}
    >
      <AtmosphereIcon
        tag={tag}
        className={compact ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0"}
      />
      <span>{meta.label}</span>
    </span>
  );
}
