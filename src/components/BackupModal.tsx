"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  ClipboardCopy,
  ClipboardPaste,
  Download,
  FileJson,
  HardDrive,
  Share2,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import {
  buildBackupJson,
  canUseNativeFileShare,
  downloadBackupFile,
  parseAndValidateBackup,
  shareLocalFile,
  slugifyFilename,
  type ParsedBackupResult,
} from "@/lib/backupUtils";
import { useLocale } from "@/lib/i18n";
import type { Trip } from "@/types/travel";

interface BackupModalProps {
  isOpen: boolean;
  trips: Trip[];
  activeTrip: Trip;
  onClose: () => void;
  onImportTrips: (
    rawTrips: Partial<Trip>[],
    mode: "merge" | "replace",
    preferredActiveId?: string,
  ) => void;
}

export function BackupModal({
  isOpen,
  trips,
  activeTrip,
  onClose,
  onImportTrips,
}: BackupModalProps) {
  const { t } = useLocale();
  const titleId = useId();
  const [supportsNativeShare, setSupportsNativeShare] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [pendingImport, setPendingImport] = useState<ParsedBackupResult | null>(
    null,
  );
  const [pendingSourceLabel, setPendingSourceLabel] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSupportsNativeShare(canUseNativeFileShare("application/json"));
    setShowPasteBox(false);
    setPastedJson("");
    setPendingImport(null);
    setPendingSourceLabel("");
    setStatusMessage(null);
    setErrorMessage(null);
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

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportAll = () => {
    const json = buildBackupJson(trips, activeTrip.id, "all");
    const ok = downloadBackupFile(
      json,
      `diario-viajes-copia-completa-${dateStamp}.json`,
    );
    if (ok) {
      setStatusMessage(
        `Copia descargada con ${trips.length} ${trips.length === 1 ? "cuaderno" : "cuadernos"} en local.`,
      );
      setErrorMessage(null);
    } else {
      setErrorMessage(
        "El navegador bloqueó la descarga directa. Usa «Compartir archivo» o «Copiar JSON».",
      );
    }
  };

  const handleExportSingle = () => {
    const json = buildBackupJson([activeTrip], activeTrip.id, "single");
    const slug = slugifyFilename(activeTrip.title);
    const ok = downloadBackupFile(
      json,
      `diario-viajes-${slug}-${dateStamp}.json`,
    );
    if (ok) {
      setStatusMessage(`Copia del cuaderno «${activeTrip.title}» descargada.`);
      setErrorMessage(null);
    } else {
      setErrorMessage(
        "El navegador bloqueó la descarga directa. Usa «Compartir archivo» o «Copiar JSON».",
      );
    }
  };

  const handleShareAllMobile = async () => {
    const json = buildBackupJson(trips, activeTrip.id, "all");
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const filename = `diario-viajes-copia-completa-${dateStamp}.json`;
    const result = await shareLocalFile(
      blob,
      filename,
      "Copia de seguridad · Diario de Viajes",
    );
    if (result === "shared") {
      setStatusMessage("Copia enviada mediante la hoja de compartir del dispositivo.");
      setErrorMessage(null);
    } else if (result === "unsupported") {
      handleExportAll();
    }
  };

  const handleCopyJsonBackup = async () => {
    try {
      const json = buildBackupJson(trips, activeTrip.id, "all");
      await navigator.clipboard.writeText(json);
      setStatusMessage(
        "Copia JSON copiada al portapapeles. Puedes pegarla en Notas o restaurarla luego.",
      );
      setErrorMessage(null);
    } catch {
      setErrorMessage(
        "No se pudo acceder al portapapeles. Usa la descarga o el botón de compartir.",
      );
    }
  };

  const validateRawText = (rawText: string, sourceLabel: string) => {
    const result = parseAndValidateBackup(rawText);
    if (!result.ok) {
      setPendingImport(null);
      setPendingSourceLabel("");
      setErrorMessage(result.error);
      setStatusMessage(null);
      return;
    }
    setPendingImport(result);
    setPendingSourceLabel(sourceLabel);
    setErrorMessage(null);
    setStatusMessage(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setErrorMessage("No se pudo leer el contenido del archivo.");
        return;
      }
      validateRawText(reader.result, file.name);
    };
    reader.onerror = () => {
      setErrorMessage("Error al leer el archivo local. Inténtalo de nuevo.");
    };
    reader.readAsText(file, "utf-8");
    event.target.value = "";
  };

  const handleValidatePastedJson = () => {
    if (!pastedJson.trim()) {
      setErrorMessage("Pega primero el contenido JSON de tu copia de seguridad.");
      return;
    }
    validateRawText(pastedJson, "Texto JSON pegado");
  };

  const handleConfirmImport = (mode: "merge" | "replace") => {
    if (!pendingImport) return;
    onImportTrips(pendingImport.trips, mode, pendingImport.activeTripId);
    const count = pendingImport.trips.length;
    setStatusMessage(
      mode === "merge"
        ? `Importación completada: ${count} ${count === 1 ? "cuaderno fusionado" : "cuadernos fusionados"} en tu dispositivo.`
        : `Restauración completa realizada con ${count} ${count === 1 ? "cuaderno" : "cuadernos"}.`,
    );
    setPendingImport(null);
    setPendingSourceLabel("");
    setPastedJson("");
    setShowPasteBox(false);
    setErrorMessage(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#231912]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="safe-bottom paper-sheet overscroll-contain relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 -rotate-1 rounded-[2px] bg-[#2B5B78]/50"
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B211B] text-[#FFFDF8] shadow-xs">
              <HardDrive className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
              >
                {t("Copia de seguridad local", "Local backup & restore")}
              </h2>
              <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
                {t(
                  "Exporta, comparte o restaura tus cuadernos en JSON 100 % en local (compatible con móvil Android/iOS, tablet y web).",
                  "Export, share, or restore your notebooks in JSON 100% locally (works on Android/iOS, tablet, and web).",
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar copia de seguridad", "Close local backup")}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Bloque 1: Exportar */}
          <div className="rounded-2xl border border-[#D8C9B4] bg-[#FFFDF8] p-4">
            <h3 className="font-editorial flex items-center gap-2 text-sm font-bold text-[#2B211B]">
              <Download className="h-4 w-4 text-[#3C6C50]" aria-hidden="true" />
              <span>
                {t(
                  "1. Exportar copia de seguridad (.json)",
                  "1. Export backup (.json)",
                )}
              </span>
            </h3>
            <p className="mt-1 text-xs text-[#6B5A4D]">
              {t(
                "Incluye recuerdos, fotos locales, Wallet (imágenes y PDFs), avisos, imprescindibles, gastos, hitos, salud y epílogos.",
                "Includes memories, local photos, Wallet (images & PDFs), reminders, spots, expenses, milestones, health records, songbooks, and epilogues.",
              )}
            </p>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleExportAll}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#2C573E] bg-[#3C6C50] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#2E563F]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t("Todos los cuadernos", "All notebooks")} ({trips.length})
                </span>
              </button>

              <button
                type="button"
                onClick={handleExportSingle}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#C8B296] bg-[#FAF4E8] px-3.5 text-xs font-semibold text-[#3C2E24] transition-colors hover:bg-[#EFE5D5]"
              >
                <FileJson
                  className="h-4 w-4 shrink-0 text-[#9B5B24]"
                  aria-hidden="true"
                />
                <span>{t("Solo el actual", "Current notebook only")}</span>
              </button>
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {supportsNativeShare && (
                <button
                  type="button"
                  onClick={handleShareAllMobile}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#204B66] bg-[#2B5B78] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#204861]"
                >
                  <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t("Compartir / Guardar en Archivos", "Share / Save to Files")}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyJsonBackup}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4C3AC] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#544437] transition-colors hover:bg-[#F3EADC]"
              >
                <ClipboardCopy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t("Copiar JSON", "Copy JSON")}</span>
              </button>
            </div>
          </div>

          {/* Bloque 2: Importar / restaurar */}
          <div className="rounded-2xl border border-[#D8C9B4] bg-[#FFFDF8] p-4">
            <h3 className="font-editorial flex items-center gap-2 text-sm font-bold text-[#2B211B]">
              <Upload className="h-4 w-4 text-[#2B5B78]" aria-hidden="true" />
              <span>
                {t(
                  "2. Importar o restaurar desde dispositivo",
                  "2. Import or restore from device",
                )}
              </span>
            </h3>
            <p className="mt-1 text-xs text-[#6B5A4D]">
              {t(
                "Validación segura y retrocompatible. En móvil puedes elegir el archivo desde Archivos/Descargas o pegar un JSON copiado.",
                "Safe, backwards-compatible validation. On mobile you can pick a file from Files/Downloads or paste copied JSON.",
              )}
            </p>

            <div className="mt-3 flex flex-col gap-2">
              <label
                htmlFor="backup-file-input"
                className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#B7C7D2] bg-[#F4F8FB] px-4 py-3 text-xs font-semibold text-[#1E445D] transition-colors hover:border-[#2B5B78] hover:bg-[#E8F2F8] sm:text-sm"
              >
                <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t("Elegir archivo de copia (.json)", "Choose backup file (.json)")}
                </span>
                <input
                  id="backup-file-input"
                  type="file"
                  accept=".json,application/json,text/plain"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowPasteBox((prev) => !prev)}
                aria-expanded={showPasteBox}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FAF4E8] px-3 text-xs font-semibold text-[#4E3F34] transition-colors hover:bg-[#EFE5D5]"
              >
                <ClipboardPaste className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {showPasteBox
                    ? t("Ocultar cuadro de texto JSON", "Hide JSON text box")
                    : t(
                        "O pegar copia JSON manualmente",
                        "Or paste JSON backup manually",
                      )}
                </span>
              </button>
            </div>

            {showPasteBox && (
              <div className="mt-3 space-y-2 rounded-xl border border-dashed border-[#C7B398] bg-[#FAF4E8] p-3">
                <textarea
                  rows={4}
                  value={pastedJson}
                  onChange={(event) => setPastedJson(event.target.value)}
                  placeholder='Pega aquí el texto JSON de tu copia ({"schema":"diario-viajes-backup",...})'
                  aria-label="Pegar copia de seguridad en formato JSON"
                  className="w-full rounded-xl border border-[#D2C1AA] bg-white px-3 py-2 font-mono text-base text-[#2B211B] placeholder:font-sans placeholder:text-xs placeholder:text-[#9D8C7D] focus:border-[#2B5B78] focus:outline-none sm:text-xs"
                />
                <button
                  type="button"
                  onClick={handleValidatePastedJson}
                  className="min-h-[44px] w-full rounded-xl bg-[#2B5B78] px-4 text-xs font-semibold text-white hover:bg-[#204861]"
                >
                  Validar copia pegada
                </button>
              </div>
            )}

            {pendingImport && (
              <div className="mt-3 space-y-3 rounded-xl border border-[#A5C6AE] bg-[#EFF7F1] p-3.5">
                <div className="flex items-start gap-2">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#3C6C50]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 text-xs text-[#224A33]">
                    <p className="font-bold">
                      Copia validada: {pendingSourceLabel}
                    </p>
                    <p className="mt-0.5">
                      Contiene{" "}
                      <strong>
                        {pendingImport.trips.length}{" "}
                        {pendingImport.trips.length === 1
                          ? "cuaderno"
                          : "cuadernos"}
                      </strong>
                      :{" "}
                      {pendingImport.trips
                        .map((t) => t.title || "Cuaderno sin título")
                        .join(", ")}
                      .
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmImport("merge")}
                    className="min-h-[44px] rounded-xl bg-[#2B5B78] px-3.5 text-xs font-semibold text-white hover:bg-[#204861]"
                  >
                    {t("Añadir / fusionar", "Add / merge")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmImport("replace")}
                    className="min-h-[44px] rounded-xl border border-[#C45943] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#9B3623] hover:bg-[#FDECE8]"
                  >
                    {t("Reemplazar todo", "Replace all")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {statusMessage && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-xl border border-[#A5C6AE] bg-[#EFF7F1] px-3.5 py-2.5 text-xs font-semibold text-[#224A33]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </p>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] w-full rounded-xl bg-[#2B211B] px-5 text-sm font-semibold text-[#FFFDF8] hover:bg-[#3F3128] sm:w-auto"
            >
              {t("Listo", "Done")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
