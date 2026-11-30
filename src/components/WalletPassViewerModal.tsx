"use client";

import { useEffect, useId, useState } from "react";
import {
  BellPlus,
  CalendarDays,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  Maximize2,
  Minimize2,
  Pin,
  Plane,
  ReceiptText,
  Share2,
  Ticket,
  X,
} from "lucide-react";
import {
  canUseNativeFileShare,
  dataUrlToBlob,
  downloadDataUrlFile,
  openPdfDataUrlInNewTab,
  shareLocalFile,
} from "@/lib/backupUtils";
import { formatLongDate, getDayOffset } from "@/lib/dateUtils";
import { localizeWalletPassMeta, useLocale } from "@/lib/i18n";
import {
  getWalletPassMeta,
  isPdfAttachment,
  type TravelEntry,
  type TripKind,
  type WalletPass,
  type WalletPassType,
} from "@/types/travel";

interface WalletPassViewerModalProps {
  pass: WalletPass | null;
  tripStartDate: string;
  tripKind?: TripKind;
  linkedEntry?: TravelEntry;
  onClose: () => void;
  onTogglePinPass: (passId: string) => void;
  onCreateReminderFromPass: (pass: WalletPass) => void;
  onJumpToTimeline: (date: string, entryId?: string) => void;
}

function PassTypeIcon({
  type,
  className = "h-4 w-4",
}: {
  type: WalletPassType;
  className?: string;
}) {
  switch (type) {
    case "embarque":
      return <Plane className={className} aria-hidden="true" />;
    case "entrada":
      return <Ticket className={className} aria-hidden="true" />;
    case "reserva":
      return <ReceiptText className={className} aria-hidden="true" />;
  }
}

export function WalletPassViewerModal({
  pass,
  tripStartDate,
  tripKind = "clasico",
  linkedEntry,
  onClose,
  onTogglePinPass,
  onCreateReminderFromPass,
  onJumpToTimeline,
}: WalletPassViewerModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const [zoomAttachment, setZoomAttachment] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [supportsPdfShare, setSupportsPdfShare] = useState(false);
  const [pdfActionFeedback, setPdfActionFeedback] = useState<string | null>(
    null,
  );

  const attachmentUrl = pass?.attachmentUrl;
  const attachmentMime = pass?.attachmentMimeType;
  const attachmentIsPdf = isPdfAttachment(attachmentUrl, attachmentMime);

  useEffect(() => {
    setCopied(false);
    setZoomAttachment(false);
    setPdfActionFeedback(null);
  }, [pass?.id]);

  // Crea un Blob URL local para previsualizar PDFs con mejor compatibilidad en iOS/Android
  useEffect(() => {
    if (!pass || !attachmentUrl || !attachmentIsPdf) {
      setPdfBlobUrl(null);
      setSupportsPdfShare(false);
      return;
    }

    setSupportsPdfShare(canUseNativeFileShare("application/pdf"));

    if (!attachmentUrl.startsWith("data:")) {
      setPdfBlobUrl(attachmentUrl);
      return;
    }

    const blob = dataUrlToBlob(attachmentUrl, "application/pdf");
    if (!blob) {
      setPdfBlobUrl(attachmentUrl);
      return;
    }

    const url = URL.createObjectURL(blob);
    setPdfBlobUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [pass, attachmentUrl, attachmentIsPdf]);

  useEffect(() => {
    if (!pass) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pass, onClose]);

  if (!pass) {
    return null;
  }

  const meta = localizeWalletPassMeta(
    getWalletPassMeta(pass.type, tripKind),
    tripKind,
    locale,
  );
  const dayNumber = getDayOffset(tripStartDate, pass.date);
  const pdfDownloadName = pass.attachmentFileName || `${pass.title}.pdf`;

  const handleOpenPdf = () => {
    if (!pass.attachmentUrl) return;
    const ok = openPdfDataUrlInNewTab(pass.attachmentUrl);
    if (!ok) {
      setPdfActionFeedback(
        "Si tu navegador bloqueó la pestaña, pulsa «Descargar» o «Compartir PDF».",
      );
    } else {
      setPdfActionFeedback(null);
    }
  };

  const handleDownloadPdf = () => {
    if (!pass.attachmentUrl) return;
    const ok = downloadDataUrlFile(
      pass.attachmentUrl,
      pdfDownloadName,
      "application/pdf",
    );
    setPdfActionFeedback(
      ok
        ? "Descarga iniciada en tu dispositivo."
        : "No se pudo descargar directamente; prueba con «Compartir PDF».",
    );
  };

  const handleSharePdf = async () => {
    if (!pass.attachmentUrl) return;
    const blob = dataUrlToBlob(pass.attachmentUrl, "application/pdf");
    if (!blob) {
      handleDownloadPdf();
      return;
    }
    const result = await shareLocalFile(blob, pdfDownloadName, pass.title);
    if (result === "shared") {
      setPdfActionFeedback("PDF compartido mediante la hoja nativa del dispositivo.");
    } else if (result === "unsupported") {
      handleDownloadPdf();
    }
  };

  const handleCopyCode = async () => {
    if (!pass.bookingCode) return;
    try {
      await navigator.clipboard.writeText(pass.bookingCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignorar si el navegador bloquea portapapeles
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#18130F]/85 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`safe-bottom overscroll-contain max-h-[95dvh] w-full overflow-y-auto rounded-t-3xl border border-[#DFCBB3] bg-[#FFFDF8] shadow-2xl transition-all sm:rounded-3xl ${
          zoomAttachment ? "sm:max-w-4xl" : "sm:max-w-xl"
        }`}
      >
        {/* Cabecera destacada del pase para enseñar en pantalla */}
        <div
          className={`flex items-start justify-between gap-3 px-5 py-4 sm:px-6 ${meta.headerBgClasses}`}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-stamp inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFFDF8]">
                <PassTypeIcon type={pass.type} className="h-3.5 w-3.5" />
                {meta.stampLabel}
              </span>
              <span className="font-stamp rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-bold text-[#F7E5C8]">
                {dayNumber > 0
                  ? `${t("Día", "Day")} ${dayNumber}`
                  : t("Viaje", "Trip")}
              </span>
            </div>
            <h2
              id={titleId}
              className="font-editorial mt-2 text-xl font-bold leading-snug text-[#FFFDF8] sm:text-2xl"
            >
              {pass.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar vista ampliada del pase", "Close pass viewer")}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-white/15 text-[#FFFDF8] transition-colors hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Localizador en formato grande de lectura rápida */}
          {pass.bookingCode && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-[#CBB59A] bg-[#FAF4E8] px-4 py-3.5">
              <div>
                <p className="font-stamp text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A6655]">
                  {t(
                    "Código de reserva / referencia",
                    "Booking code / reference",
                  )}
                </p>
                <p className="font-stamp mt-0.5 text-2xl font-extrabold tracking-widest text-[#241B15] sm:text-3xl">
                  {pass.bookingCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBB59A] bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#4B3B2F] transition-colors hover:bg-[#EFE4D2]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#3C6C50]" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Captura o documento PDF adjunto en pantalla grande */}
          {pass.attachmentUrl && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-stamp text-[11px] font-bold uppercase tracking-wider text-[#6D5B4E]">
                  {attachmentIsPdf
                    ? `PDF local · ${pass.attachmentFileName || "Documento adjunto"}`
                    : "Pase / captura guardada sin conexión"}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {attachmentIsPdf && (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenPdf}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#2B5B78] px-3.5 text-xs font-semibold text-white hover:bg-[#204861]"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span>Abrir PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#B7C7D2] bg-[#EDF5F9] px-3.5 text-xs font-semibold text-[#1E445D] hover:bg-[#DCEBF3]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Descargar</span>
                      </button>
                      {supportsPdfShare && (
                        <button
                          type="button"
                          onClick={handleSharePdf}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#A5C6AE] bg-[#EDF6EE] px-3.5 text-xs font-semibold text-[#224A33] hover:bg-[#D9ECDD]"
                        >
                          <Share2 className="h-4 w-4" aria-hidden="true" />
                          <span>Compartir</span>
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomAttachment((prev) => !prev)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4C3AC] bg-[#FAF5EC] px-3 text-xs font-semibold text-[#4D3D31] hover:bg-[#EFE5D5]"
                  >
                    {zoomAttachment ? (
                      <>
                        <Minimize2 className="h-4 w-4" aria-hidden="true" />
                        <span>Ajustar</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                        <span>{attachmentIsPdf ? "Ampliar PDF" : "Ampliar captura"}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {pdfActionFeedback && (
                <p
                  role="status"
                  className="rounded-xl border border-[#C6D8E4] bg-[#F3F8FB] px-3 py-2 text-xs font-medium text-[#1E445D]"
                >
                  {pdfActionFeedback}
                </p>
              )}

              <div className="overflow-hidden rounded-2xl border border-[#D8C9B4] bg-white p-2 shadow-sm">
                {attachmentIsPdf ? (
                  <div className="space-y-2">
                    <iframe
                      src={pdfBlobUrl ?? pass.attachmentUrl}
                      title={`Vista previa PDF de ${pass.title}`}
                      className={`min-h-[280px] w-full rounded-xl border border-[#E6DAC8] bg-[#FAF6EE] ${
                        zoomAttachment ? "h-[70dvh]" : "h-[44dvh]"
                      }`}
                    />
                    <p className="flex items-center justify-center gap-1.5 px-2 text-center text-[11px] text-[#6B5A4D]">
                      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        En iOS o Android puedes usar «Abrir PDF», «Descargar» o «Compartir» para verlo a pantalla completa o guardarlo en Archivos.
                      </span>
                    </p>
                  </div>
                ) : (
                  <img
                    src={pass.attachmentUrl}
                    alt={`Documento o captura de ${pass.title}`}
                    className={`mx-auto w-full rounded-xl object-contain ${
                      zoomAttachment ? "max-h-[75dvh]" : "max-h-[48dvh]"
                    }`}
                  />
                )}
              </div>
            </div>
          )}

          {/* Datos prácticos en rejilla clara */}
          <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E2D4C0] bg-[#FAF6EE] p-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#B85334]" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C6A5B]">
                  Fecha
                </p>
                <p className="text-sm font-semibold text-[#2B211B]">
                  {formatLongDate(pass.date)}
                </p>
              </div>
            </div>

            {pass.time && (
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B85334]" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C6A5B]">
                    Hora
                  </p>
                  <p className="text-sm font-semibold text-[#2B211B]">
                    {pass.time}
                  </p>
                </div>
              </div>
            )}

            {pass.location && (
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B85334]" aria-hidden="true" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7C6A5B]">
                    Lugar / acceso
                  </p>
                  <p className="text-sm font-semibold text-[#2B211B]">
                    {pass.location}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Notas del pase */}
          {pass.notes && (
            <div className="rounded-2xl border border-dashed border-[#D6C5AE] bg-[#FFFDF8] p-4">
              <p className="font-stamp text-[10px] font-bold uppercase tracking-widest text-[#7C6A5B]">
                Notas prácticas
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#3D3128]">
                {pass.notes}
              </p>
            </div>
          )}

          {/* Enlace con el recuerdo/día del álbum y alta rápida de recordatorio */}
          <div className="flex flex-col gap-2.5 border-t border-dashed border-[#DFD1BC] pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onTogglePinPass(pass.id)}
                aria-pressed={Boolean(pass.pinned)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                  pass.pinned
                    ? "border-[#1E4760] bg-[#2B5B78] text-white hover:bg-[#204861]"
                    : "border-[#B7C7D2] bg-[#EDF5F9] text-[#1E445D] hover:bg-[#DCEBF3]"
                }`}
              >
                <Pin className="h-4 w-4" aria-hidden="true" />
                <span>{pass.pinned ? "Anclado ✓" : "Anclar"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const currentPass = pass;
                  onClose();
                  onCreateReminderFromPass(currentPass);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D9A958] bg-[#FEF6DF] px-3.5 text-xs font-semibold text-[#6E3F10] transition-colors hover:bg-[#FBE8B7] sm:text-sm"
              >
                <BellPlus className="h-4 w-4" aria-hidden="true" />
                <span>Programar aviso</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToTimeline(pass.date, linkedEntry?.id);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C8B296] bg-[#F6EFE2] px-3.5 text-xs font-semibold text-[#47382C] transition-colors hover:bg-[#ECE1CE] sm:text-sm"
              >
                <ExternalLink className="h-4 w-4 text-[#B85334]" aria-hidden="true" />
                <span>
                  {linkedEntry
                    ? `Ir al recuerdo`
                    : `Ver Día ${dayNumber > 0 ? dayNumber : ""} en diario`}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] shrink-0 rounded-xl bg-[#2B211B] px-5 text-sm font-semibold text-[#FFFDF8] transition-colors hover:bg-[#3F3128]"
            >
              Cerrar pase
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
