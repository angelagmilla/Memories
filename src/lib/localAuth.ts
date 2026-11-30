/**
 * Módulo de autenticación y bloqueo 100 % local en dispositivo (0 €).
 *
 * Reglas de seguridad:
 * - Nunca guarda contraseñas en texto plano en localStorage, sessionStorage ni copias JSON.
 * - Deriva un verificador criptográfico con Web Crypto API (PBKDF2-SHA256, 210.000 iteraciones
 *   y salt aleatorio de 16 bytes por perfil) y compara en tiempo constante.
 * - Interfaz AuthAdapter desacoplada para permitir adaptadores futuros (p. ej. nube) sin
 *   tocar la UI ni el almacenamiento de los cuadernos.
 */

export const STORAGE_AUTH_KEY = "diario-viajes:auth:v1";
export const SESSION_AUTH_KEY = "diario-viajes:auth-session:v1";

export const MIN_USERNAME_LENGTH = 2;
export const MAX_USERNAME_LENGTH = 36;
export const MIN_PASSWORD_LENGTH = 6;

const PBKDF2_ITERATIONS = 210_000;
const SALT_BYTES = 16;
const DERIVED_KEY_BITS = 256;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15_000;

export interface LocalAuthProfile {
  version: 1;
  mode: "local";
  username: string;
  normalizedUsername: string;
  saltBase64: string;
  verifierBase64: string;
  iterations: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalAuthConfigRecord {
  version: 1;
  enabled: boolean;
  skippedInitialSetup?: boolean;
  profile: LocalAuthProfile | null;
  failedAttempts?: number;
  lockoutUntilMs?: number;
}

export type VerifyCredentialsResult =
  | { ok: true; profile: LocalAuthProfile }
  | {
      ok: false;
      reason: "invalid" | "locked_out" | "unsupported";
      retryAfterSeconds?: number;
      remainingAttempts?: number;
    };

export type PasswordMutationResult =
  | { ok: true; profile: LocalAuthProfile }
  | { ok: false; reason: "invalid" | "unsupported" };

export type DisableProtectionResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "unsupported" };

export interface AuthAdapter {
  readonly kind: "local";
  loadRecord(): LocalAuthConfigRecord;
  isSessionUnlocked(profile: LocalAuthProfile): boolean;
  markSessionUnlocked(profile: LocalAuthProfile): void;
  clearSession(): void;
  createAccount(username: string, password: string): Promise<LocalAuthProfile>;
  verifyCredentials(
    username: string,
    password: string,
  ): Promise<VerifyCredentialsResult>;
  changePassword(
    currentPassword: string,
    nextPassword: string,
  ): Promise<PasswordMutationResult>;
  disableProtection(currentPassword: string): Promise<DisableProtectionResult>;
  skipInitialSetup(): void;
}

interface SessionMarker {
  v: 1;
  u: string;
  t: string;
}

export function isWebCryptoAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.crypto !== "undefined" &&
    typeof window.crypto.subtle !== "undefined" &&
    typeof window.crypto.getRandomValues === "function"
  );
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array | null {
  try {
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function deriveVerifierBytes(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const passwordKey = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );

  // Copiamos el salt a un ArrayBuffer estándar para compatibilidad estricta con BufferSource en TS 5.8
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);

  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer,
      iterations,
      hash: "SHA-256",
    },
    passwordKey,
    DERIVED_KEY_BITS,
  );

  return new Uint8Array(derivedBits);
}

function defaultConfigRecord(): LocalAuthConfigRecord {
  return {
    version: 1,
    enabled: false,
    skippedInitialSetup: false,
    profile: null,
    failedAttempts: 0,
  };
}

function saveConfigRecord(record: LocalAuthConfigRecord): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(record));
  } catch {
    // Si localStorage no está disponible no bloqueamos la ejecución
  }
}

function isValidProfile(value: unknown): value is LocalAuthProfile {
  if (!value || typeof value !== "object") return false;
  const obj = value as Partial<LocalAuthProfile>;
  return (
    obj.version === 1 &&
    obj.mode === "local" &&
    typeof obj.username === "string" &&
    obj.username.trim().length > 0 &&
    typeof obj.normalizedUsername === "string" &&
    typeof obj.saltBase64 === "string" &&
    obj.saltBase64.length > 0 &&
    typeof obj.verifierBase64 === "string" &&
    obj.verifierBase64.length > 0 &&
    typeof obj.iterations === "number" &&
    obj.iterations >= 100_000
  );
}

export function loadLocalAuthRecord(): LocalAuthConfigRecord {
  if (typeof window === "undefined") {
    return defaultConfigRecord();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_AUTH_KEY);
    if (!raw) return defaultConfigRecord();
    const parsed = JSON.parse(raw) as Partial<LocalAuthConfigRecord>;
    if (!parsed || parsed.version !== 1) {
      return defaultConfigRecord();
    }
    const profile = isValidProfile(parsed.profile) ? parsed.profile : null;
    const enabled = Boolean(parsed.enabled) && profile !== null;
    return {
      version: 1,
      enabled,
      skippedInitialSetup: Boolean(parsed.skippedInitialSetup),
      profile,
      failedAttempts:
        typeof parsed.failedAttempts === "number" && parsed.failedAttempts >= 0
          ? parsed.failedAttempts
          : 0,
      lockoutUntilMs:
        typeof parsed.lockoutUntilMs === "number"
          ? parsed.lockoutUntilMs
          : undefined,
    };
  } catch {
    return defaultConfigRecord();
  }
}

export function hasExistingStoredTrips(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Boolean(
      window.localStorage.getItem("diario-viajes:trips:v2") ||
        window.localStorage.getItem("diario-viajes:trip:v1"),
    );
  } catch {
    return false;
  }
}

export const localAuthAdapter: AuthAdapter = {
  kind: "local",

  loadRecord(): LocalAuthConfigRecord {
    return loadLocalAuthRecord();
  },

  isSessionUnlocked(profile: LocalAuthProfile): boolean {
    if (typeof window === "undefined") return false;
    try {
      const raw = window.sessionStorage.getItem(SESSION_AUTH_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as Partial<SessionMarker>;
      return (
        parsed.v === 1 &&
        parsed.u === profile.normalizedUsername &&
        parsed.t === profile.updatedAt
      );
    } catch {
      return false;
    }
  },

  markSessionUnlocked(profile: LocalAuthProfile): void {
    if (typeof window === "undefined") return;
    try {
      const marker: SessionMarker = {
        v: 1,
        u: profile.normalizedUsername,
        t: profile.updatedAt,
      };
      window.sessionStorage.setItem(SESSION_AUTH_KEY, JSON.stringify(marker));
    } catch {
      // Sin acción si sessionStorage no está disponible
    }
  },

  clearSession(): void {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.removeItem(SESSION_AUTH_KEY);
    } catch {
      // Sin acción si sessionStorage no está disponible
    }
  },

  async createAccount(
    username: string,
    password: string,
  ): Promise<LocalAuthProfile> {
    if (!isWebCryptoAvailable()) {
      throw new Error("WEB_CRYPTO_UNAVAILABLE");
    }
    const cleanUser = username.trim();
    const salt = new Uint8Array(SALT_BYTES);
    window.crypto.getRandomValues(salt);
    const verifier = await deriveVerifierBytes(password, salt, PBKDF2_ITERATIONS);
    const nowIso = new Date().toISOString();

    const profile: LocalAuthProfile = {
      version: 1,
      mode: "local",
      username: cleanUser,
      normalizedUsername: normalizeUsername(cleanUser),
      saltBase64: bytesToBase64(salt),
      verifierBase64: bytesToBase64(verifier),
      iterations: PBKDF2_ITERATIONS,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    saveConfigRecord({
      version: 1,
      enabled: true,
      skippedInitialSetup: false,
      profile,
      failedAttempts: 0,
      lockoutUntilMs: undefined,
    });
    this.markSessionUnlocked(profile);
    return profile;
  },

  async verifyCredentials(
    username: string,
    password: string,
  ): Promise<VerifyCredentialsResult> {
    if (!isWebCryptoAvailable()) {
      return { ok: false, reason: "unsupported" };
    }

    const record = loadLocalAuthRecord();
    if (!record.enabled || !record.profile) {
      return { ok: false, reason: "invalid" };
    }

    const now = Date.now();
    if (record.lockoutUntilMs && record.lockoutUntilMs > now) {
      return {
        ok: false,
        reason: "locked_out",
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((record.lockoutUntilMs - now) / 1000),
        ),
      };
    }

    const { profile } = record;
    const salt = base64ToBytes(profile.saltBase64);
    const storedVerifier = base64ToBytes(profile.verifierBase64);
    if (!salt || !storedVerifier) {
      return { ok: false, reason: "invalid" };
    }

    // Derivamos siempre incluso si el usuario no coincide para homogeneizar tiempos
    const candidateVerifier = await deriveVerifierBytes(
      password,
      salt,
      profile.iterations,
    );
    const userMatches =
      normalizeUsername(username) === profile.normalizedUsername;
    const passwordMatches = constantTimeEqual(candidateVerifier, storedVerifier);

    if (userMatches && passwordMatches) {
      saveConfigRecord({
        ...record,
        failedAttempts: 0,
        lockoutUntilMs: undefined,
      });
      this.markSessionUnlocked(profile);
      return { ok: true, profile };
    }

    const nextAttempts = (record.failedAttempts ?? 0) + 1;
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      const lockoutUntilMs = now + LOCKOUT_DURATION_MS;
      saveConfigRecord({
        ...record,
        failedAttempts: 0,
        lockoutUntilMs,
      });
      return {
        ok: false,
        reason: "locked_out",
        retryAfterSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      };
    }

    saveConfigRecord({
      ...record,
      failedAttempts: nextAttempts,
      lockoutUntilMs: undefined,
    });

    return {
      ok: false,
      reason: "invalid",
      remainingAttempts: MAX_FAILED_ATTEMPTS - nextAttempts,
    };
  },

  async changePassword(
    currentPassword: string,
    nextPassword: string,
  ): Promise<PasswordMutationResult> {
    if (!isWebCryptoAvailable()) {
      return { ok: false, reason: "unsupported" };
    }
    const record = loadLocalAuthRecord();
    if (!record.enabled || !record.profile) {
      return { ok: false, reason: "invalid" };
    }

    const salt = base64ToBytes(record.profile.saltBase64);
    const storedVerifier = base64ToBytes(record.profile.verifierBase64);
    if (!salt || !storedVerifier) {
      return { ok: false, reason: "invalid" };
    }

    const candidateVerifier = await deriveVerifierBytes(
      currentPassword,
      salt,
      record.profile.iterations,
    );
    if (!constantTimeEqual(candidateVerifier, storedVerifier)) {
      return { ok: false, reason: "invalid" };
    }

    const newSalt = new Uint8Array(SALT_BYTES);
    window.crypto.getRandomValues(newSalt);
    const newVerifier = await deriveVerifierBytes(
      nextPassword,
      newSalt,
      PBKDF2_ITERATIONS,
    );
    const nowIso = new Date().toISOString();

    const updatedProfile: LocalAuthProfile = {
      ...record.profile,
      saltBase64: bytesToBase64(newSalt),
      verifierBase64: bytesToBase64(newVerifier),
      iterations: PBKDF2_ITERATIONS,
      updatedAt: nowIso,
    };

    saveConfigRecord({
      version: 1,
      enabled: true,
      skippedInitialSetup: false,
      profile: updatedProfile,
      failedAttempts: 0,
      lockoutUntilMs: undefined,
    });
    this.markSessionUnlocked(updatedProfile);
    return { ok: true, profile: updatedProfile };
  },

  async disableProtection(
    currentPassword: string,
  ): Promise<DisableProtectionResult> {
    if (!isWebCryptoAvailable()) {
      return { ok: false, reason: "unsupported" };
    }
    const record = loadLocalAuthRecord();
    if (!record.enabled || !record.profile) {
      saveConfigRecord({
        version: 1,
        enabled: false,
        skippedInitialSetup: true,
        profile: null,
        failedAttempts: 0,
      });
      this.clearSession();
      return { ok: true };
    }

    const salt = base64ToBytes(record.profile.saltBase64);
    const storedVerifier = base64ToBytes(record.profile.verifierBase64);
    if (!salt || !storedVerifier) {
      return { ok: false, reason: "invalid" };
    }

    const candidateVerifier = await deriveVerifierBytes(
      currentPassword,
      salt,
      record.profile.iterations,
    );
    if (!constantTimeEqual(candidateVerifier, storedVerifier)) {
      return { ok: false, reason: "invalid" };
    }

    saveConfigRecord({
      version: 1,
      enabled: false,
      skippedInitialSetup: true,
      profile: null,
      failedAttempts: 0,
      lockoutUntilMs: undefined,
    });
    this.clearSession();
    return { ok: true };
  },

  skipInitialSetup(): void {
    const current = loadLocalAuthRecord();
    if (current.enabled && current.profile) return;
    saveConfigRecord({
      version: 1,
      enabled: false,
      skippedInitialSetup: true,
      profile: null,
      failedAttempts: 0,
    });
  },
};
