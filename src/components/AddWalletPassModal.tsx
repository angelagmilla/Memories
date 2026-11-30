"use client";

import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from "react";
import {
  FileText,
  ImagePlus,
  Pin,
  Plane,
  ReceiptText,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { formatShortDate } from "@/lib/dateUtils";
import { localizeWalletPassMeta, useLocale } from "@/lib/i18n";
import {
  WALLET_PASS_TYPES,
  getWalletPassMeta,
  inferWalletPassTypeFromEntry,
  isPdfAttachment,
  type NewWalletPassInput,
  type TravelEntry,
  type TripKind,
  type WalletPassType,
} from "@/types/travel";

const MAX_WALLET_FILE_BYTES = 2_500_000; // ~2,5 MB para proteger cuota local de localStorage

interface AddWalletPassModalProps {
  isOpen: boolean;
  defaultDate: string;
  tripKind?: TripKind;
  entries: TravelEntry[];
  prefillEntry?: TravelEntry | null;
  onClose: () => void;
  onSubmit: (input: NewWalletPassInput) => void;
}

function WalletTypeIcon({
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

export function AddWalletPassModal({
  isOpen,
  defaultDate,
  tripKind = "clasico",
  entries,
  prefillEntry,
  onClose,
  onSubmit,
}: AddWalletPassModalProps) {
  const { locale, t } = useLocale();
  const titleId = useId();
  const [type, setType] = useState<WalletPassType>("embarque");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [bookingCode, setBookingCode] = useState("");
  const [notes, setNotes] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentMimeType, setAttachmentMimeType] = useState<string | undefined>(
    undefined,
  );
  const [attachmentFileName, setAttachmentFileName] = useState<string | undefined>(
    undefined,
  );
  const [pinned, setPinned] = useState(false);
  const [linkedEntryId, setLinkedEntryId] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (prefillEntry) {
      setType(inferWalletPassTypeFromEntry(prefillEntry.category));
      setTitle(prefillEntry.title);
      setDate(prefillEntry.date);
      setTime(prefillEntry.time ?? "");
      setLocation(prefillEntry.location ?? "");
      setBookingCode(prefillEntry.bookingCode ?? "");
      setNotes(prefillEntry.notes ?? "");
      setAttachmentUrl("");
      setAttachmentMimeType(undefined);
      setAttachmentFileName(undefined);
      setPinned(false);
      setLinkedEntryId(prefillEntry.id);
    } else {
      setType("embarque");
      setTitle("");
      setDate(defaultDate);
      setTime("");
      setLocation("");
      setBookingCode("");
      setNotes("");
      setAttachmentUrl("");
      setAttachmentMimeType(undefined);
      setAttachmentFileName(undefined);
      setPinned(false);
      setLinkedEntryId("");
    }
    setErrorMessage(null);
  }, [isOpen, defaultDate, prefillEntry]);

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

  if (!isOpen) {
    return null;
  }

  const activeMeta = localizeWalletPassMeta(
    getWalletPassMeta(type, tripKind),
    tripKind,
    locale,
  );

  const handleLinkedEntryChange = (entryId: string) => {
    setLinkedEntryId(entryId);
    const selected = entries.find((item) => item.id === entryId);
    if (!selected) return;

    // Rellena automáticamente solo los campos que estén vacíos para ahorrar tiempo en móvil
    setDate(selected.date);
    if (!title.trim()) setTitle(selected.title);
    if (!time.trim() && selected.time) setTime(selected.time);
    if (!location.trim() && selected.location) setLocation(selected.location);
    if (!bookingCode.trim() && selected.bookingCode) {
      setBookingCode(selected.bookingCode);
    }
  };

  const handleAttachmentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const isImage =
      file.type.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif|svg|heic|heif)$/i.test(lowerName);
    const isPdf =
      file.type === "application/pdf" || lowerName.endsWith(".pdf");

    if (!isImage && !isPdf) {
      setErrorMessage(
        "Selecciona una imagen (PNG, JPG, WebP, HEIC) o un documento PDF válido.",
      );
      return;
    }

    if (file.size > MAX_WALLET_FILE_BYTES) {
      setErrorMessage(
        "El archivo supera el límite local recomendado (2,5 MB). Comprímelo o adjunta una captura más ligera.",
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAttachmentUrl(reader.result);
        setAttachmentMimeType(isPdf ? "application/pdf" : file.type || "image/jpeg");
        setAttachmentFileName(file.name);
        setErrorMessage(null);
      }
    };
    reader.onerror = () => {
      setErrorMessage("No se pudo leer el archivo seleccionado en este dispositivo.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMessage("Añade un título para identificar este pase o reserva.");
      return;
    }
    if (!date) {
      setErrorMessage("Indica la fecha para vincular el pase con su día de viaje.");
      return;
    }

    onSubmit({
      type,
      title: cleanTitle,
      date,
      time: time.trim() || undefined,
      location: location.trim() || undefined,
      bookingCode: bookingCode.trim() ? bookingCode.trim().toUpperCase() : undefined,
      notes: notes.trim() || undefined,
      attachmentUrl: attachmentUrl.trim() || undefined,
      attachmentMimeType: attachmentUrl.trim() ? attachmentMimeType : undefined,
      attachmentFileName: attachmentUrl.trim() ? attachmentFileName : undefined,
      pinned: pinned || undefined,
      linkedEntryId: linkedEntryId || undefined,
    });

    onClose();
  };

  const sortedEntries = [...entries].sort((a, b) =>
    a.date !== b.date
      ? a.date.localeCompare(b.date)
      : (a.time ?? "99:99").localeCompare(b.time ?? "99:99"),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#231912]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="safe-bottom paper-sheet overscroll-contain relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#D4C3AC] p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6">
        <span
          aria-hidden="true"
          className="washi-tape pointer-events-none mx-auto mb-3 block h-4 w-24 rotate-1 rounded-[2px] bg-[#2B5B78]/45"
        />

        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D8C9B4] pb-3.5">
          <div>
            <h2
              id={titleId}
              className="font-editorial text-xl font-bold text-[#2B211B] sm:text-2xl"
            >
              {t("Guardar pase en la Wallet", "Save pass to Wallet")}
            </h2>
            <p className="mt-0.5 text-xs text-[#6B5A4D] sm:text-sm">
              {t(
                "Disponible sin conexión en este dispositivo y vinculado a tu viaje.",
                "Available offline on this device and linked to your notebook.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal de Wallet"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#D5C4AE] bg-[#FFFDF8] text-[#5C4B3E] transition-colors hover:bg-[#EFE5D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Selector de tipo de documento */}
          <fieldset>
            <legend className="font-stamp mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B5A4D]">
              Tipo de documento
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {WALLET_PASS_TYPES.map((rawItem) => {
                const item = getWalletPassMeta(rawItem.id, tripKind);
                const selected = item.id === type;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id)}
                    aria-pressed={selected}
                    className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-all ${
                      selected
                        ? item.activeChipClasses
                        : "border-[#D7C7B2] bg-[#FFFDF8] text-[#4E3F34] hover:border-[#BFA88E] hover:bg-[#F6EFE2]"
                    }`}
                  >
                    <WalletTypeIcon type={item.id} className="h-4 w-4" />
                    <span>{item.shortLabel}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-[#746253]">{activeMeta.label}</p>
          </fieldset>

          {/* Vínculo con evento del álbum */}
          <div>
            <label
              htmlFor="wallet-linked-entry"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Vincular con evento del álbum (opcional)
            </label>
            <select
              id="wallet-linked-entry"
              value={linkedEntryId}
              onChange={(event) => handleLinkedEntryChange(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#2B211B] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
            >
              <option value="">Solo vincular por fecha del viaje</option>
              {sortedEntries.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {formatShortDate(entry.date)}
                  {entry.time ? ` · ${entry.time}` : ""} — {entry.title}
                </option>
              ))}
            </select>
          </div>

          {/* Título */}
          <div>
            <label
              htmlFor="wallet-title"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Título del pase o reserva *
            </label>
            <input
              id="wallet-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={activeMeta.placeholderTitle}
              className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
            />
          </div>

          {/* Fecha y hora */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wallet-date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Fecha *
              </label>
              <input
                id="wallet-date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
              />
            </div>

            <div>
              <label
                htmlFor="wallet-time"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Hora (opcional)
              </label>
              <input
                id="wallet-time"
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
              />
            </div>
          </div>

          {/* Lugar y código */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wallet-location"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Lugar / puerta / dirección
              </label>
              <input
                id="wallet-location"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={activeMeta.placeholderLocation}
                className="min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
              />
            </div>

            <div>
              <label
                htmlFor="wallet-code"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
              >
                Código / localizador
              </label>
              <input
                id="wallet-code"
                type="text"
                value={bookingCode}
                onChange={(event) => setBookingCode(event.target.value)}
                placeholder="Ej. IB-3102-LX"
                className="font-stamp min-h-[44px] w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm uppercase tracking-wider text-[#2B211B] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#9D8C7D] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
              />
            </div>
          </div>

          {/* Adjuntar imagen, captura o PDF local */}
          <div className="space-y-2">
            <label
              htmlFor="wallet-attachment"
              className="block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Imagen, captura o PDF del pase / reserva (máx. 2,5 MB en local)
            </label>
            <label
              htmlFor="wallet-attachment"
              className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#B7C7D2] bg-[#F7FAFC] px-4 py-3 text-sm font-medium text-[#2B495E] transition-colors hover:border-[#2B5B78] hover:bg-[#EDF5F9]"
            >
              <ImagePlus className="h-4 w-4 text-[#2B5B78]" aria-hidden="true" />
              <span>
                {attachmentUrl
                  ? "Cambiar imagen o PDF adjunto"
                  : "Adjuntar imagen o PDF desde el dispositivo"}
              </span>
              <input
                id="wallet-attachment"
                type="file"
                accept="image/*,application/pdf,.pdf"
                onChange={handleAttachmentChange}
                className="sr-only"
              />
            </label>

            {attachmentUrl && (
              <div className="relative rounded-xl border border-[#D8C9B4] bg-white p-3 shadow-xs">
                {isPdfAttachment(attachmentUrl, attachmentMimeType) ? (
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#B7C7D2] bg-[#F4F8FB] px-3 py-2.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B5B78] text-white">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#1E445D] sm:text-sm">
                        {attachmentFileName || "Documento PDF adjunto"}
                      </p>
                      <p className="text-[11px] text-[#546E80]">
                        PDF guardado en local · listo para abrir o descargar desde la Wallet
                      </p>
                    </div>
                  </div>
                ) : (
                  <img
                    src={attachmentUrl}
                    alt="Vista previa de la captura del pase"
                    className="max-h-44 w-full rounded-lg object-contain"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentUrl("");
                    setAttachmentMimeType(undefined);
                    setAttachmentFileName(undefined);
                  }}
                  className="mt-2 inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quitar archivo</span>
                </button>
              </div>
            )}
          </div>

          {/* Anclar en acceso rápido */}
          <label className="flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-[#B7C7D2] bg-[#F4F8FB] px-3.5 py-2 text-xs text-[#2B495E]">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(event) => setPinned(event.target.checked)}
              className="h-4 w-4 rounded accent-[#2B5B78]"
            />
            <Pin className="h-3.5 w-3.5 shrink-0 text-[#2B5B78]" aria-hidden="true" />
            <span className="font-semibold">
              Anclar este pase en el acceso rápido superior del cuaderno
            </span>
          </label>

          {/* Notas */}
          <div>
            <label
              htmlFor="wallet-notes"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5E4D40]"
            >
              Notas prácticas
            </label>
            <textarea
              id="wallet-notes"
              rows={2}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Puerta de acceso, horario límite de embarque, requisitos..."
              className="w-full rounded-xl border border-[#D2C1AA] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#2B211B] placeholder:text-[#9D8C7D] focus:border-[#2B5B78] focus:outline-none focus:ring-2 focus:ring-[#2B5B78]/20"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl border border-[#D2C1AA] bg-[#FFFDF8] px-4 py-2.5 text-sm font-semibold text-[#554539] transition-colors hover:bg-[#EFE5D6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl border border-[#1E4760] bg-[#2B5B78] px-5 py-2.5 text-sm font-semibold text-[#FFFDF8] shadow-sm transition-colors hover:bg-[#224A63] active:scale-[0.99]"
            >
              Guardar en la Wallet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
