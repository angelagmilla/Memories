"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Guitar,
  Music,
  Pencil,
  Plus,
  Printer,
  ScanText,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import type { GuitarSong, NewGuitarSongInput } from "@/types/travel";

const EMPTY_TAB_TEMPLATE = [
  "e|-----------------|-----------------|",
  "B|-----------------|-----------------|",
  "G|-----------------|-----------------|",
  "D|-----------------|-----------------|",
  "A|-----------------|-----------------|",
  "E|-----------------|-----------------|",
].join("\n");

/**
 * Resalta acordes escritos entre corchetes (ej. [Am], [G7], [D]) dentro de una línea de letra
 * para que destaquen visualmente al tocar la guitarra en pantalla táctil.
 */
function renderLyricsWithChords(lyrics: string) {
  const lines = lyrics.split("\n");
  return lines.map((line, lineIdx) => {
    if (!line.trim()) {
      return <div key={`empty-${lineIdx}`} className="h-3" />;
    }
    const parts = line.split(/(\[[^\]]+\])/g);
    return (
      <p key={`line-${lineIdx}`} className="leading-relaxed">
        {parts.map((part, partIdx) => {
          if (part.startsWith("[") && part.endsWith("]") && part.length > 2) {
            return (
              <span
                key={`chord-${lineIdx}-${partIdx}`}
                className="mx-0.5 inline-block rounded border border-[#D9A789] bg-[#FBEAE0] px-1.5 py-0.25 font-mono text-[0.85em] font-bold text-[#8E3C20]"
              >
                {part.slice(1, -1)}
              </span>
            );
          }
          return <span key={`txt-${lineIdx}-${partIdx}`}>{part}</span>;
        })}
      </p>
    );
  });
}

interface GuitarSongbookViewProps {
  tripTitle: string;
  songs: GuitarSong[];
  onOpenAddSong: () => void;
  onOpenTranscribeSong: () => void;
  onEditSong: (song: GuitarSong) => void;
  onDeleteSong: (id: string) => void;
  onOpenPrintAlbum: () => void;
}

export function GuitarSongbookView({
  tripTitle,
  songs,
  onOpenAddSong,
  onOpenTranscribeSong,
  onEditSong,
  onDeleteSong,
  onOpenPrintAlbum,
}: GuitarSongbookViewProps) {
  const { t } = useLocale();
  const [searchQuery, setSearchQuery] = useState("");
  const [readingSongId, setReadingSongId] = useState<string | null>(null);
  const [readerFontLevel, setReaderFontLevel] = useState<0 | 1 | 2>(1);
  const [readerMode, setReaderMode] = useState<"todo" | "tab" | "letra">(
    "todo",
  );

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter((song) => {
      const haystack = [
        song.title,
        song.artist ?? "",
        song.keyOrCapo ?? "",
        song.rhythmNote ?? "",
        song.chordsOrTab ?? "",
        song.lyrics,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [songs, searchQuery]);

  const readingIndex = useMemo(
    () =>
      readingSongId
        ? filteredSongs.findIndex((song) => song.id === readingSongId)
        : -1,
    [filteredSongs, readingSongId],
  );

  const activeReadingSong =
    readingIndex >= 0 ? filteredSongs[readingIndex] : null;

  useEffect(() => {
    if (readingSongId && !activeReadingSong) {
      setReadingSongId(null);
    }
  }, [readingSongId, activeReadingSong]);

  const lyricsFontClass =
    readerFontLevel === 0
      ? "text-sm"
      : readerFontLevel === 1
        ? "text-base sm:text-lg"
        : "text-lg sm:text-xl";

  const tabFontClass =
    readerFontLevel === 0
      ? "text-xs"
      : readerFontLevel === 1
        ? "text-[13px] sm:text-sm"
        : "text-sm sm:text-base";

  return (
    <section
      aria-label="Cancionero para guitarra de la quedada"
      className="space-y-5"
    >
      {/* Cabecera */}
      <div className="paper-card rounded-2xl border border-[#D8BE9A] bg-[#FFFDF8] p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="font-stamp inline-flex items-center gap-1.5 rounded-full border border-[#D7A286] bg-[#FBEAE0] px-2.5 py-0.5 text-[11px] font-bold tracking-[0.14em] text-[#8E3C20] uppercase">
              <Guitar className="h-3.5 w-3.5" />
              {t("Cancionero offline", "Offline songbook")} · {tripTitle}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#3D2719]">
              {t("Cancionero para guitarra", "Guitar songbook")} ({songs.length})
            </h2>
            <p className="mt-1 text-sm text-[#6B5542]">
              {t(
                "Guarda letras, acordes, tono/cejilla y tablaturas de 6 cuerdas para tocar juntos sin conexión durante la sobremesa.",
                "Store lyrics, chords, key/capo, and 6-string tabs to play together offline.",
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenAddSong}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-4 py-2 text-sm font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#8E3C20] active:scale-[0.99]"
            >
              <Plus className="h-4 w-4" />
              {t("Añadir canción", "Add song")}
            </button>
            <button
              type="button"
              onClick={onOpenTranscribeSong}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#C9A87E] bg-[#FBEAE0] px-3.5 py-2 text-xs font-semibold text-[#8E3C20] transition hover:bg-[#F5D8C6]"
            >
              <ScanText className="h-4 w-4" />
              {t("Transcribir imagen / PDF", "Transcribe image / PDF")}
            </button>
            <button
              type="button"
              onClick={onOpenPrintAlbum}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FAF2E2] px-3.5 py-2 text-xs font-semibold text-[#563F2B] transition hover:bg-[#F3E5CA]"
            >
              <Printer className="h-4 w-4" />
              {t("Cancionero en PDF", "Songbook PDF")}
            </button>
          </div>
        </div>

        {/* Buscador instantáneo local */}
        <div className="relative mt-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8D745C]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={t(
              "Buscar por título, artista, tono, cejilla, acorde o letra...",
              "Search by title, artist, key, capo, chord, or lyrics...",
            )}
            className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FAF4E8] py-2.5 pr-10 pl-10 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:bg-[#FFFDF8] focus:outline-none sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda de canciones"
              className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#7D6650] hover:bg-[#EADAC0]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Lista de canciones */}
      {filteredSongs.length === 0 ? (
        <div className="paper-card rounded-2xl border border-dashed border-[#D2B78F] bg-[#FFFDF8] p-8 text-center">
          <Music className="mx-auto h-10 w-10 text-[#B48A5E]" />
          <h3 className="mt-3 font-serif text-lg font-bold text-[#3D2719]">
            {songs.length === 0
              ? "Tu cancionero está esperando la primera canción"
              : "No hay canciones que coincidan con tu búsqueda"}
          </h3>
          <p className="mt-1 text-sm text-[#6B5542]">
            {songs.length === 0
              ? "Añade acordes, tablaturas de 6 cuerdas y letras para tener el repertorio listo incluso sin cobertura."
              : "Prueba con otro título, artista o limpia el buscador."}
          </p>
          <div className="mt-4 flex justify-center">
            {songs.length === 0 ? (
              <button
                type="button"
                onClick={onOpenAddSong}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-4 py-2 text-sm font-semibold text-[#FFFDF8] hover:bg-[#8E3C20]"
              >
                <Plus className="h-4 w-4" />
                Añadir primera canción
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4BC96] bg-[#FAF2E2] px-4 py-2 text-sm font-semibold text-[#4B3524]"
              >
                Mostrar todo el cancionero
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSongs.map((song) => {
            const firstLyricLines = song.lyrics
              .split("\n")
              .filter((line) => line.trim())
              .slice(0, 2)
              .join(" / ");

            return (
              <article
                key={song.id}
                className="paper-card flex flex-col justify-between rounded-2xl border border-[#D8BE9A] bg-[#FFFDF8] p-4.5 shadow-xs transition hover:border-[#C29B6C]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-serif text-lg font-bold leading-snug text-[#3D2719]">
                        {song.title}
                      </h3>
                      {song.artist && (
                        <p className="mt-0.5 text-xs font-medium text-[#7B624B]">
                          {song.artist}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFCCA8] bg-[#FAF2E2] text-[#A64B2A]">
                      <Guitar className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {song.keyOrCapo && (
                      <span className="inline-flex items-center rounded-md border border-[#D9A789] bg-[#FBEAE0] px-2 py-0.5 text-[11px] font-semibold text-[#8E3C20]">
                        {song.keyOrCapo}
                      </span>
                    )}
                    {song.chordsOrTab?.trim() && (
                      <span className="inline-flex items-center rounded-md border border-[#B7CBB8] bg-[#E8F3E9] px-2 py-0.5 text-[11px] font-semibold text-[#2C573E]">
                        Con acordes / tab
                      </span>
                    )}
                  </div>

                  {song.rhythmNote && (
                    <p className="mt-2 text-xs text-[#6B5542]">
                      <span className="font-semibold text-[#4B3524]">
                        Ritmo:
                      </span>{" "}
                      {song.rhythmNote}
                    </p>
                  )}

                  {firstLyricLines && (
                    <p className="mt-2.5 line-clamp-2 rounded-lg border border-dashed border-[#E5D3B5] bg-[#FAF5EA] px-2.5 py-2 text-xs italic text-[#6B5542]">
                      {firstLyricLines}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-dashed border-[#E5D3B5] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setReaderMode("todo");
                      setReadingSongId(song.id);
                    }}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-3.5 py-2 text-xs font-semibold text-[#FFFDF8] shadow-xs transition hover:bg-[#8E3C20]"
                  >
                    <BookOpen className="h-4 w-4" />
                    {t("Tocar / Leer", "Play / Read")}
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSong(song)}
                    aria-label={`Editar canción ${song.title}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DFCCA8] bg-[#FAF4E8] text-[#5B4430] transition hover:border-[#A64B2A] hover:text-[#A64B2A]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSong(song.id)}
                    aria-label={`Eliminar canción ${song.title}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7C7BE] bg-[#FDF3F0] text-[#9A3A28] transition hover:border-[#9A3A28] hover:bg-[#F9E3DD]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modo lectura guitarra (pantalla completa cómoda offline) */}
      {activeReadingSong && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="song-reader-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#23150B]/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
        >
          <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#D4BC96] bg-[#FFFDF8] shadow-2xl sm:rounded-2xl">
            {/* Cabecera fija del lector */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E7D7BC] bg-[#FAF2E2] px-5 py-4">
              <div className="min-w-0">
                <p className="font-stamp text-[10px] font-bold tracking-[0.16em] text-[#8E3C20] uppercase">
                  {t("Modo guitarra · Canción", "Guitar mode · Song")}{" "}
                  {readingIndex + 1} {t("de", "of")} {filteredSongs.length}
                </p>
                <h3
                  id="song-reader-title"
                  className="mt-0.5 truncate font-serif text-xl font-bold text-[#3D2719] sm:text-2xl"
                >
                  {activeReadingSong.title}
                </h3>
                {activeReadingSong.artist && (
                  <p className="text-xs font-medium text-[#755C45]">
                    {activeReadingSong.artist}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <div
                  className="inline-flex items-center rounded-xl border border-[#D4BC96] bg-[#FFFDF8] p-0.5"
                  aria-label="Tamaño de letra"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setReaderFontLevel((prev) =>
                        prev > 0 ? ((prev - 1) as 0 | 1 | 2) : 0,
                      )
                    }
                    disabled={readerFontLevel === 0}
                    aria-label="Reducir tamaño de texto"
                    className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-xs font-bold text-[#5B4430] hover:bg-[#FAF2E2] disabled:opacity-35"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReaderFontLevel((prev) =>
                        prev < 2 ? ((prev + 1) as 0 | 1 | 2) : 2,
                      )
                    }
                    disabled={readerFontLevel === 2}
                    aria-label="Aumentar tamaño de texto"
                    className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-sm font-bold text-[#5B4430] hover:bg-[#FAF2E2] disabled:opacity-35"
                  >
                    A+
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setReadingSongId(null)}
                  aria-label="Cerrar lector de canción"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8C29F] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Contenido desplazable */}
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-5">
              {/* Banda de tono, cejilla y ritmo */}
              {(activeReadingSong.keyOrCapo ||
                activeReadingSong.rhythmNote) && (
                <div className="flex flex-wrap gap-2 rounded-xl border border-[#DFC49C] bg-[#FAF4E8] p-3.5 text-xs text-[#4B3524]">
                  {activeReadingSong.keyOrCapo && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9A789] bg-[#FBEAE0] px-2.5 py-1 font-bold text-[#8E3C20]">
                      <Guitar className="h-3.5 w-3.5" />
                      {activeReadingSong.keyOrCapo}
                    </span>
                  )}
                  {activeReadingSong.rhythmNote && (
                    <span className="inline-flex items-center rounded-lg border border-[#DFCCA8] bg-[#FFFDF8] px-2.5 py-1 font-medium text-[#5B4430]">
                      {activeReadingSong.rhythmNote}
                    </span>
                  )}
                </div>
              )}

              {/* Selector rápido de vista si hay tablatura */}
              {activeReadingSong.chordsOrTab?.trim() && (
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "todo", label: t("Acordes + letra", "Chords + lyrics") },
                      {
                        id: "tab",
                        label: t("Solo tablatura / acordes", "Tabs / chords only"),
                      },
                      { id: "letra", label: t("Solo letra", "Lyrics only") },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setReaderMode(mode.id)}
                      className={`min-h-[38px] rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                        readerMode === mode.id
                          ? "border-[#8E3C20] bg-[#A64B2A] text-[#FFFDF8]"
                          : "border-[#DCC6A4] bg-[#FAF4E8] text-[#5B4430]"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Bloque de acordes y tablatura monoespaciada */}
              {activeReadingSong.chordsOrTab?.trim() &&
                readerMode !== "letra" && (
                  <div className="rounded-2xl border border-[#D8C19C] bg-[#FAF2E1] p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-stamp text-[10px] font-bold tracking-[0.15em] text-[#7D4F24] uppercase">
                        Acordes y tablatura (desliza lateralmente si hace falta)
                      </span>
                    </div>
                    <pre
                      className={`overflow-x-auto font-mono leading-relaxed text-[#352214] ${tabFontClass}`}
                    >
                      {activeReadingSong.chordsOrTab}
                    </pre>
                  </div>
                )}

              {/* Letra */}
              {readerMode !== "tab" && (
                <div
                  className={`rounded-2xl border border-[#E5D3B5] bg-[#FFFDF8] p-4.5 text-[#352214] sm:p-5 ${lyricsFontClass}`}
                >
                  {renderLyricsWithChords(activeReadingSong.lyrics)}
                </div>
              )}
            </div>

            {/* Barra inferior fija de navegación entre canciones */}
            <div className="safe-bottom flex items-center justify-between gap-2 border-t border-[#E7D7BC] bg-[#FAF2E2] px-4 py-3">
              <button
                type="button"
                disabled={readingIndex <= 0}
                onClick={() => {
                  if (readingIndex > 0) {
                    setReadingSongId(filteredSongs[readingIndex - 1].id);
                  }
                }}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-xs font-semibold text-[#4B3524] hover:bg-[#F3E6CE] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                {t("Anterior", "Previous")}
              </button>

              <button
                type="button"
                onClick={() => {
                  const toEdit = activeReadingSong;
                  setReadingSongId(null);
                  onEditSong(toEdit);
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2 text-xs font-semibold text-[#5B4430] hover:border-[#A64B2A] hover:text-[#A64B2A]"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t("Editar", "Edit")}
              </button>

              <button
                type="button"
                disabled={readingIndex >= filteredSongs.length - 1}
                onClick={() => {
                  if (readingIndex < filteredSongs.length - 1) {
                    setReadingSongId(filteredSongs[readingIndex + 1].id);
                  }
                }}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-3.5 py-2 text-xs font-semibold text-[#FFFDF8] hover:bg-[#8E3C20] disabled:opacity-40"
              >
                {t("Siguiente", "Next")}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface AddSongModalProps {
  isOpen: boolean;
  editingSong: GuitarSong | null;
  prefillDraft?: Partial<NewGuitarSongInput> | null;
  onOpenTranscribe?: () => void;
  onClose: () => void;
  onSubmit: (input: NewGuitarSongInput, editingId?: string) => void;
}

export function AddSongModal({
  isOpen,
  editingSong,
  prefillDraft = null,
  onOpenTranscribe,
  onClose,
  onSubmit,
}: AddSongModalProps) {
  const { t } = useLocale();
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [keyOrCapo, setKeyOrCapo] = useState("");
  const [rhythmNote, setRhythmNote] = useState("");
  const [chordsOrTab, setChordsOrTab] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingSong) {
      setTitle(editingSong.title);
      setArtist(editingSong.artist ?? "");
      setKeyOrCapo(editingSong.keyOrCapo ?? "");
      setRhythmNote(editingSong.rhythmNote ?? "");
      setChordsOrTab(editingSong.chordsOrTab ?? "");
      setLyrics(editingSong.lyrics);
    } else if (prefillDraft) {
      setTitle(prefillDraft.title ?? "");
      setArtist(prefillDraft.artist ?? "");
      setKeyOrCapo(prefillDraft.keyOrCapo ?? "");
      setRhythmNote(prefillDraft.rhythmNote ?? "");
      setChordsOrTab(prefillDraft.chordsOrTab ?? "");
      setLyrics(prefillDraft.lyrics ?? "");
    } else {
      setTitle("");
      setArtist("");
      setKeyOrCapo("");
      setRhythmNote("");
      setChordsOrTab("");
      setLyrics("");
    }
    setError(null);
  }, [isOpen, editingSong, prefillDraft]);

  if (!isOpen) return null;

  const handleInsertTabTemplate = () => {
    setChordsOrTab((prev) =>
      prev.trim() ? `${prev.trimEnd()}\n\n${EMPTY_TAB_TEMPLATE}` : EMPTY_TAB_TEMPLATE,
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanedTitle = title.trim();
    const cleanedLyrics = lyrics.trim();
    if (!cleanedTitle) {
      setError("Escribe el título de la canción.");
      return;
    }
    if (!cleanedLyrics && !chordsOrTab.trim()) {
      setError("Añade al menos la letra o los acordes/tablatura.");
      return;
    }

    onSubmit(
      {
        title: cleanedTitle,
        artist: artist.trim() || undefined,
        keyOrCapo: keyOrCapo.trim() || undefined,
        rhythmNote: rhythmNote.trim() || undefined,
        chordsOrTab: chordsOrTab.trim() || undefined,
        lyrics: cleanedLyrics || "(Instrumental / solo tablatura)",
      },
      editingSong?.id,
    );
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-song-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#2A1B10]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="safe-bottom max-h-[92vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-3xl border border-[#D4BC96] bg-[#FFFDF8] shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E7D7BC] bg-[#FAF2E2] px-5 py-4">
          <div>
            <p className="font-stamp text-[10px] font-bold tracking-[0.16em] text-[#8E3C20] uppercase">
              {t("Cancionero para guitarra", "Guitar songbook")}
            </p>
            <h2
              id="add-song-modal-title"
              className="font-serif text-xl font-bold text-[#3D2719]"
            >
              {editingSong
                ? t("Editar canción", "Edit song")
                : t("Añadir canción al cancionero", "Add song to songbook")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#D8C29F] bg-[#FFFDF8] text-[#5B4430] hover:bg-[#F3E6CE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {!editingSong && onOpenTranscribe && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#D9A789] bg-[#FDF4EC] px-3.5 py-2.5 text-xs text-[#6B4315]">
              <span>
                ¿Tienes la letra o tablatura en una captura o PDF?
              </span>
              <button
                type="button"
                onClick={onOpenTranscribe}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C98A68] bg-[#FFFDF8] px-3 font-semibold text-[#8E3C20] hover:bg-[#FBEAE0]"
              >
                <ScanText className="h-3.5 w-3.5" />
                <span>Transcribir imagen / PDF</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="song-title"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Título de la canción *
              </label>
              <input
                id="song-title"
                type="text"
                required
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ej. Cielito lindo o acústica del grupo"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="song-artist"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Artista o estilo (opcional)
              </label>
              <input
                id="song-artist"
                type="text"
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                placeholder="Ej. Popular · Rumba / Folk acústico"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="song-key"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Tono / cejilla (opcional)
              </label>
              <input
                id="song-key"
                type="text"
                value={keyOrCapo}
                onChange={(event) => setKeyOrCapo(event.target.value)}
                placeholder="Ej. Sol M · Cejilla traste 2"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="song-rhythm"
                className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Rasgueo o nota de ritmo (opcional)
              </label>
              <input
                id="song-rhythm"
                type="text"
                value={rhythmNote}
                onChange={(event) => setRhythmNote(event.target.value)}
                placeholder="Ej. ↓ ↓ ↑ ↑ ↓ ↑ · Tempo tranquilo"
                className="min-h-[44px] w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="song-tab"
                className="text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
              >
                Acordes o tablatura (monoespaciado)
              </label>
              <button
                type="button"
                onClick={handleInsertTabTemplate}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4BC96] bg-[#FAF2E2] px-2.5 py-1 text-[11px] font-semibold text-[#6E3F10] hover:bg-[#F2E2C5]"
              >
                <Guitar className="h-3.5 w-3.5" />
                Insertar plantilla tab 6 cuerdas
              </button>
            </div>
            <textarea
              id="song-tab"
              rows={7}
              value={chordsOrTab}
              onChange={(event) => setChordsOrTab(event.target.value)}
              placeholder={"Acordes: G · D · Em · C\n\ne|---3---2---0---|\nB|---0---3---0---|"}
              spellCheck={false}
              className="w-full rounded-xl border border-[#D4BC96] bg-[#FAF6EC] px-3.5 py-2.5 font-mono text-base text-[#352214] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:bg-[#FFFDF8] focus:outline-none sm:text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="song-lyrics"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#5B4430] uppercase"
            >
              Letra (usa [Am], [G], [D7] para resaltar acordes) *
            </label>
            <textarea
              id="song-lyrics"
              rows={7}
              value={lyrics}
              onChange={(event) => {
                setLyrics(event.target.value);
                if (error) setError(null);
              }}
              placeholder={"[G]Escribe aquí la letra con los [D7]acordes\npara leerla cómodamente mientras [G]tocas..."}
              className="w-full rounded-xl border border-[#D4BC96] bg-[#FFFDF8] px-3.5 py-2.5 text-base text-[#3D2719] placeholder:text-[#9A846D] focus:border-[#A64B2A] focus:outline-none sm:text-sm"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-[#E0A79A] bg-[#FBEAE5] px-3 py-2 text-xs font-semibold text-[#91301F]">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#D4BC96] bg-[#FAF4E8] px-4 py-2 text-sm font-semibold text-[#5B4430] hover:bg-[#F2E6D0]"
            >
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl border border-[#8E3C20] bg-[#A64B2A] px-5 py-2 text-sm font-semibold text-[#FFFDF8] shadow-xs hover:bg-[#8E3C20]"
            >
              {editingSong
                ? t("Guardar canción", "Save song")
                : t("Guardar en cancionero", "Save to songbook")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
