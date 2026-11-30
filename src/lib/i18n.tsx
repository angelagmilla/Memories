"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AtmosphereTag,
  AtmosphereTagMeta,
  CategoryMeta,
  EntryCategory,
  EssentialCategory,
  EssentialCategoryMeta,
  ExpenseCategory,
  ExpenseCategoryMeta,
  MeetupContributionCategory,
  MeetupContributionCategoryMeta,
  NextTimeCategory,
  NextTimeCategoryMeta,
  ReminderType,
  ReminderTypeMeta,
  TripKind,
  TripKindMeta,
  WalletPassMeta,
  WalletPassType,
} from "@/types/travel";

export type AppLocale = "es" | "en";

export const STORAGE_LOCALE_KEY = "diario-viajes:locale:v1";

interface LocaleContextValue {
  locale: AppLocale;
  isEn: boolean;
  setLocale: (next: AppLocale) => void;
  t: (es: string, en: string) => string;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: "es",
  isEn: false,
  setLocale: () => {},
  t: (es) => es,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  // Arranque siempre en "es" en SSR y primer render cliente para garantizar 0 errores de hidratación
  const [locale, setLocaleState] = useState<AppLocale>("es");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LOCALE_KEY);
      if (saved === "en" || saved === "es") {
        setLocaleState(saved);
      }
    } catch {
      // Sin acción si localStorage no está disponible
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_LOCALE_KEY, locale);
    } catch {
      // Sin acción
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.title =
        locale === "en"
          ? "Memories · Travel Diary & Vintage Scrapbook"
          : "Memories · Diario de Viajes y Álbum Scrapbook";
    }
  }, [locale, hydrated]);

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next);
  }, []);

  const t = useCallback(
    (es: string, en: string) => (locale === "en" ? en : es),
    [locale],
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      isEn: locale === "en",
      setLocale,
      t,
    }),
    [locale, setLocale, t],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

const TRIP_KIND_EN: Record<
  TripKind,
  Omit<TripKindMeta, "id">
> = {
  clasico: {
    label: "Classic / geographic trip",
    shortLabel: "Classic trip",
    description:
      "Getaways, road trips, and holidays with flights, stays, restaurants, activities, photos, and pass Wallet.",
    coverBadge: "Travel notebook · Classic route",
    destinationLabel: "Destination or route",
    destinationPlaceholder: "e.g. Portugal · Lisbon & Sintra",
    travelersLabel: "Travelers",
    travelersPlaceholder: "e.g. 2 travelers",
    titlePlaceholder: "e.g. Getaway to Lisbon & Sintra",
    subtitlePlaceholder:
      "e.g. Travel diary between viewpoints, trams, and cozy cafés",
  },
  baby_trip: {
    label: "Personal journey · Baby trip",
    shortLabel: "Baby trip",
    description:
      "Diary and album from pregnancy through baby's milestones: ultrasounds, checkups, first times, photos, and letters.",
    coverBadge: "Personal journey · Baby trip",
    destinationLabel: "Stage or special place",
    destinationPlaceholder: "e.g. From pregnancy to year one · Home",
    travelersLabel: "Family / protagonists",
    travelersPlaceholder: "e.g. Mom, Dad & Leo",
    titlePlaceholder: "e.g. Baby trip · Welcoming Leo",
    subtitlePlaceholder:
      "e.g. From the first heartbeat ultrasound to the very first steps",
  },
  reto_personal: {
    label: "Personal challenges",
    shortLabel: "Challenge",
    description:
      "Multi-stage trails, treks, sports challenges, or personal goals with bibs, mountain huts, milestones, and logbook.",
    coverBadge: "Personal challenge · Multi-stage",
    destinationLabel: "Route, trek, or goal",
    destinationPlaceholder: "e.g. Picos Mountain Traverse · 42 km",
    travelersLabel: "Participants / team",
    travelersPlaceholder: "e.g. Solo / Mountain crew",
    titlePlaceholder: "e.g. Picos Traverse · 3 stages",
    subtitlePlaceholder:
      "e.g. Logbook of training, stages, huts, and crossing the finish line",
  },
  quedada: {
    label: "Gatherings & meetups",
    shortLabel: "Meetup",
    description:
      "Friend hangouts, lunches, dinners, group weekends, or celebrations with shopping assignments and guitar songbook.",
    coverBadge: "Meetup · Friends & sing-along",
    destinationLabel: "Gathering spot",
    destinationPlaceholder: "e.g. Mountain cabin · Courtyard",
    travelersLabel: "Group / attendees",
    travelersPlaceholder: "e.g. Angela, Marcos, Lucia & Dani",
    titlePlaceholder: "e.g. Autumn BBQ & acoustic guitars",
    subtitlePlaceholder:
      "e.g. Weekend meetup with grilling, toasts, and songs by the fire",
  },
};

export function localizeTripKindMeta(
  meta: TripKindMeta,
  locale: AppLocale,
): TripKindMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...TRIP_KIND_EN[meta.id],
  };
}

const CATEGORY_EN: Record<
  TripKind,
  Record<
    EntryCategory,
    Pick<CategoryMeta, "label" | "pluralLabel" | "stampLabel" | "placeholderTitle">
  >
> = {
  clasico: {
    vuelo: {
      label: "Flight",
      pluralLabel: "Flights",
      stampLabel: "BOARDING PASS",
      placeholderTitle: "e.g. Flight Madrid → Lisbon (IB3102)",
    },
    alojamiento: {
      label: "Stay",
      pluralLabel: "Stays",
      stampLabel: "LUGGAGE TAG",
      placeholderTitle: "e.g. Check-in at Casa do Bairro Alto",
    },
    restaurante: {
      label: "Dining",
      pluralLabel: "Restaurants",
      stampLabel: "BISTRO NOTE",
      placeholderTitle: "e.g. Dinner at Taberna da Rua das Flores",
    },
    actividad: {
      label: "Activity",
      pluralLabel: "Activities",
      stampLabel: "PASS & ROUTE",
      placeholderTitle: "e.g. Visit to Quinta da Regaleira",
    },
    foto: {
      label: "Photo",
      pluralLabel: "Photos",
      stampLabel: "35MM PRINT",
      placeholderTitle: "e.g. Sunset over the Tagus river",
    },
    nota: {
      label: "Note",
      pluralLabel: "Notes",
      stampLabel: "FIELD JOURNAL",
      placeholderTitle: "e.g. First impressions from our walk",
    },
  },
  baby_trip: {
    vuelo: {
      label: "Checkup / Scan",
      pluralLabel: "Checkups & scans",
      stampLabel: "CHECKUP · SCAN",
      placeholderTitle: "e.g. Week 20 ultrasound or pediatrician visit",
    },
    alojamiento: {
      label: "Stage / Nest",
      pluralLabel: "Stages & prep",
      stampLabel: "STAGE · HOME",
      placeholderTitle: "e.g. Setting up the crib and nursery",
    },
    restaurante: {
      label: "Care",
      pluralLabel: "Care & feeding",
      stampLabel: "CARE · FEEDING",
      placeholderTitle: "e.g. First puree or weight check",
    },
    actividad: {
      label: "Milestone / 1st",
      pluralLabel: "Baby milestones",
      stampLabel: "BABY MILESTONE",
      placeholderTitle: "e.g. First smile, first tooth, or first steps",
    },
    foto: {
      label: "Photo / Scan",
      pluralLabel: "Photos & scans",
      stampLabel: "ALBUM · MEMORY",
      placeholderTitle: "e.g. Ultrasound keepsake or tiny booties",
    },
    nota: {
      label: "Letter / Note",
      pluralLabel: "Letters & notes",
      stampLabel: "BABY DIARY",
      placeholderTitle: "e.g. Letter from the day we heard your heartbeat",
    },
  },
  reto_personal: {
    vuelo: {
      label: "Start / Route",
      pluralLabel: "Starts & transfers",
      stampLabel: "START · CHECKPOINT",
      placeholderTitle: "e.g. Bib pickup or transfer to trailhead",
    },
    alojamiento: {
      label: "Hut / Base",
      pluralLabel: "Huts & camps",
      stampLabel: "HUT · BASECAMP",
      placeholderTitle: "e.g. Night at Vega Alta Mountain Hut",
    },
    restaurante: {
      label: "Refuel",
      pluralLabel: "Refuel stops",
      stampLabel: "ENERGY · STOP",
      placeholderTitle: "e.g. Recovery dinner or aid station",
    },
    actividad: {
      label: "Stage / Goal",
      pluralLabel: "Stages & goals",
      stampLabel: "STAGE · GOAL",
      placeholderTitle: "e.g. Stage 1 (18 km) or Summit reached",
    },
    foto: {
      label: "Summit Photo",
      pluralLabel: "Achievement photos",
      stampLabel: "SUMMIT · CARD",
      placeholderTitle: "e.g. Sunrise on the ridge or finish line photo",
    },
    nota: {
      label: "Logbook",
      pluralLabel: "Challenge logbook",
      stampLabel: "CHALLENGE LOG",
      placeholderTitle: "e.g. Leg feelings, pace, and gear notes",
    },
  },
  quedada: {
    vuelo: {
      label: "Arrival / Plan",
      pluralLabel: "Arrivals & plans",
      stampLabel: "MEETING POINT",
      placeholderTitle: "e.g. Cars arriving and room assignment",
    },
    alojamiento: {
      label: "House / Spot",
      pluralLabel: "Houses & venues",
      stampLabel: "HOUSE · GROUP",
      placeholderTitle: "e.g. El Pinar Cabin · Keys & garden",
    },
    restaurante: {
      label: "Food / Drinks",
      pluralLabel: "Meals & drinks",
      stampLabel: "TABLE & TOAST",
      placeholderTitle: "e.g. Noon BBQ or aperitif on the porch",
    },
    actividad: {
      label: "Hangout / Music",
      pluralLabel: "Plans & music",
      stampLabel: "MUSIC · HANGOUT",
      placeholderTitle: "e.g. Acoustic guitar jam by the fireplace",
    },
    foto: {
      label: "Group Photo",
      pluralLabel: "Group photos",
      stampLabel: "GROUP MEMORY",
      placeholderTitle: "e.g. Sunset group photo on the porch",
    },
    nota: {
      label: "Story / Note",
      pluralLabel: "Stories & quotes",
      stampLabel: "MEETUP NOTE",
      placeholderTitle: "e.g. Best quotes of the night & next plans",
    },
  },
};

export function localizeCategoryMeta(
  meta: CategoryMeta,
  tripKind: TripKind,
  locale: AppLocale,
): CategoryMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...CATEGORY_EN[tripKind][meta.id],
  };
}

const WALLET_PASS_EN: Record<
  TripKind,
  Record<
    WalletPassType,
    Pick<
      WalletPassMeta,
      "label" | "shortLabel" | "stampLabel" | "placeholderTitle" | "placeholderLocation"
    >
  >
> = {
  clasico: {
    embarque: {
      label: "Boarding pass / transport ticket",
      shortLabel: "Boarding",
      stampLabel: "BOARDING · TRANSIT",
      placeholderTitle: "e.g. Boarding pass MAD → LIS (IB3102)",
      placeholderLocation: "e.g. Terminal 4 · Gate H14 · Seat 12A",
    },
    entrada: {
      label: "Excursion / museum ticket",
      shortLabel: "Ticket",
      stampLabel: "TICKET · ENTRY",
      placeholderTitle: "e.g. Quinta da Regaleira entry (2 adults)",
      placeholderLocation: "e.g. Main gate · North ticket booth",
    },
    reserva: {
      label: "Stay / restaurant / service booking",
      shortLabel: "Booking",
      stampLabel: "CONFIRMED BOOKING",
      placeholderTitle: "e.g. Casa do Bairro Alto confirmation",
      placeholderLocation: "e.g. Rua da Rosa 148, Lisbon",
    },
  },
  baby_trip: {
    embarque: {
      label: "Medical appointment / ultrasound slip",
      shortLabel: "Checkup / Scan",
      stampLabel: "CHECKUP · SCAN",
      placeholderTitle: "e.g. Week 20 ultrasound appointment",
      placeholderLocation: "e.g. Obstetrics Unit · Room 4B",
    },
    entrada: {
      label: "Workshop / class / special session",
      shortLabel: "Session",
      stampLabel: "SESSION · EVENT",
      placeholderTitle: "e.g. Newborn photo session or prenatal class",
      placeholderLocation: "e.g. Warm Light Studio · Room 2",
    },
    reserva: {
      label: "Clinic / service / baby booking",
      shortLabel: "Booking",
      stampLabel: "CARE · BOOKING",
      placeholderTitle: "e.g. Stroller reservation or pediatric visit",
      placeholderLocation: "e.g. Maternity Clinic · Floor 2",
    },
  },
  reto_personal: {
    embarque: {
      label: "Race bib / credential / start transfer",
      shortLabel: "Bib / Pass",
      stampLabel: "BIB · CREDENTIAL",
      placeholderTitle: "e.g. Bib #0418 · Picos Traverse",
      placeholderLocation: "e.g. Start arch · Bib check-in",
    },
    entrada: {
      label: "Stage pass / park or race permit",
      shortLabel: "Stage pass",
      stampLabel: "STAGE · PERMIT",
      placeholderTitle: "e.g. Summit access permit or race entry",
      placeholderLocation: "e.g. Stage 2 checkpoint",
    },
    reserva: {
      label: "Mountain hut / hostel / registration",
      shortLabel: "Hut / Reg.",
      stampLabel: "HUT · REGISTRATION",
      placeholderTitle: "e.g. Vega Alta Mountain Hut (half board)",
      placeholderLocation: "e.g. Collado de la Vega trail · 1,680 m",
    },
  },
  quedada: {
    embarque: {
      label: "Access code / directions / carpool",
      shortLabel: "Access / Route",
      stampLabel: "GROUP · ACCESS",
      placeholderTitle: "e.g. Gate code or carpool details",
      placeholderLocation: "e.g. Pine Road 14 · Side parking",
    },
    entrada: {
      label: "Group ticket / activity plan",
      shortLabel: "Plan / Ticket",
      stampLabel: "GROUP PLAN",
      placeholderTitle: "e.g. Concert tickets or winery tour",
      placeholderLocation: "e.g. Main entrance · Group of 6",
    },
    reserva: {
      label: "Cabin / table / catering booking",
      shortLabel: "Cabin / Table",
      stampLabel: "MEETUP BOOKING",
      placeholderTitle: "e.g. El Pinar Cabin or Saturday dinner table",
      placeholderLocation: "e.g. Check-in 4:00 PM · Lockbox keys",
    },
  },
};

export function localizeWalletPassMeta(
  meta: WalletPassMeta,
  tripKind: TripKind,
  locale: AppLocale,
): WalletPassMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...WALLET_PASS_EN[tripKind][meta.id],
  };
}

const REMINDER_TYPE_EN: Record<
  ReminderType,
  Pick<
    ReminderTypeMeta,
    "label" | "shortLabel" | "placeholderTitle" | "placeholderMessage"
  >
> = {
  pago: {
    label: "Advance payment",
    shortLabel: "Payment",
    placeholderTitle: "e.g. Pay deposit or registration fee",
    placeholderMessage:
      "Check card fees, confirm transfer, and keep receipt handy.",
  },
  reserva: {
    label: "Pending booking",
    shortLabel: "Booking",
    placeholderTitle: "e.g. Confirm check-in, bib, or table time",
    placeholderMessage:
      "Confirm schedule ahead of time and save the pass in your Wallet.",
  },
  pago_reserva: {
    label: "Payment & booking",
    shortLabel: "Pay + book",
    placeholderTitle: "e.g. Timed tickets, insurance, or group booking",
    placeholderMessage:
      "Check availability, pay in advance, and attach the receipt to Wallet.",
  },
};

export function localizeReminderTypeMeta(
  meta: ReminderTypeMeta,
  locale: AppLocale,
): ReminderTypeMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...REMINDER_TYPE_EN[meta.id],
  };
}

const ESSENTIAL_CAT_EN: Record<
  EssentialCategory,
  Pick<EssentialCategoryMeta, "label" | "shortLabel" | "placeholderName">
> = {
  cafe: {
    label: "Café / Bakery",
    shortLabel: "Café",
    placeholderName: "e.g. Fabrica Coffee Roasters or Casa Piriquita",
  },
  restaurante: {
    label: "Restaurant",
    shortLabel: "Restaurant",
    placeholderName: "e.g. Taberna da Rua das Flores",
  },
  mirador: {
    label: "Viewpoint / Walk",
    shortLabel: "Viewpoint",
    placeholderName: "e.g. Miradouro da Senhora do Monte",
  },
  tienda: {
    label: "Shop / Bookshop",
    shortLabel: "Shop",
    placeholderName: "e.g. Bertrand Bookshop or ceramic workshop",
  },
  rincon: {
    label: "Hidden gem",
    shortLabel: "Hidden gem",
    placeholderName: "e.g. Quiet square, gallery, or tiled alley",
  },
};

export function localizeEssentialCategoryMeta(
  meta: EssentialCategoryMeta,
  locale: AppLocale,
): EssentialCategoryMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...ESSENTIAL_CAT_EN[meta.id],
  };
}

const EXPENSE_CAT_EN: Record<ExpenseCategory, string> = {
  transporte: "Transport",
  alojamiento: "Stay",
  comida: "Food & Drinks",
  entradas: "Tickets",
  otros: "Other",
};

export function localizeExpenseCategoryMeta(
  meta: ExpenseCategoryMeta,
  locale: AppLocale,
): ExpenseCategoryMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    label: EXPENSE_CAT_EN[meta.id],
  };
}

const MEETUP_CONTRIB_EN: Record<
  MeetupContributionCategory,
  Pick<MeetupContributionCategoryMeta, "label" | "shortLabel" | "placeholderItem">
> = {
  comida: {
    label: "Food",
    shortLabel: "Food",
    placeholderItem: "e.g. BBQ meats, fresh salad, artisan bread",
  },
  bebida: {
    label: "Drinks",
    shortLabel: "Drinks",
    placeholderItem: "e.g. Craft beers, red wine, sodas, and water",
  },
  hielo_menaje: {
    label: "Ice & supplies",
    shortLabel: "Ice / Gear",
    placeholderItem: "e.g. 3 bags of ice, charcoal, napkins, cups",
  },
  extras: {
    label: "Extras / Dessert",
    shortLabel: "Extras",
    placeholderItem: "e.g. Homemade cake, coffee, speaker, guitar picks",
  },
};

export function localizeMeetupContributionCategoryMeta(
  meta: MeetupContributionCategoryMeta,
  locale: AppLocale,
): MeetupContributionCategoryMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...MEETUP_CONTRIB_EN[meta.id],
  };
}

const ATMOSPHERE_EN: Record<
  AtmosphereTag,
  Pick<AtmosphereTagMeta, "label" | "stampCode">
> = {
  sol: { label: "Sunny", stampCode: "SUNNY" },
  lluvia: { label: "Rainy", stampCode: "RAIN" },
  atardecer: { label: "Sunset", stampCode: "GOLDEN HOUR" },
  risas: { label: "Laughs", stampCode: "LAUGHS" },
  relax: { label: "Relax", stampCode: "CHILL" },
  descubrimiento: { label: "Discovery", stampCode: "DISCOVERY" },
  magia: { label: "Magical", stampCode: "SPECIAL" },
  gastronomia: { label: "Tasty", stampCode: "FLAVORS" },
};

export function localizeAtmosphereTagMeta(
  meta: AtmosphereTagMeta,
  locale: AppLocale,
): AtmosphereTagMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    ...ATMOSPHERE_EN[meta.id],
  };
}

const NEXT_TIME_EN: Record<NextTimeCategory, string> = {
  lugar: "Place",
  plan: "Plan",
  idea: "Idea",
  pendiente: "To do",
};

export function localizeNextTimeCategoryMeta(
  meta: NextTimeCategoryMeta,
  locale: AppLocale,
): NextTimeCategoryMeta {
  if (locale !== "en") return meta;
  return {
    ...meta,
    label: NEXT_TIME_EN[meta.id],
  };
}
