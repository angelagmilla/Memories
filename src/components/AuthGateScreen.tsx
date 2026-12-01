"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useLocale } from "@/lib/i18n";
import {
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH,
} from "@/lib/localAuth";

export function AuthGateScreen() {
  const { locale, setLocale, t } = useLocale();
  const {
    status,
    hasExistingData,
    cryptoSupported,
    setupAccount,
    signIn,
    skipInitialSetup,
  } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isOnboarding = status === "onboarding";
  const isChecking = status === "checking";

  const handleSetupSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const cleanUser = username.trim();
    if (
      cleanUser.length < MIN_USERNAME_LENGTH ||
      cleanUser.length > MAX_USERNAME_LENGTH
    ) {
      setErrorMessage(
        t(
          `El usuario debe tener entre ${MIN_USERNAME_LENGTH} y ${MAX_USERNAME_LENGTH} caracteres.`,
          `Username must be between ${MIN_USERNAME_LENGTH} and ${MAX_USERNAME_LENGTH} characters.`,
        ),
      );
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        t(
          `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
          `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        ),
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(
        t(
          "Las contraseñas no coinciden. Revísalas antes de continuar.",
          "Passwords do not match. Please double-check them.",
        ),
      );
      return;
    }

    if (!cryptoSupported) {
      setErrorMessage(
        t(
          "Este navegador no expone Web Crypto (HTTPS/localhost requerido). Puedes entrar sin contraseña por ahora.",
          "This browser does not expose Web Crypto (HTTPS/localhost required). You can continue without a password for now.",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await setupAccount(cleanUser, password);
      setPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMessage(
        t(
          "No se pudo guardar el acceso local en este dispositivo.",
          "Could not save local access on this device.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignInSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMessage(
        t(
          "Introduce tu usuario y tu contraseña para abrir tus cuadernos.",
          "Enter your username and password to unlock your notebooks.",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn(cleanUser, password);
      if (result.ok) {
        setPassword("");
        return;
      }

      if (result.reason === "locked_out") {
        const secs = result.retryAfterSeconds ?? 15;
        setErrorMessage(
          t(
            `Demasiados intentos fallidos. Espera ${secs} segundos antes de intentarlo de nuevo.`,
            `Too many failed attempts. Please wait ${secs} seconds before trying again.`,
          ),
        );
        return;
      }

      if (result.reason === "unsupported") {
        setErrorMessage(
          t(
            "Web Crypto no está disponible en este contexto. Abre la app en HTTPS o localhost.",
            "Web Crypto is unavailable in this context. Open the app over HTTPS or localhost.",
          ),
        );
        return;
      }

      const remaining = result.remainingAttempts;
      setErrorMessage(
        remaining !== undefined && remaining > 0
          ? t(
              `Usuario o contraseña incorrectos. Te quedan ${remaining} ${remaining === 1 ? "intento" : "intentos"} antes de una pausa breve.`,
              `Incorrect username or password. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} left before a short cooldown.`,
            )
          : t(
              "Usuario o contraseña incorrectos.",
              "Incorrect username or password.",
            ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Si alguien intenta imprimir mientras está bloqueado, nunca se expone ningún cuaderno */}
      <div className="hidden print:block p-10 text-center text-sm text-[#3A2D24]">
        <p className="font-editorial text-lg font-bold">Memories</p>
        <p className="mt-2">
          {t(
            "Cuaderno bloqueado. Desbloquea la aplicación para ver o imprimir tus recuerdos.",
            "Notebook locked. Unlock the app to view or print your memories.",
          )}
        </p>
      </div>

      <div className="no-print safe-top safe-bottom flex min-h-dvh flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="paper-sheet relative w-full max-w-md overflow-hidden rounded-3xl border border-[#D4C2A8] p-5 shadow-xl sm:p-7">
          {/* Cintas washi decorativas */}
          <span
            aria-hidden="true"
            className="washi-tape pointer-events-none absolute -top-2.5 left-1/2 h-5 w-24 -translate-x-1/2 -rotate-2 rounded-[2px] bg-[#C6862E]/55"
          />

          {/* Selector de idioma ES | EN en la esquina superior */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <span className="font-stamp inline-flex items-center gap-1.5 rounded-full border border-[#D4C3AC] bg-[#FAF4E8] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B5A4D]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3C6C50]" aria-hidden="true" />
              <span>{t("Acceso local · 0 €", "Local lock · €0")}</span>
            </span>

            <div
              role="group"
              aria-label={t("Selector de idioma", "Language switcher")}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] p-0.5 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setLocale("es")}
                aria-pressed={locale === "es"}
                aria-label="Español"
                className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg px-2 text-xs font-bold transition-colors ${
                  locale === "es"
                    ? "bg-[#2B211B] text-[#FFFDF8]"
                    : "text-[#635244] hover:bg-[#EFE5D5]"
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                aria-label="English"
                className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg px-2 text-xs font-bold transition-colors ${
                  locale === "en"
                    ? "bg-[#2B211B] text-[#FFFDF8]"
                    : "text-[#635244] hover:bg-[#EFE5D5]"
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Logotipo oficial "Memories Journal" */}
          <div className="flex flex-col items-center text-center">
            <div className="relative mb-3 overflow-hidden rounded-full border border-[#D6C3A8] bg-[#F5ECE0] p-1 shadow-sm">
              <img
                src="/images/memories-logo.jpg"
                alt="Memories Journal"
                className="aspect-square h-28 w-28 rounded-full object-contain sm:h-36 sm:w-36"
              />
            </div>

            {isChecking ? (
              <div className="py-4">
                <h1 className="font-editorial text-2xl font-bold text-[#2B211B]">
                  Memories
                </h1>
                <p className="mt-1.5 text-sm text-[#6B5A4D]">
                  {t(
                    "Preparando tu cuaderno de recuerdos...",
                    "Preparing your memory notebook...",
                  )}
                </p>
              </div>
            ) : (
              <>
                <h1 className="font-editorial text-2xl font-bold text-[#2B211B] sm:text-3xl">
                  {isOnboarding
                    ? t("Bienvenido a Memories", "Welcome to Memories")
                    : t("Cuaderno protegido", "Protected notebook")}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5E4E41] sm:text-sm">
                  {isOnboarding
                    ? t(
                        "Crea tu usuario y contraseña locales para proteger tus viajes, fotos, Baby trip, retos y quedadas sin salir del dispositivo.",
                        "Create a local username and password to protect your trips, photos, Baby trip, challenges, and meetups on this device.",
                      )
                    : t(
                        "Introduce tu usuario y contraseña para abrir tus cuadernos, Wallet y recuerdos guardados en este dispositivo.",
                        "Enter your username and password to unlock your notebooks, Wallet, and memories on this device.",
                      )}
                </p>
              </>
            )}
          </div>

          {!isChecking && isOnboarding && hasExistingData && (
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[#A5C6AE] bg-[#EDF6EE] px-3.5 py-2.5 text-xs text-[#224A33]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3C6C50]"
                aria-hidden="true"
              />
              <span>
                {t(
                  "Hemos detectado cuadernos guardados en este dispositivo. Se conservarán intactos al crear tu acceso.",
                  "Existing notebooks were detected on this device. They will stay 100% intact when you create your lock.",
                )}
              </span>
            </div>
          )}

          {!isChecking && (
            <form
              onSubmit={isOnboarding ? handleSetupSubmit : handleSignInSubmit}
              className="mt-5 space-y-3.5"
              noValidate
            >
              {/* Usuario */}
              <div>
                <label
                  htmlFor="memories-auth-username"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
                >
                  {t("Usuario", "Username")}
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]"
                    aria-hidden="true"
                  />
                  <input
                    id="memories-auth-username"
                    type="text"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder={t("Ej. angela", "e.g. angela")}
                    className="min-h-[46px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-3.5 text-base text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20 sm:text-sm"
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div>
                <label
                  htmlFor="memories-auth-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
                >
                  {t("Contraseña", "Password")}
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]"
                    aria-hidden="true"
                  />
                  <input
                    id="memories-auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={
                      isOnboarding ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder={
                      isOnboarding
                        ? t(
                            `Mínimo ${MIN_PASSWORD_LENGTH} caracteres`,
                            `At least ${MIN_PASSWORD_LENGTH} characters`,
                          )
                        : t("Tu contraseña local", "Your local password")
                    }
                    className="min-h-[46px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-12 text-base text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20 sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? t("Ocultar contraseña", "Hide password")
                        : t("Mostrar contraseña", "Show password")
                    }
                    className="absolute right-1 top-1/2 inline-flex min-h-[42px] min-w-[42px] -translate-y-1/2 items-center justify-center rounded-lg text-[#7A6758] hover:bg-[#EFE5D5] hover:text-[#2B211B]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirmar contraseña (solo en alta inicial) */}
              {isOnboarding && (
                <div>
                  <label
                    htmlFor="memories-auth-confirm"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
                  >
                    {t("Confirmar contraseña", "Confirm password")}
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]"
                      aria-hidden="true"
                    />
                    <input
                      id="memories-auth-confirm"
                      type={showConfirm ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={t(
                        "Repite la contraseña",
                        "Repeat your password",
                      )}
                      className="min-h-[46px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-12 text-base text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#B85334] focus:outline-none focus:ring-2 focus:ring-[#B85334]/20 sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm
                          ? t("Ocultar confirmación", "Hide confirmation")
                          : t("Mostrar confirmación", "Show confirmation")
                      }
                      className="absolute right-1 top-1/2 inline-flex min-h-[42px] min-w-[42px] -translate-y-1/2 items-center justify-center rounded-lg text-[#7A6758] hover:bg-[#EFE5D5] hover:text-[#2B211B]"
                    >
                      {showConfirm ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#8F3D24] bg-[#B85334] px-5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#9E4327] active:scale-[0.99] disabled:opacity-60"
              >
                {isOnboarding ? (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isSubmitting
                        ? t("Protegiendo...", "Protecting...")
                        : t(
                            "Crear acceso y abrir Memories",
                            "Create access & open Memories",
                          )}
                    </span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isSubmitting
                        ? t("Verificando...", "Verifying...")
                        : t("Desbloquear Memories", "Unlock Memories")}
                    </span>
                  </>
                )}
              </button>

              {isOnboarding && (
                <button
                  type="button"
                  onClick={skipInitialSetup}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-dashed border-[#CDBBA3] bg-[#FAF4E8] px-4 text-xs font-semibold text-[#5E4D40] transition-colors hover:bg-[#EFE5D5]"
                >
                  {t(
                    "Entrar sin contraseña por ahora (podrás activarla luego)",
                    "Continue without a password for now (enable anytime)",
                  )}
                </button>
              )}
            </form>
          )}

          {/* Nota transparente de seguridad 100 % local */}
          <p className="mt-5 border-t border-dashed border-[#DFD1BC] pt-3.5 text-center text-[11px] leading-relaxed text-[#7A6758]">
            {t(
              "100 % offline y sin coste (Web Crypto PBKDF2). Tu contraseña nunca se guarda en texto plano ni se incluye en las copias JSON locales.",
              "100% offline & €0 cost (Web Crypto PBKDF2). Your password is never stored in plain text or included in local JSON backups.",
            )}
          </p>
        </div>
      </div>
    </>
  );
}
