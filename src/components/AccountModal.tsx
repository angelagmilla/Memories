"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  Lock,
  ShieldCheck,
  ShieldOff,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useLocale } from "@/lib/i18n";
import {
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH,
} from "@/lib/localAuth";

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBackup: () => void;
}

type AccountPanelMode = "overview" | "change_password" | "disable";

export function AccountModal({
  isOpen,
  onClose,
  onOpenBackup,
}: AccountModalProps) {
  const { t } = useLocale();
  const {
    profile,
    isProtected,
    cryptoSupported,
    setupAccount,
    lockNow,
    changePassword,
    disableProtection,
  } = useAuth();
  const titleId = useId();

  const [panelMode, setPanelMode] = useState<AccountPanelMode>("overview");
  const [username, setUsername] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPanelMode("overview");
    setUsername("");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowPasswords(false);
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLockNow = () => {
    onClose();
    lockNow();
  };

  const handleEnableProtection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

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
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        t(
          `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
          `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        ),
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage(
        t(
          "Las contraseñas no coinciden.",
          "Passwords do not match.",
        ),
      );
      return;
    }
    if (!cryptoSupported) {
      setErrorMessage(
        t(
          "Web Crypto no está disponible en este contexto (se requiere HTTPS o localhost).",
          "Web Crypto is unavailable in this context (HTTPS or localhost required).",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await setupAccount(cleanUser, newPassword);
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMessage(
        t(
          "Acceso protegido activado en este dispositivo. Todos tus cuadernos siguen intactos.",
          "Local password lock enabled on this device. All your notebooks remain intact.",
        ),
      );
    } catch {
      setErrorMessage(
        t(
          "No se pudo activar la protección local.",
          "Could not enable local protection.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword) {
      setErrorMessage(
        t(
          "Introduce tu contraseña actual.",
          "Enter your current password.",
        ),
      );
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        t(
          `La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
          `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        ),
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage(
        t(
          "La confirmación de la nueva contraseña no coincide.",
          "New password confirmation does not match.",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await changePassword(currentPassword, newPassword);
      if (!result.ok) {
        setErrorMessage(
          t(
            "La contraseña actual no es correcta.",
            "Current password is incorrect.",
          ),
        );
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPanelMode("overview");
      setSuccessMessage(
        t(
          "Contraseña actualizada de forma segura en este dispositivo.",
          "Password securely updated on this device.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDisableProtection = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentPassword) {
      setErrorMessage(
        t(
          "Confirma tu contraseña actual para desactivar el bloqueo.",
          "Confirm your current password to disable the lock.",
        ),
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await disableProtection(currentPassword);
      if (!result.ok) {
        setErrorMessage(
          t(
            "La contraseña actual no es correcta.",
            "Current password is incorrect.",
          ),
        );
        return;
      }
      setCurrentPassword("");
      setPanelMode("overview");
      setSuccessMessage(
        t(
          "Bloqueo desactivado. Tus cuadernos permanecen intactos en este dispositivo.",
          "Lock disabled. Your notebooks remain intact on this device.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-[#231912]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="safe-bottom paper-sheet relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] bg-[#B85334]/45"
        />

        {/* Cabecera con logotipo Memories Journal */}
        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div className="flex items-center gap-3">
            <img
              src="/images/memories-logo.jpg"
              alt="Memories Journal"
              className="aspect-square h-12 w-12 shrink-0 rounded-full border border-[#D4C3AC] bg-[#F5ECE0] object-contain p-0.5 shadow-2xs"
            />
            <div>
              <h2
                id={titleId}
                className="font-editorial text-xl font-bold text-[#2B211B]"
              >
                {t("Cuenta y acceso local", "Local account & lock")}
              </h2>
              <p className="text-xs text-[#6B5A4D]">
                {t(
                  "Privacidad en tu dispositivo · 100 % offline (0 €)",
                  "On-device privacy · 100% offline (€0)",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar ventana de cuenta", "Close account modal")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {successMessage && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-2xl border border-[#A5C6AE] bg-[#EDF6EE] px-3.5 py-2.5 text-xs font-medium text-[#224A33]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMessage}</span>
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

          {isProtected && profile ? (
            <>
              {/* Tarjeta de estado activo */}
              <div className="rounded-2xl border border-[#B8D2BF] bg-[#F3FAF5] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3C6C50] text-white">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.14em] text-[#3C6C50]">
                        {t("Acceso protegido activo", "Protected access active")}
                      </p>
                      <p className="font-editorial text-base font-bold text-[#223B2C]">
                        {profile.username}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLockNow}
                  className="mt-3.5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#1E1713] bg-[#2B211B] px-4 text-sm font-semibold text-[#FFFDF8] shadow-xs transition-colors hover:bg-[#3F3128] active:scale-[0.99]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {t("Bloquear cuaderno ahora", "Lock notebook now")}
                  </span>
                </button>
              </div>

              {/* Acciones secundarias: cambiar contraseña / desactivar / copia local */}
              {panelMode === "overview" && (
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setSuccessMessage(null);
                      setPanelMode("change_password");
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-4 text-xs font-semibold text-[#4E3F34] transition-colors hover:bg-[#EFE5D5]"
                  >
                    <KeyRound className="h-4 w-4 text-[#B4691E]" aria-hidden="true" />
                    <span>{t("Cambiar contraseña", "Change password")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBackup();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#C6D8E4] bg-[#F3F8FB] px-4 text-xs font-semibold text-[#1E445D] transition-colors hover:bg-[#E4F0F7]"
                  >
                    <HardDrive className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t(
                        "Abrir copia de seguridad local (JSON)",
                        "Open local backup (JSON)",
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setSuccessMessage(null);
                      setPanelMode("disable");
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#DFB8AE] bg-[#FFF8F6] px-4 text-xs font-semibold text-[#8A3B2A] transition-colors hover:bg-[#FDECE8]"
                  >
                    <ShieldOff className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t(
                        "Desactivar bloqueo con contraseña",
                        "Disable password lock",
                      )}
                    </span>
                  </button>
                </div>
              )}

              {panelMode === "change_password" && (
                <form
                  onSubmit={handleChangePassword}
                  className="space-y-3 rounded-2xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-editorial text-sm font-bold text-[#2B211B]">
                      {t("Cambiar contraseña local", "Change local password")}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowPasswords((prev) => !prev)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#5E4D40] hover:bg-[#EFE5D5]"
                    >
                      {showPasswords ? (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {showPasswords
                          ? t("Ocultar", "Hide")
                          : t("Mostrar", "Show")}
                      </span>
                    </button>
                  </div>

                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder={t("Contraseña actual", "Current password")}
                    className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
                  />
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder={t(
                      `Nueva contraseña (mín. ${MIN_PASSWORD_LENGTH})`,
                      `New password (min. ${MIN_PASSWORD_LENGTH})`,
                    )}
                    className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
                  />
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder={t(
                      "Confirmar nueva contraseña",
                      "Confirm new password",
                    )}
                    className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
                  />

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPanelMode("overview");
                        setErrorMessage(null);
                      }}
                      className="min-h-[44px] flex-1 rounded-xl border border-[#D2C1AA] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#554539] hover:bg-[#EFE5D5]"
                    >
                      {t("Cancelar", "Cancel")}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-[44px] flex-1 rounded-xl bg-[#B85334] px-3 text-xs font-semibold text-white hover:bg-[#9E4327] disabled:opacity-60"
                    >
                      {t("Guardar nueva", "Save new")}
                    </button>
                  </div>
                </form>
              )}

              {panelMode === "disable" && (
                <form
                  onSubmit={handleDisableProtection}
                  className="space-y-3 rounded-2xl border border-dashed border-[#DFB8AE] bg-[#FFF8F6] p-4"
                >
                  <p className="font-editorial text-sm font-bold text-[#7D311E]">
                    {t(
                      "Desactivar acceso con contraseña",
                      "Disable password lock",
                    )}
                  </p>
                  <p className="text-xs text-[#6B4E46]">
                    {t(
                      "Tus cuadernos, fotos y Wallet seguirán guardados intactos en este dispositivo, pero cualquiera que abra la app podrá entrar sin contraseña.",
                      "Your notebooks, photos, and Wallet will stay intact on this device, but anyone opening the app will be able to access them without a password.",
                    )}
                  </p>
                  <input
                    type={showPasswords ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    placeholder={t(
                      "Confirma tu contraseña actual",
                      "Confirm your current password",
                    )}
                    className="min-h-[44px] w-full rounded-xl border border-[#DFB8AE] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] focus:border-[#A14B38] focus:outline-none sm:text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPanelMode("overview");
                        setErrorMessage(null);
                      }}
                      className="min-h-[44px] flex-1 rounded-xl border border-[#D2C1AA] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#554539] hover:bg-[#EFE5D5]"
                    >
                      {t("Cancelar", "Cancel")}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="min-h-[44px] flex-1 rounded-xl bg-[#A14B38] px-3 text-xs font-semibold text-white hover:bg-[#893D2D] disabled:opacity-60"
                    >
                      {t("Desactivar", "Disable")}
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            /* Modo abierto sin protección: formulario para activarla en cualquier momento */
            <form
              onSubmit={handleEnableProtection}
              className="space-y-3 rounded-2xl border border-dashed border-[#D2C1AA] bg-[#FAF4E8] p-4"
            >
              <div>
                <p className="font-editorial text-sm font-bold text-[#2B211B]">
                  {t(
                    "Activar acceso con usuario y contraseña",
                    "Enable username & password lock",
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[#6B5A4D]">
                  {t(
                    "Protege tus cuadernos actuales en este dispositivo sin perder ningún dato (PBKDF2 local · 0 €).",
                    "Protect your current notebooks on this device without losing any data (local PBKDF2 · €0).",
                  )}
                </p>
              </div>

              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder={t("Usuario (ej. angela)", "Username (e.g. angela)")}
                  className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-3.5 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="relative">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7A6B]"
                  aria-hidden="true"
                />
                <input
                  type={showPasswords ? "text" : "password"}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder={t(
                    `Contraseña (mín. ${MIN_PASSWORD_LENGTH} caracteres)`,
                    `Password (min. ${MIN_PASSWORD_LENGTH} characters)`,
                  )}
                  className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] pl-10 pr-12 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((prev) => !prev)}
                  aria-label={
                    showPasswords
                      ? t("Ocultar contraseña", "Hide password")
                      : t("Mostrar contraseña", "Show password")
                  }
                  className="absolute right-1 top-1/2 inline-flex min-h-[40px] min-w-[40px] -translate-y-1/2 items-center justify-center rounded-lg text-[#7A6758] hover:bg-[#EFE5D5]"
                >
                  {showPasswords ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <input
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder={t("Confirmar contraseña", "Confirm password")}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 text-base text-[#2B211B] focus:border-[#B85334] focus:outline-none sm:text-sm"
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#8F3D24] bg-[#B85334] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#9E4327] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isSubmitting
                    ? t("Activando...", "Enabling...")
                    : t("Activar protección local", "Enable local lock")}
                </span>
              </button>
            </form>
          )}

          <p className="text-center text-[11px] leading-relaxed text-[#7A6758]">
            {t(
              "Las copias JSON locales guardan solo tus cuadernos (nunca tu contraseña ni hashes).",
              "Local JSON backups contain only your notebooks (never your password or hashes).",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
