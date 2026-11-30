"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  BookOpen,
  Check,
  ClipboardPaste,
  ExternalLink,
  FileText,
  Guitar,
  Image as ImageIcon,
  Info,
  Loader2,
  Mic,
  MicOff,
  ScanText,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { openPdfDataUrlInNewTab } from "@/lib/backupUtils";
import { useLocale } from "@/lib/i18n";
import {
  parseTranscribedTextForEntry,
  parseTranscribedTextForSong,
  transcribeLocalFile,
  type LocalTranscriptionResult,
} from "@/lib/transcriptionUtils";
import type {
  DayGroup,
  NewEntryInput,
  NewGuitarSongInput,
  TripKind,
} from "@/types/travel";

export type TranscriptionTarget = "song" | "entry";

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<{
    isFinal?: boolean;
    0?: { transcript?: string };
  }>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
}

interface TranscriptionModalProps {
  isOpen: boolean;
  tripKind: TripKind;
  defaultTarget: TranscriptionTarget;
  defaultDate: string;
  dayGroups: DayGroup[];
  onClose: () => void;
  onSendToSongForm: (draft: NewGuitarSongInput) => void;
  onSaveSongDirectly: (draft: NewGuitarSongInput) => void;
  onSendToEntryForm: (draft: Partial<NewEntryInput>) => void;
  onSaveEntryDirectly: (draft: NewEntryInput) => void;
}

const MAX_ATTACHED_IMAGE_BYTES = 1.8 * 1024 * 1024; // 1,8 MB para no saturar localStorage móvil

export function TranscriptionModal({
  isOpen,
  tripKind,
  defaultTarget,
  defaultDate,
  dayGroups,
  onClose,
  onSendToSongForm,
  onSaveSongDirectly,
  onSendToEntryForm,
  onSaveEntryDirectly,
}: TranscriptionModalProps) {
  const { t } = useLocale();
  const titleId = useId();
  const isMeetupTrip = tripKind === "quedada";

  const [target, setTarget] = useState<TranscriptionTarget>(
    isMeetupTrip ? defaultTarget : "entry",
  );
  const [selectedDate, setSelectedDate] = useState(defaultDate);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeKb, setFileSizeKb] = useState<number | null>(null);
  const [previewKind, setPreviewKind] = useState<"image" | "pdf" | "text" | null>(
    null,
  );
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [attachImageToEntry, setAttachImageToEntry] = useState(false);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultMeta, setResultMeta] = useState<LocalTranscriptionResult | null>(
    null,
  );
  const [transcribedText, setTranscribedText] = useState("");
  const [useMonoFont, setUseMonoFont] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as WindowWithSpeechRecognition;
    setSpeechSupported(
      typeof win.SpeechRecognition === "function" ||
        typeof win.webkitSpeechRecognition === "function",
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setTarget(isMeetupTrip ? defaultTarget : "entry");
    setSelectedDate(defaultDate);
    setUseMonoFont(isMeetupTrip && defaultTarget === "song");
    setFeedbackError(null);
  }, [isOpen, isMeetupTrip, defaultTarget, defaultDate]);

  // Limpieza segura de Blob URL y reconocimiento de voz al cerrar o cambiar archivo
  useEffect(() => {
    return () => {
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl);
      }
    };
  }, [previewObjectUrl]);

  useEffect(() => {
    if (!isOpen && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignorado
      }
      recognitionRef.current = null;
      setIsDictating(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const parsedSongPreview = useMemo(() => {
    if (!transcribedText.trim()) return null;
    const baseName = fileName
      ? fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ")
      : "Canción transcrita";
    return parseTranscribedTextForSong(transcribedText, baseName);
  }, [transcribedText, fileName]);

  const parsedEntryPreview = useMemo(() => {
    if (!transcribedText.trim() && !(attachImageToEntry && imageDataUrl)) {
      return null;
    }
    return parseTranscribedTextForEntry(
      transcribedText,
      selectedDate,
      attachImageToEntry && imageDataUrl ? imageDataUrl : undefined,
    );
  }, [transcribedText, selectedDate, attachImageToEntry, imageDataUrl]);

  if (!isOpen) return null;

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFeedbackError(null);
    setIsProcessing(true);
    setFileName(file.name);
    setFileSizeKb(Math.max(1, Math.round(file.size / 1024)));
    setIsImageZoomed(false);

    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      setPreviewObjectUrl(null);
    }
    setImageDataUrl(null);
    setAttachImageToEntry(false);

    const lower = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" || lower.endsWith(".pdf");
    const isImage = file.type.startsWith("image/");

    if (isPdf) {
      setPreviewKind("pdf");
      setPreviewObjectUrl(URL.createObjectURL(file));
    } else if (isImage) {
      setPreviewKind("image");
      setPreviewObjectUrl(URL.createObjectURL(file));
      if (file.size <= MAX_ATTACHED_IMAGE_BYTES) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setImageDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    } else {
      setPreviewKind("text");
    }

    const result = await transcribeLocalFile(file);
    setResultMeta(result);
    if (result.error) {
      setFeedbackError(result.error);
    }
    if (result.text) {
      setTranscribedText(result.text);
    }
    setIsProcessing(false);
    // Permite volver a elegir el mismo archivo si el usuario lo desea
    event.target.value = "";
  };

  const handlePasteFromClipboard = async () => {
    setFeedbackError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.readText !== "function"
    ) {
      setFeedbackError(
        "Tu navegador bloquea el pegado automático. Mantén pulsado el cuadro de texto y elige «Pegar».",
      );
      return;
    }

    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        setFeedbackError("El portapapeles está vacío en este momento.");
        return;
      }
      setTranscribedText((prev) =>
        prev.trim() ? `${prev.trimEnd()}\n\n${clipText.trim()}` : clipText.trim(),
      );
    } catch {
      setFeedbackError(
        "No se concedió acceso al portapapeles. Mantén pulsado el cuadro de texto y pega manualmente.",
      );
    }
  };

  const handleToggleDictation = () => {
    setFeedbackError(null);
    if (isDictating && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignorado
      }
      recognitionRef.current = null;
      setIsDictating(false);
      return;
    }

    const win = window as WindowWithSpeechRecognition;
    const SpeechCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setFeedbackError("El dictado por voz no está disponible en este navegador.");
      return;
    }

    try {
      const rec = new SpeechCtor();
      rec.lang = "es-ES";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (event) => {
        let added = "";
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          if (item?.isFinal && item[0]?.transcript) {
            added += `${item[0].transcript.trim()}\n`;
          }
        }
        if (added.trim()) {
          setTranscribedText((prev) =>
            prev.trim() ? `${prev.trimEnd()}\n${added.trim()}` : added.trim(),
          );
        }
      };
      rec.onerror = () => {
        setIsDictating(false);
        setFeedbackError(
          "El dictado por voz se detuvo o no tiene permiso de micrófono.",
        );
      };
      rec.onend = () => {
        setIsDictating(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = rec;
      setIsDictating(true);
      rec.start();
    } catch {
      setIsDictating(false);
      setFeedbackError("No se pudo iniciar el dictado por voz en este dispositivo.");
    }
  };

  const handleClearAll = () => {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      setPreviewObjectUrl(null);
    }
    setFileName(null);
    setFileSizeKb(null);
    setPreviewKind(null);
    setImageDataUrl(null);
    setAttachImageToEntry(false);
    setResultMeta(null);
    setTranscribedText("");
    setFeedbackError(null);
  };

  const handleSubmitSong = (mode: "form" | "direct") => {
    if (!parsedSongPreview) {
      setFeedbackError(
        "Añade o transcribe primero la letra, acordes o tablatura en el cuadro editable.",
      );
      return;
    }
    if (mode === "form") {
      onSendToSongForm(parsedSongPreview);
    } else {
      onSaveSongDirectly(parsedSongPreview);
    }
    onClose();
  };

  const handleSubmitEntry = (mode: "form" | "direct") => {
    if (!parsedEntryPreview) {
      setFeedbackError(
        "Transcribe, pega o escribe el texto del recuerdo antes de enviarlo al cuaderno.",
      );
      return;
    }
    const finalDraft: Partial<NewEntryInput> = {
      ...parsedEntryPreview,
      date: selectedDate || parsedEntryPreview.date || defaultDate,
    };

    if (mode === "form") {
      onSendToEntryForm(finalDraft);
    } else {
      onSaveEntryDirectly({
        category: finalDraft.category ?? "nota",
        title: finalDraft.title?.trim() || "Recuerdo transcrito",
        date: finalDraft.date || defaultDate,
        time: finalDraft.time,
        location: finalDraft.location,
        bookingCode: finalDraft.bookingCode,
        photoUrl: finalDraft.photoUrl,
        notes: finalDraft.notes,
      });
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#23160D]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="safe-bottom flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-[#D4BC96] bg-[#FFFDF8] shadow-2xl sm:rounded-2xl">
        {/* Cabecera fija */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5D3B5] bg-[#FAF2E2] px-5 py-4">
          <div className="min-w-0">
            <span className="font-stamp inline-flex items-center gap-1.5 rounded-full border border-[#B7CBB8] bg-[#E8F3E9] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#224A33] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t(
                "100 % local · 0 € · sin subir archivos a la nube",
                "100% local · $0 · no cloud uploads",
              )}
            </span>
            <h2
              id={titleId}
              className="mt-1.5 flex items-center gap-2 font-serif text-xl font-bold text-[#352214] sm:text-2xl"
            >
              <ScanText className="h-5 w-5 shrink-0 text-[#A64B2A]" aria-hidden="true" />
              <span>
                {t(
                  "Transcribir desde imagen o PDF",
                  "Transcribe from image or PDF",
                )}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[#6B5542] sm:text-sm">
              {t(
                "Extrae o transcribe texto editable desde una captura, foto o PDF y envíalo al cancionero o a un recuerdo del cuaderno.",
                "Extract or transcribe editable text from a screenshot, photo, or PDF and send it to the songbook or a notebook memory.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar asistente de transcripción"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8C29F] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Cuerpo desplazable */}
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">
          {/* Paso 1: Selector de archivo */}
          <div className="rounded-2xl border border-dashed border-[#CCA97E] bg-[#FAF5EA] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-stamp text-[11px] font-bold tracking-[0.12em] text-[#8E3C20] uppercase">
                  {t(
                    "1. Selecciona imagen / captura o archivo PDF",
                    "1. Choose image / screenshot or PDF file",
                  )}
                </p>
                <p className="mt-0.5 text-xs text-[#6B5542]">
                  {t(
                    "Extrae texto al instante de PDFs digitales y texto/ChordPro; para capturas o PDFs escaneados muestra vista ampliada junto al editor.",
                    "Instantly extracts text from digital PDFs and text/ChordPro files; for screenshots or scanned PDFs shows a zoomable preview beside the editor.",
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-4 py-2 text-xs font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#8E3C20]"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {fileName
                      ? t("Cambiar archivo", "Change file")
                      : t("Elegir imagen o PDF", "Choose image or PDF")}
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,application/pdf,.pdf,.txt,.md,.cho,.chordpro,.crd"
                  onChange={handleFileSelected}
                  className="sr-only"
                />

                {(fileName || transcribedText) && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    aria-label="Limpiar archivo y texto transcrito"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DFCCA8] bg-[#FFFDF8] px-3 text-xs font-semibold text-[#6B5542] hover:bg-[#F3E6CE]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            {fileName && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-[#DFCCA8] pt-3 text-xs text-[#4B3524]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DFCCA8] bg-[#FFFDF8] px-2.5 py-1 font-semibold">
                  {previewKind === "pdf" ? (
                    <FileText className="h-3.5 w-3.5 text-[#A64B2A]" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5 text-[#2B5B78]" aria-hidden="true" />
                  )}
                  <span className="max-w-[240px] truncate">{fileName}</span>
                  {fileSizeKb !== null && (
                    <span className="text-[#8B735B]">({fileSizeKb} KB)</span>
                  )}
                </span>
                {resultMeta?.methodLabel && (
                  <span className="rounded-lg bg-[#EFE4CF] px-2.5 py-1 text-[11px] font-medium text-[#5B4430]">
                    {resultMeta.methodLabel}
                  </span>
                )}
              </div>
            )}

            {resultMeta?.notice && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E2C28E] bg-[#FEF7E6] p-3 text-xs leading-relaxed text-[#6B4315]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B4691E]" aria-hidden="true" />
                <p>{resultMeta.notice}</p>
              </div>
            )}
          </div>

          {/* Paso 2: Vista previa + cuadro editable (en paralelo en tablet/escritorio) */}
          <div
            className={`grid grid-cols-1 gap-4 ${
              previewObjectUrl ? "md:grid-cols-2" : ""
            }`}
          >
            {previewObjectUrl && previewKind === "image" && (
              <div className="flex flex-col rounded-2xl border border-[#DFCCA8] bg-[#FAF4E8] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-stamp text-[10px] font-bold tracking-[0.14em] text-[#6B5542] uppercase">
                    Referencia visual
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsImageZoomed((prev) => !prev)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4BC96] bg-[#FFFDF8] px-2.5 text-[11px] font-semibold text-[#5B4430] hover:bg-[#F3E6CE]"
                  >
                    {isImageZoomed ? (
                      <>
                        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ajustar</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ampliar</span>
                      </>
                    )}
                  </button>
                </div>
                <div
                  className={`overflow-auto rounded-xl border border-[#E5D3B5] bg-white ${
                    isImageZoomed ? "max-h-[420px]" : "max-h-[280px]"
                  }`}
                >
                  <img
                    src={previewObjectUrl}
                    alt={`Vista previa de ${fileName ?? "imagen seleccionada"}`}
                    className={
                      isImageZoomed
                        ? "w-[170%] max-w-none"
                        : "h-auto w-full object-contain"
                    }
                  />
                </div>
              </div>
            )}

            {previewObjectUrl && previewKind === "pdf" && (
              <div className="flex flex-col rounded-2xl border border-[#DFCCA8] bg-[#FAF4E8] p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-stamp text-[10px] font-bold tracking-[0.14em] text-[#6B5542] uppercase">
                    Vista previa PDF local
                  </span>
                  <button
                    type="button"
                    onClick={() => openPdfDataUrlInNewTab(previewObjectUrl)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4BC96] bg-[#FFFDF8] px-2.5 text-[11px] font-semibold text-[#2B5B78] hover:bg-[#EDF5F9]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Abrir PDF aparte</span>
                  </button>
                </div>
                <object
                  data={previewObjectUrl}
                  type="application/pdf"
                  className="h-[280px] w-full rounded-xl border border-[#E5D3B5] bg-white"
                >
                  <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-[#6B5542]">
                    <FileText className="h-8 w-8 text-[#A64B2A]" aria-hidden="true" />
                    <p>
                      Tu navegador móvil no incrusta PDFs aquí. Usa «Abrir PDF
                      aparte» para consultarlo en paralelo.
                    </p>
                  </div>
                </object>
              </div>
            )}

            {/* Cuadro editable de transcripción */}
            <div className="flex flex-col space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="transcribed-text-editor"
                  className="font-stamp text-[11px] font-bold tracking-[0.12em] text-[#5B4430] uppercase"
                >
                  2. Texto transcrito (revisa o edita antes de guardar)
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePasteFromClipboard}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D4BC96] bg-[#FAF2E2] px-2.5 text-xs font-semibold text-[#5B4430] hover:bg-[#F2E2C5]"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pegar</span>
                  </button>

                  {speechSupported && (
                    <button
                      type="button"
                      onClick={handleToggleDictation}
                      aria-pressed={isDictating}
                      className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
                        isDictating
                          ? "border-[#9A3A28] bg-[#B85334] text-white"
                          : "border-[#D4BC96] bg-[#FAF2E2] text-[#5B4430] hover:bg-[#F2E2C5]"
                      }`}
                    >
                      {isDictating ? (
                        <>
                          <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Parar voz</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Dictar</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setUseMonoFont((prev) => !prev)}
                    aria-pressed={useMonoFont}
                    className={`inline-flex min-h-[38px] items-center rounded-lg border px-2.5 font-mono text-[11px] font-bold ${
                      useMonoFont
                        ? "border-[#4B3524] bg-[#4B3524] text-[#FFFDF8]"
                        : "border-[#D4BC96] bg-[#FFFDF8] text-[#5B4430]"
                    }`}
                  >
                    Tab / Mono
                  </button>
                </div>
              </div>

              <textarea
                id="transcribed-text-editor"
                rows={previewObjectUrl ? 11 : 9}
                value={transcribedText}
                onChange={(event) => {
                  setTranscribedText(event.target.value);
                  if (feedbackError) setFeedbackError(null);
                }}
                placeholder={
                  target === "song"
                    ? "Aquí aparecerá el texto del PDF o puedes pegar/editar:\n\nTítulo de la canción\nArtista: ...\nTono: Sol M · Cejilla traste 2\nAcordes: G · D · Em · C\n\n[G]Primera línea de la [D]letra..."
                    : "Aquí aparecerá el texto extraído del PDF o captura para revisarlo y guardarlo en tu cuaderno...\n\nTambién puedes añadir líneas como:\nLugar: ...\nCódigo: ..."
                }
                spellCheck={!useMonoFont}
                className={`w-full flex-1 rounded-2xl border border-[#D4BC96] bg-[#FFFDF8] p-3.5 text-base leading-relaxed text-[#2F1F14] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm ${
                  useMonoFont ? "font-mono text-[13px]" : ""
                }`}
              />
            </div>
          </div>

          {/* Paso 3: Selección de destino */}
          <div className="rounded-2xl border border-[#DFCCA8] bg-[#FAF4E8] p-4 space-y-4">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="font-stamp text-[11px] font-bold tracking-[0.12em] text-[#5B4430] uppercase">
                3. Destino en el cuaderno
              </span>

              {isMeetupTrip && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTarget("song");
                      setUseMonoFont(true);
                    }}
                    aria-pressed={target === "song"}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                      target === "song"
                        ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8] shadow-xs"
                        : "border-[#D4BC96] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
                    }`}
                  >
                    <Guitar className="h-4 w-4" aria-hidden="true" />
                    <span>Cancionero</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTarget("entry");
                      setUseMonoFont(false);
                    }}
                    aria-pressed={target === "entry"}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                      target === "entry"
                        ? "border-[#2B5B78] bg-[#2B5B78] text-[#FFFDF8] shadow-xs"
                        : "border-[#D4BC96] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
                    }`}
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Recuerdo / día</span>
                  </button>
                </div>
              )}
            </div>

            {target === "song" && isMeetupTrip ? (
              <div className="space-y-3">
                {parsedSongPreview ? (
                  <div className="rounded-xl border border-[#DFCCA8] bg-[#FFFDF8] p-3 text-xs text-[#4B3524]">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-[#8E3C20]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Detección automática para el cancionero</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-[#FAF2E2] px-2 py-0.5 font-semibold">
                        Título: {parsedSongPreview.title}
                      </span>
                      {parsedSongPreview.artist && (
                        <span className="rounded-md bg-[#FAF2E2] px-2 py-0.5">
                          Artista: {parsedSongPreview.artist}
                        </span>
                      )}
                      {parsedSongPreview.keyOrCapo && (
                        <span className="rounded-md bg-[#FBEAE0] px-2 py-0.5 font-semibold text-[#8E3C20]">
                          {parsedSongPreview.keyOrCapo}
                        </span>
                      )}
                      {parsedSongPreview.chordsOrTab && (
                        <span className="rounded-md bg-[#E8F3E9] px-2 py-0.5 font-semibold text-[#224A33]">
                          Acordes / tablatura detectados
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#6B5542]">
                    Cuando haya texto en el cuadro superior, detectaremos
                    automáticamente título, tono/cejilla, acordes/tablatura y
                    letra.
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleSubmitSong("form")}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-4 text-sm font-semibold text-[#4B3524] transition hover:bg-[#F3E6CE]"
                  >
                    <Guitar className="h-4 w-4 text-[#A64B2A]" aria-hidden="true" />
                    <span>
                      {t("Revisar en ficha de canción", "Review in song form")}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitSong("direct")}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-5 text-sm font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#8E3C20]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t("Guardar canción ahora", "Save song now")}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="transcription-entry-date"
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5B4430]"
                    >
                      Día / fecha destino en el cuaderno
                    </label>
                    <input
                      id="transcription-entry-date"
                      type="date"
                      value={selectedDate}
                      onChange={(event) => setSelectedDate(event.target.value)}
                      className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3 py-2 text-base text-[#2F1F14] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
                    />
                  </div>

                  {dayGroups.length > 0 && (
                    <div>
                      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#5B4430]">
                        Acceso rápido a días existentes
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {dayGroups.slice(0, 5).map((group) => (
                          <button
                            key={group.date}
                            type="button"
                            onClick={() => setSelectedDate(group.date)}
                            className={`min-h-[38px] rounded-lg border px-2.5 text-xs font-semibold transition ${
                              selectedDate === group.date
                                ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8]"
                                : "border-[#D4BC96] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
                            }`}
                          >
                            {group.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {previewKind === "image" && imageDataUrl && (
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#DFCCA8] bg-[#FFFDF8] px-3.5 py-2 text-xs font-medium text-[#4B3524]">
                    <input
                      type="checkbox"
                      checked={attachImageToEntry}
                      onChange={(event) =>
                        setAttachImageToEntry(event.target.checked)
                      }
                      className="h-4 w-4 rounded accent-[#A64B2A]"
                    />
                    <span>
                      Adjuntar también esta imagen como fotografía del recuerdo
                      (se guarda en local)
                    </span>
                  </label>
                )}

                {parsedEntryPreview && (
                  <div className="rounded-xl border border-[#DFCCA8] bg-[#FFFDF8] p-3 text-xs text-[#4B3524]">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-[#2B5B78]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Vista previa para el cuaderno</span>
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {parsedEntryPreview.title && (
                        <span className="rounded-md bg-[#FAF2E2] px-2 py-0.5 font-semibold">
                          Título: {parsedEntryPreview.title}
                        </span>
                      )}
                      {parsedEntryPreview.time && (
                        <span className="rounded-md bg-[#FAF2E2] px-2 py-0.5">
                          Hora: {parsedEntryPreview.time}
                        </span>
                      )}
                      {parsedEntryPreview.location && (
                        <span className="rounded-md bg-[#FAF2E2] px-2 py-0.5">
                          Lugar: {parsedEntryPreview.location}
                        </span>
                      )}
                      {parsedEntryPreview.bookingCode && (
                        <span className="rounded-md bg-[#EDF5F9] px-2 py-0.5 font-mono font-bold text-[#1E445D]">
                          Ref: {parsedEntryPreview.bookingCode}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => handleSubmitEntry("form")}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-4 text-sm font-semibold text-[#4B3524] transition hover:bg-[#F3E6CE]"
                  >
                    <BookOpen className="h-4 w-4 text-[#2B5B78]" aria-hidden="true" />
                    <span>
                      {t("Revisar en formulario de recuerdo", "Review in memory form")}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitEntry("direct")}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#204B66] bg-[#2B5B78] px-5 text-sm font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#204B66]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t("Guardar recuerdo ahora", "Save memory now")}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {feedbackError && (
            <p
              role="alert"
              className="rounded-xl border border-[#E0A79A] bg-[#FBEAE5] px-3.5 py-2.5 text-xs font-semibold text-[#91301F]"
            >
              {feedbackError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
