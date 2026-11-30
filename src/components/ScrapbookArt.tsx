import type { EntryCategory, TripKind } from "@/types/travel";

export type DoodleKind =
  | "plane"
  | "house"
  | "dining"
  | "tram"
  | "castle"
  | "sunset"
  | "camera"
  | "notebook"
  | "baby_scan"
  | "baby_star"
  | "baby_care"
  | "challenge_mountain"
  | "challenge_medal"
  | "challenge_pack"
  | "meetup_guitar"
  | "meetup_toast";

interface EventDoodleProps {
  category: EntryCategory;
  tripKind?: TripKind;
  title: string;
  location?: string;
  notes?: string;
  className?: string;
}

/**
 * Selecciona un pequeño dibujo temático determinista (100 % local y sin aleatoriedad)
 * a partir del tipo de viaje, el contenido del recuerdo o su categoría.
 */
export function resolveDoodleKind(
  category: EntryCategory,
  title: string,
  location?: string,
  notes?: string,
  tripKind: TripKind = "clasico",
): DoodleKind {
  const haystack = `${title} ${location ?? ""} ${notes ?? ""}`.toLowerCase();

  if (tripKind === "baby_trip") {
    if (
      haystack.includes("ecograf") ||
      haystack.includes("latido") ||
      haystack.includes("obstetric") ||
      haystack.includes("embarazo")
    ) {
      return "baby_scan";
    }
    if (
      haystack.includes("papilla") ||
      haystack.includes("lactancia") ||
      haystack.includes("pediatr") ||
      haystack.includes("peso") ||
      category === "restaurante"
    ) {
      return "baby_care";
    }
    if (category === "foto") return "camera";
    if (category === "nota") return "notebook";
    if (category === "alojamiento") return "house";
    if (category === "vuelo") return "baby_scan";
    return "baby_star";
  }

  if (tripKind === "reto_personal") {
    if (
      haystack.includes("meta") ||
      haystack.includes("logro") ||
      haystack.includes("sello") ||
      haystack.includes("dorsal") ||
      haystack.includes("prueba")
    ) {
      return "challenge_medal";
    }
    if (
      haystack.includes("mochila") ||
      haystack.includes("preparaci") ||
      haystack.includes("material") ||
      category === "vuelo"
    ) {
      return "challenge_pack";
    }
    if (category === "alojamiento") return "house";
    if (category === "restaurante") return "dining";
    if (category === "nota") return "notebook";
    if (category === "foto") return "challenge_mountain";
    return "challenge_mountain";
  }

  if (tripKind === "quedada") {
    if (
      haystack.includes("guitarra") ||
      haystack.includes("canción") ||
      haystack.includes("cancion") ||
      haystack.includes("música") ||
      haystack.includes("musica") ||
      haystack.includes("acústic") ||
      haystack.includes("sobremesa") ||
      category === "actividad"
    ) {
      return "meetup_guitar";
    }
    if (
      haystack.includes("brindis") ||
      haystack.includes("vermut") ||
      haystack.includes("barbacoa") ||
      haystack.includes("cena") ||
      haystack.includes("vino") ||
      category === "restaurante"
    ) {
      return "meetup_toast";
    }
    if (category === "alojamiento") return "house";
    if (category === "foto") return "camera";
    if (category === "nota") return "notebook";
    return "meetup_toast";
  }

  if (
    haystack.includes("tranv") ||
    haystack.includes("elevador") ||
    haystack.includes("tren")
  ) {
    return "tram";
  }
  if (
    haystack.includes("quinta") ||
    haystack.includes("sintra") ||
    haystack.includes("palacio") ||
    haystack.includes("castillo") ||
    haystack.includes("torre")
  ) {
    return "castle";
  }
  if (
    haystack.includes("atardecer") ||
    haystack.includes("mirador") ||
    haystack.includes("miradouro") ||
    haystack.includes("tajo") ||
    haystack.includes("playa")
  ) {
    return "sunset";
  }
  if (
    haystack.includes("vuelo") ||
    haystack.includes("aeropuerto") ||
    haystack.includes("terminal")
  ) {
    return "plane";
  }

  switch (category) {
    case "vuelo":
      return "plane";
    case "alojamiento":
      return "house";
    case "restaurante":
      return "dining";
    case "actividad":
      return "tram";
    case "foto":
      return "camera";
    case "nota":
      return "notebook";
  }
}

export function EventDoodle({
  category,
  tripKind = "clasico",
  title,
  location,
  notes,
  className = "h-12 w-12",
}: EventDoodleProps) {
  const kind = resolveDoodleKind(category, title, location, notes, tripKind);

  switch (kind) {
    case "challenge_mountain":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D5E8DA" opacity="0.78" />
          <path
            d="M11 45 L26 23 L37 36 L44 28 L54 45 Z"
            fill="#4B7B5D"
            stroke="#244734"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M22 29 L26 23 L30 29 L26 27 Z" fill="#FFFDF8" />
          <line
            x1="26"
            y1="23"
            x2="26"
            y2="13"
            stroke="#5A3727"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon points="26,13 36,16.5 26,20" fill="#C45638" />
          <circle cx="46" cy="18" r="4" fill="#E8B256" />
        </svg>
      );

    case "challenge_medal":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F8E3B8" opacity="0.78" />
          <path
            d="M22 14 L29 29 H35 L42 14"
            stroke="#2F5E43"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="32"
            cy="39"
            r="12"
            fill="#E8B254"
            stroke="#8B5315"
            strokeWidth="2"
          />
          <polygon
            points="32,31.5 34.2,36.5 39.5,37 35.5,40.5 36.7,45.5 32,42.8 27.3,45.5 28.5,40.5 24.5,37 29.8,36.5"
            fill="#FFFDF8"
          />
        </svg>
      );

    case "challenge_pack":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D8E8F0" opacity="0.72" />
          <path
            d="M25 19 C25 15 39 15 39 19"
            stroke="#2B5B78"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect
            x="19"
            y="19"
            width="26"
            height="30"
            rx="7"
            fill="#C76A49"
            stroke="#653120"
            strokeWidth="2"
          />
          <rect
            x="23"
            y="32"
            width="18"
            height="12"
            rx="3"
            fill="#F6E6CA"
            stroke="#653120"
            strokeWidth="1.6"
          />
          <line x1="25" y1="25" x2="39" y2="25" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="49" y1="18" x2="49" y2="49" stroke="#2F5E43" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M46 44 H52" stroke="#2F5E43" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "baby_scan":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D5E7F0" opacity="0.72" />
          <rect
            x="16"
            y="18"
            width="32"
            height="28"
            rx="6"
            fill="#283C4A"
            stroke="#244D67"
            strokeWidth="2"
          />
          <path
            d="M32 39 C32 39 23 33 23 27.5 C23 24.5 25.5 22.5 28 22.5 C29.8 22.5 31.2 23.5 32 25 C32.8 23.5 34.2 22.5 36 22.5 C38.5 22.5 41 24.5 41 27.5 C41 33 32 39 32 39 Z"
            fill="#F2B89B"
          />
          <path
            d="M19 41 H26 L29 37 L32 43 L35 39 L38 41 H45"
            stroke="#F4D39C"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "baby_star":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F6DFD5" opacity="0.78" />
          <path
            d="M27 16 C20 19 16 27 18 35 C20 43 28 48 36 46 C30 44 25 38 25 31 C25 24 25.5 19.5 27 16 Z"
            fill="#E4AF52"
            stroke="#8B5A1F"
            strokeWidth="1.6"
          />
          <polygon
            points="42,18 44.5,24 51,25 46,29.5 47.5,36 42,32.5 36.5,36 38,29.5 33,25 39.5,24"
            fill="#C96A4E"
          />
          <circle cx="44" cy="43" r="3" fill="#5D876B" />
        </svg>
      );

    case "baby_care":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F9E5BC" opacity="0.75" />
          <rect
            x="24"
            y="24"
            width="16"
            height="24"
            rx="5"
            fill="#FFFDF8"
            stroke="#9B5B1B"
            strokeWidth="2"
          />
          <rect
            x="26"
            y="19"
            width="12"
            height="5"
            rx="2"
            fill="#E6B257"
            stroke="#9B5B1B"
            strokeWidth="1.6"
          />
          <path
            d="M30 19 C30 14 34 14 34 19"
            fill="#F3CFA0"
            stroke="#9B5B1B"
            strokeWidth="1.6"
          />
          <path
            d="M28 31 H33 M28 36 H35 M28 41 H33"
            stroke="#C98A3A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "plane":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D5E7F0" opacity="0.65" />
          <path
            d="M11 43 C19 42, 24 38, 29 34"
            stroke="#2B5B78"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="2.5 3.5"
          />
          <path
            d="M49 17 L34 27 L22 23 L18 27 L28 33 L24 41 L18 40 L16 43 L24 46 L27 52 L30 50 L29 44 L37 38 L44 48 L47 44 L43 32 L52 21 C53 19.5 51 16 49 17 Z"
            fill="#FFFDF8"
            stroke="#244D67"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="18" r="3" fill="#FFFDF8" opacity="0.85" />
          <circle cx="24" cy="18" r="2.2" fill="#FFFDF8" opacity="0.85" />
        </svg>
      );

    case "house":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#EBD7E0" opacity="0.7" />
          <path
            d="M15 31 L32 16 L49 31"
            stroke="#73425B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18 30 L32 18 L46 30 Z" fill="#C76A58" opacity="0.85" />
          <rect
            x="20"
            y="30"
            width="24"
            height="19"
            rx="2"
            fill="#FFFDF8"
            stroke="#73425B"
            strokeWidth="2"
          />
          <rect
            x="28"
            y="38"
            width="8"
            height="11"
            rx="1.5"
            fill="#D8B3C3"
            stroke="#73425B"
            strokeWidth="1.6"
          />
          <rect x="23" y="33" width="4" height="4" rx="0.8" fill="#E6B86A" />
          <rect x="37" y="33" width="4" height="4" rx="0.8" fill="#E6B86A" />
          <circle
            cx="49"
            cy="44"
            r="3.5"
            fill="#F3D69B"
            stroke="#73425B"
            strokeWidth="1.6"
          />
          <path
            d="M52 44 H58 M56 44 V47"
            stroke="#73425B"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "dining":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F8E3B5" opacity="0.72" />
          <circle
            cx="32"
            cy="34"
            r="14"
            fill="#FFFDF8"
            stroke="#A55E1B"
            strokeWidth="2"
          />
          <circle
            cx="32"
            cy="34"
            r="9.5"
            stroke="#D69B41"
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
          <path
            d="M13 21 V29 C13 31 15 32 15 34 V47 M11 21 V27 M15 21 V27"
            stroke="#8B4D15"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M51 21 C53 24 53 30 51 33 V47"
            stroke="#8B4D15"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M28 16 C27 13.5 29.5 12 28.5 10 M35 16 C34 13.5 36.5 12 35.5 10"
            stroke="#C2643D"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "tram":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D7E8DA" opacity="0.72" />
          <path
            d="M25 14 H39 M32 14 L27 20 H37 L32 14"
            stroke="#2E5940"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect
            x="17"
            y="20"
            width="30"
            height="26"
            rx="5"
            fill="#EBB94D"
            stroke="#2E5940"
            strokeWidth="2"
          />
          <rect
            x="20"
            y="24"
            width="10"
            height="10"
            rx="1.5"
            fill="#FFFDF8"
            stroke="#2E5940"
            strokeWidth="1.5"
          />
          <rect
            x="34"
            y="24"
            width="10"
            height="10"
            rx="1.5"
            fill="#FFFDF8"
            stroke="#2E5940"
            strokeWidth="1.5"
          />
          <line x1="17" y1="38" x2="47" y2="38" stroke="#FFFDF8" strokeWidth="2.5" />
          <circle cx="23" cy="42" r="2" fill="#FFFDF8" />
          <circle cx="41" cy="42" r="2" fill="#FFFDF8" />
          <path
            d="M15 51 L22 46 M49 51 L42 46 M18 50 H46"
            stroke="#2E5940"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "castle":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#D5E7DA" opacity="0.75" />
          <path
            d="M10 47 Q32 39 54 47 L54 52 L10 52 Z"
            fill="#5D876B"
            opacity="0.7"
          />
          <rect
            x="24"
            y="25"
            width="16"
            height="22"
            rx="1.5"
            fill="#FFF7E6"
            stroke="#2E573F"
            strokeWidth="2"
          />
          <path
            d="M21 25 L32 13 L43 25 Z"
            fill="#C06444"
            stroke="#2E573F"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M29 47 V38 C29 36 35 36 35 38 V47" fill="#3C614B" />
          <ellipse cx="16" cy="39" rx="3.5" ry="8" fill="#3F6E52" />
          <ellipse cx="48" cy="39" rx="3.5" ry="8" fill="#3F6E52" />
        </svg>
      );

    case "sunset":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F8DDD1" opacity="0.78" />
          <circle cx="32" cy="31" r="10" fill="#E8A24A" />
          <path
            d="M32 14 V17 M20 19 L22 21 M44 19 L42 21 M15 31 H18 M46 31 H49"
            stroke="#B85334"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 38 C18 35, 24 41, 32 38 C40 35, 46 41, 52 38"
            stroke="#36627D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M16 44 C22 42, 28 46, 36 44 C42 42, 45 45, 49 44"
            stroke="#36627D"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      );

    case "camera":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F5D9CF" opacity="0.75" />
          <path
            d="M23 23 L26 18 H38 L41 23"
            fill="#C76749"
            stroke="#6C3323"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <rect
            x="14"
            y="23"
            width="36"
            height="24"
            rx="5"
            fill="#FFFDF8"
            stroke="#6C3323"
            strokeWidth="2"
          />
          <rect x="14" y="29" width="36" height="12" fill="#D57B5B" opacity="0.3" />
          <circle
            cx="32"
            cy="35"
            r="7.5"
            fill="#3B4D5C"
            stroke="#6C3323"
            strokeWidth="2"
          />
          <circle cx="32" cy="35" r="3.5" fill="#90B0C2" />
          <circle cx="43" cy="27" r="2" fill="#C85A32" />
        </svg>
      );

    case "notebook":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F2E2BD" opacity="0.75" />
          <rect
            x="17"
            y="16"
            width="26"
            height="33"
            rx="3"
            fill="#FFFDF7"
            stroke="#785834"
            strokeWidth="2"
          />
          <line x1="22" y1="16" x2="22" y2="49" stroke="#C86A4B" strokeWidth="1.6" />
          <path
            d="M26 24 H38 M26 30 H38 M26 36 H35"
            stroke="#9B7E5A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M40 43 L51 25 L54 27 L43 45 L38 47 Z"
            fill="#B85334"
            stroke="#653624"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "meetup_guitar":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#FBE6C5" opacity="0.82" />
          <path
            d="M23 47 C16 47 14 40 17 35 C19 32 22 31 23 28 C24 25 27 23 30 25 L36 31 C38 33 37 37 34 38 C32 39 31 42 30 44 C28 47 26 47 23 47 Z"
            fill="#C97C3A"
            stroke="#6C3917"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="25.5" cy="37.5" r="3.4" fill="#5A2F14" />
          <path
            d="M34 27 L47 14 L50 17 L37 30"
            fill="#E7C697"
            stroke="#6C3917"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M47 14 L51 11 L53 13 L50 17"
            fill="#7C3F21"
            stroke="#6C3917"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M44 37 C46 35 49 35 51 37 M46 42 C48 40 50 40 52 42"
            stroke="#A64B2A"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "meetup_toast":
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="26" fill="#F4DFE5" opacity="0.82" />
          <path
            d="M19 20 H29 L27 33 C26.6 36.2 21.4 36.2 21 33 Z"
            fill="#F6CA7B"
            stroke="#6E3548"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M24 35.5 V46 M20 46 H28"
            stroke="#6E3548"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M35 20 H45 L43 33 C42.6 36.2 37.4 36.2 37 33 Z"
            fill="#D47E63"
            stroke="#6E3548"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M40 35.5 V46 M36 46 H44"
            stroke="#6E3548"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M32 13 V17 M28 15 L30 18 M36 15 L34 18"
            stroke="#B4691E"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

interface CategoryStampProps {
  category: EntryCategory;
  tripKind?: TripKind;
  date: string;
  className?: string;
}

const STAMP_CONFIG: Record<
  EntryCategory,
  {
    topText: string;
    bottomText: string;
    babyTopText: string;
    babyBottomText: string;
    challengeTopText: string;
    challengeBottomText: string;
    meetupTopText: string;
    meetupBottomText: string;
    color: string;
    bg: string;
  }
> = {
  vuelo: {
    topText: "PAR AVION",
    bottomText: "EMBARQUE",
    babyTopText: "CONTROL",
    babyBottomText: "ECOGRAFÍA",
    challengeTopText: "SALIDA",
    challengeBottomText: "RUTA",
    meetupTopText: "ENCUENTRO",
    meetupBottomText: "LLEGADA",
    color: "#265370",
    bg: "rgba(218, 236, 246, 0.45)",
  },
  alojamiento: {
    topText: "CHECK-IN",
    bottomText: "ESTANCIA",
    babyTopText: "ETAPA",
    babyBottomText: "NIDO",
    challengeTopText: "REFUGIO",
    challengeBottomText: "BASE",
    meetupTopText: "CASA",
    meetupBottomText: "GRUPO",
    color: "#73425B",
    bg: "rgba(239, 222, 231, 0.48)",
  },
  restaurante: {
    topText: "BUENA MESA",
    bottomText: "SABORES",
    babyTopText: "CUIDADO",
    babyBottomText: "MIMO",
    challengeTopText: "ENERGÍA",
    challengeBottomText: "PARADA",
    meetupTopText: "BRINDIS",
    meetupBottomText: "MESA",
    color: "#A45D18",
    bg: "rgba(251, 233, 193, 0.52)",
  },
  actividad: {
    topText: "RUTA GUÍA",
    bottomText: "PASE",
    babyTopText: "BABY TRIP",
    babyBottomText: "HITO",
    challengeTopText: "ETAPA",
    challengeBottomText: "LOGRO",
    meetupTopText: "GUITARRA",
    meetupBottomText: "SOBREMESA",
    color: "#2F5E43",
    bg: "rgba(217, 236, 221, 0.48)",
  },
  foto: {
    topText: "35MM FILM",
    bottomText: "ÁLBUM",
    babyTopText: "ÁLBUM",
    babyBottomText: "RECUERDO",
    challengeTopText: "CUMBRE",
    challengeBottomText: "POSTAL",
    meetupTopText: "GRUPO",
    meetupBottomText: "RECUERDO",
    color: "#A6442D",
    bg: "rgba(247, 220, 211, 0.48)",
  },
  nota: {
    topText: "CUADERNO",
    bottomText: "APUNTE",
    babyTopText: "CARTA",
    babyBottomText: "DIARIO",
    challengeTopText: "BITÁCORA",
    challengeBottomText: "RETO",
    meetupTopText: "QUEDADA",
    meetupBottomText: "ANÉCDOTA",
    color: "#765732",
    bg: "rgba(242, 227, 195, 0.52)",
  },
};

export function CategoryStamp({
  category,
  tripKind = "clasico",
  date,
  className = "",
}: CategoryStampProps) {
  const cfg = STAMP_CONFIG[category];
  const shortCode = date.slice(5);
  const topLabel =
    tripKind === "baby_trip"
      ? cfg.babyTopText
      : tripKind === "reto_personal"
        ? cfg.challengeTopText
        : tripKind === "quedada"
          ? cfg.meetupTopText
          : cfg.topText;
  const bottomLabel =
    tripKind === "baby_trip"
      ? cfg.babyBottomText
      : tripKind === "reto_personal"
        ? cfg.challengeBottomText
        : tripKind === "quedada"
          ? cfg.meetupBottomText
          : cfg.bottomText;

  return (
    <div
      aria-hidden="true"
      style={{ borderColor: cfg.color, color: cfg.color, backgroundColor: cfg.bg }}
      className={`pointer-events-none inline-flex select-none flex-col items-center justify-center rounded-full border-[1.5px] border-dashed px-2.5 py-1.5 text-center leading-none opacity-85 ${className}`}
    >
      <span className="font-stamp text-[8px] font-bold tracking-[0.14em]">
        {topLabel}
      </span>
      <span
        style={{ borderColor: cfg.color }}
        className="font-stamp my-0.5 border-y px-1 py-0.5 text-[9px] font-extrabold tracking-widest"
      >
        {shortCode}
      </span>
      <span className="font-stamp text-[7px] font-bold tracking-[0.16em]">
        {bottomLabel}
      </span>
    </div>
  );
}

export function CoverPassportStamp({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke="#F4D7A2"
        strokeWidth="2"
        strokeDasharray="4 3"
        opacity="0.55"
      />
      <circle
        cx="60"
        cy="60"
        r="44"
        stroke="#F4D7A2"
        strokeWidth="1.2"
        opacity="0.45"
      />
      <path
        d="M60 32 L65 55 L88 60 L65 65 L60 88 L55 65 L32 60 L55 55 Z"
        fill="#F4D7A2"
        opacity="0.28"
      />
      <path
        d="M60 38 L63 57 L82 60 L63 63 L60 82 L57 63 L38 60 L57 57 Z"
        stroke="#F9E5BE"
        strokeWidth="1.3"
        opacity="0.65"
      />
      <circle cx="60" cy="60" r="4" fill="#F9E5BE" opacity="0.7" />
      <path
        d="M12 88 Q24 83 36 88 T60 88 T84 88 T108 88"
        stroke="#F4D7A2"
        strokeWidth="1.2"
        opacity="0.35"
      />
      <path
        d="M12 96 Q24 91 36 96 T60 96 T84 96 T108 96"
        stroke="#F4D7A2"
        strokeWidth="1.2"
        opacity="0.35"
      />
    </svg>
  );
}
