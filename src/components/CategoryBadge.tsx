"use client";

import {
  Baby,
  BedDouble,
  Camera,
  Compass,
  Flag,
  Heart,
  Home,
  Mountain,
  Music,
  Plane,
  Sparkles,
  Stethoscope,
  StickyNote,
  Tent,
  Users,
  Utensils,
} from "lucide-react";
import { localizeCategoryMeta, useLocale } from "@/lib/i18n";
import {
  getCategoryMeta,
  type EntryCategory,
  type TripKind,
} from "@/types/travel";

interface CategoryIconProps {
  category: EntryCategory;
  tripKind?: TripKind;
  className?: string;
}

export function CategoryIcon({
  category,
  tripKind = "clasico",
  className = "h-4 w-4",
}: CategoryIconProps) {
  if (tripKind === "baby_trip") {
    switch (category) {
      case "vuelo":
        return <Stethoscope className={className} aria-hidden="true" />;
      case "alojamiento":
        return <Home className={className} aria-hidden="true" />;
      case "restaurante":
        return <Baby className={className} aria-hidden="true" />;
      case "actividad":
        return <Sparkles className={className} aria-hidden="true" />;
      case "foto":
        return <Camera className={className} aria-hidden="true" />;
      case "nota":
        return <Heart className={className} aria-hidden="true" />;
    }
  }

  if (tripKind === "reto_personal") {
    switch (category) {
      case "vuelo":
        return <Flag className={className} aria-hidden="true" />;
      case "alojamiento":
        return <Tent className={className} aria-hidden="true" />;
      case "restaurante":
        return <Utensils className={className} aria-hidden="true" />;
      case "actividad":
        return <Mountain className={className} aria-hidden="true" />;
      case "foto":
        return <Camera className={className} aria-hidden="true" />;
      case "nota":
        return <StickyNote className={className} aria-hidden="true" />;
    }
  }

  if (tripKind === "quedada") {
    switch (category) {
      case "vuelo":
        return <Users className={className} aria-hidden="true" />;
      case "alojamiento":
        return <Home className={className} aria-hidden="true" />;
      case "restaurante":
        return <Utensils className={className} aria-hidden="true" />;
      case "actividad":
        return <Music className={className} aria-hidden="true" />;
      case "foto":
        return <Camera className={className} aria-hidden="true" />;
      case "nota":
        return <StickyNote className={className} aria-hidden="true" />;
    }
  }

  switch (category) {
    case "vuelo":
      return <Plane className={className} aria-hidden="true" />;
    case "alojamiento":
      return <BedDouble className={className} aria-hidden="true" />;
    case "restaurante":
      return <Utensils className={className} aria-hidden="true" />;
    case "actividad":
      return <Compass className={className} aria-hidden="true" />;
    case "foto":
      return <Camera className={className} aria-hidden="true" />;
    case "nota":
      return <StickyNote className={className} aria-hidden="true" />;
  }
}

interface CategoryBadgeProps {
  category: EntryCategory;
  tripKind?: TripKind;
}

export function CategoryBadge({
  category,
  tripKind = "clasico",
}: CategoryBadgeProps) {
  const { locale } = useLocale();
  const meta = localizeCategoryMeta(
    getCategoryMeta(category, tripKind),
    tripKind,
    locale,
  );
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-dashed px-2.5 py-1 text-xs font-semibold tracking-wide ${meta.badgeClasses}`}
    >
      <CategoryIcon category={category} tripKind={tripKind} className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}
