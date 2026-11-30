import type { NewEntryInput, NewGuitarSongInput } from "@/types/travel";

export type TranscriptionSourceKind = "pdf" | "image" | "text";

export interface LocalTranscriptionResult {
  ok: boolean;
  sourceKind: TranscriptionSourceKind;
  text: string;
  methodLabel: string;
  notice?: string;
  error?: string;
}

const MAX_LOCAL_FILE_BYTES = 12 * 1024 * 1024; // 12 MB de límite seguro en memoria móvil

/**
 * Convierte un Uint8Array en cadena Latin-1 (1 byte = 1 char) sin desbordar la pila.
 */
function bytesToLatin1(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let out = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    out += String.fromCharCode(...slice);
  }
  return out;
}

/**
 * Descomprime un stream PDF FlateDecode usando la API nativa del navegador (100 % local).
 */
async function inflatePdfStream(
  rawBytes: Uint8Array,
): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === "undefined") {
    return null;
  }

  const formats: ("deflate" | "deflate-raw")[] = ["deflate", "deflate-raw"];
  for (const format of formats) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      const copy = new Uint8Array(rawBytes.byteLength);
      copy.set(rawBytes);
      writer.write(copy).catch(() => {
        // Ignorado: el lector capturará el error si el formato no coincide
      });
      writer.close().catch(() => {
        // Ignorado
      });

      const reader = ds.readable.getReader();
      const chunks: Uint8Array[] = [];
      let totalLength = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          totalLength += value.byteLength;
          if (totalLength > 16 * 1024 * 1024) {
            await reader.cancel();
            return null;
          }
        }
      }
      const result = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        result.set(chunk, offset);
        offset += chunk.byteLength;
      }
      return result;
    } catch {
      // Probamos el siguiente formato
    }
  }
  return null;
}

function decodeHexToUnicodeString(hexStr: string): string {
  const clean = hexStr.replace(/\s+/g, "");
  if (!clean) return "";
  const padded = clean.length % 2 === 1 ? `${clean}0` : clean;

  // UTF-16BE con BOM FEFF o pares de 2 bytes cuando procede de CMap
  if (padded.toUpperCase().startsWith("FEFF") && padded.length >= 8) {
    let text = "";
    for (let i = 4; i + 3 < padded.length; i += 4) {
      const code = parseInt(padded.slice(i, i + 4), 16);
      if (!Number.isNaN(code)) {
        text += String.fromCharCode(code);
      }
    }
    return text;
  }

  let text = "";
  for (let i = 0; i + 1 < padded.length; i += 2) {
    const byte = parseInt(padded.slice(i, i + 2), 16);
    if (!Number.isNaN(byte)) {
      text += String.fromCharCode(byte);
    }
  }
  return text;
}

function decodeUtf16BeHex(hex: string): string {
  const clean = hex.replace(/\s+/g, "");
  if (clean.length === 2) {
    const code = parseInt(clean, 16);
    return Number.isNaN(code) ? "" : String.fromCharCode(code);
  }
  let out = "";
  for (let i = 0; i + 3 < clean.length; i += 4) {
    const code = parseInt(clean.slice(i, i + 4), 16);
    if (!Number.isNaN(code) && code !== 0) {
      out += String.fromCharCode(code);
    }
  }
  return out;
}

/**
 * Extrae mapas ToUnicode (bfchar / bfrange) si el PDF los incluye en sus streams.
 */
function parseToUnicodeCMap(
  streamText: string,
  targetMap: Map<string, string>,
): void {
  if (
    !streamText.includes("beginbfchar") &&
    !streamText.includes("beginbfrange")
  ) {
    return;
  }

  const bfCharBlocks = streamText.match(/beginbfchar[\s\S]*?endbfchar/g) ?? [];
  for (const block of bfCharBlocks) {
    const pairRegex = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
    let match: RegExpExecArray | null;
    while ((match = pairRegex.exec(block)) !== null) {
      const src = match[1].toUpperCase();
      const dst = decodeUtf16BeHex(match[2]);
      if (dst) {
        targetMap.set(src, dst);
      }
    }
  }

  const bfRangeBlocks =
    streamText.match(/beginbfrange[\s\S]*?endbfrange/g) ?? [];
  for (const block of bfRangeBlocks) {
    const rangeRegex =
      /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g;
    let match: RegExpExecArray | null;
    while ((match = rangeRegex.exec(block)) !== null) {
      const start = parseInt(match[1], 16);
      const end = parseInt(match[2], 16);
      const dstStart = parseInt(match[3], 16);
      const keyLen = match[1].length;
      if (
        Number.isNaN(start) ||
        Number.isNaN(end) ||
        Number.isNaN(dstStart) ||
        end - start > 512
      ) {
        continue;
      }
      for (let code = start; code <= end; code += 1) {
        const key = code.toString(16).toUpperCase().padStart(keyLen, "0");
        const mappedCode = dstStart + (code - start);
        targetMap.set(key, String.fromCharCode(mappedCode));
      }
    }
  }
}

function decodePdfLiteralString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = raw[i + 1];
    if (next === undefined) break;
    if (next === "n") {
      out += "\n";
      i += 1;
    } else if (next === "r") {
      out += "\r";
      i += 1;
    } else if (next === "t") {
      out += "\t";
      i += 1;
    } else if (next === "b") {
      out += "\b";
      i += 1;
    } else if (next === "f") {
      out += "\f";
      i += 1;
    } else if (next === "(" || next === ")" || next === "\\") {
      out += next;
      i += 1;
    } else if (next === "\r" || next === "\n") {
      // Continuación de línea escapada
      if (next === "\r" && raw[i + 2] === "\n") {
        i += 2;
      } else {
        i += 1;
      }
    } else if (next >= "0" && next <= "7") {
      let octal = next;
      if (raw[i + 2] >= "0" && raw[i + 2] <= "7") {
        octal += raw[i + 2];
        if (raw[i + 3] >= "0" && raw[i + 3] <= "7") {
          octal += raw[i + 3];
        }
      }
      const code = parseInt(octal, 8);
      if (!Number.isNaN(code)) {
        out += String.fromCharCode(code);
      }
      i += octal.length;
    } else {
      out += next;
      i += 1;
    }
  }
  return out;
}

function decodePdfHexWithCMap(
  hex: string,
  cmap: Map<string, string>,
): string {
  const clean = hex.replace(/\s+/g, "").toUpperCase();
  if (!clean) return "";

  if (cmap.size > 0) {
    // Probar coincidencia de 4 dígitos hex (CID 2 bytes) y luego 2 dígitos hex
    if (clean.length % 4 === 0) {
      let matched = 0;
      let built = "";
      for (let i = 0; i < clean.length; i += 4) {
        const chunk = clean.slice(i, i + 4);
        const mapped = cmap.get(chunk);
        if (mapped !== undefined) {
          built += mapped;
          matched += 1;
        } else {
          const code = parseInt(chunk, 16);
          if (code >= 32 && code < 0xd800) {
            built += String.fromCharCode(code);
          }
        }
      }
      if (matched > 0) return built;
    }

    if (clean.length % 2 === 0) {
      let matched = 0;
      let built = "";
      for (let i = 0; i < clean.length; i += 2) {
        const chunk = clean.slice(i, i + 2);
        const mapped = cmap.get(chunk);
        if (mapped !== undefined) {
          built += mapped;
          matched += 1;
        } else {
          const code = parseInt(chunk, 16);
          if (code >= 32 && code <= 255) {
            built += String.fromCharCode(code);
          }
        }
      }
      if (matched > 0) return built;
    }
  }

  return decodeHexToUnicodeString(clean);
}

/**
 * Extrae operadores de texto dentro de bloques BT ... ET de un stream PDF descomprimido.
 */
function extractTextFromPdfContentStream(
  content: string,
  cmap: Map<string, string>,
): string {
  if (!content.includes("BT") || !content.includes("ET")) {
    return "";
  }

  const blocks = content.match(/BT[\s\S]*?ET/g) ?? [];
  const extractedLines: string[] = [];

  for (const block of blocks) {
    let currentLine = "";
    let i = 0;

    const flushLine = () => {
      if (currentLine.trim().length > 0) {
        extractedLines.push(currentLine.replace(/[ \t]+$/g, ""));
      }
      currentLine = "";
    };

    const readLiteral = (): string => {
      let depth = 1;
      let raw = "";
      i += 1; // salta '('
      while (i < block.length && depth > 0) {
        const c = block[i];
        if (c === "\\") {
          raw += c;
          if (i + 1 < block.length) {
            raw += block[i + 1];
            i += 2;
            continue;
          }
        } else if (c === "(") {
          depth += 1;
          raw += c;
        } else if (c === ")") {
          depth -= 1;
          if (depth > 0) raw += c;
        } else {
          raw += c;
        }
        i += 1;
      }
      return decodePdfLiteralString(raw);
    };

    const readHex = (): string => {
      i += 1; // salta '<'
      let raw = "";
      while (i < block.length && block[i] !== ">") {
        raw += block[i];
        i += 1;
      }
      if (block[i] === ">") i += 1;
      return decodePdfHexWithCMap(raw, cmap);
    };

    const recentTokens: string[] = [];

    while (i < block.length) {
      const ch = block[i];

      if (ch === "(") {
        const str = readLiteral();
        recentTokens.push(`S:${str}`);
        continue;
      }

      if (ch === "<" && block[i + 1] !== "<") {
        const str = readHex();
        recentTokens.push(`S:${str}`);
        continue;
      }

      if (ch === "[") {
        // Array TJ: combina literales, hex y ajustes de kerning numéricos
        i += 1;
        let combined = "";
        while (i < block.length && block[i] !== "]") {
          if (block[i] === "(") {
            combined += readLiteral();
          } else if (block[i] === "<" && block[i + 1] !== "<") {
            combined += readHex();
          } else if (
            block[i] === "-" ||
            (block[i] >= "0" && block[i] <= "9") ||
            block[i] === "."
          ) {
            let numStr = "";
            while (
              i < block.length &&
              (block[i] === "-" ||
                block[i] === "." ||
                (block[i] >= "0" && block[i] <= "9"))
            ) {
              numStr += block[i];
              i += 1;
            }
            const kerning = Number(numStr);
            if (!Number.isNaN(kerning) && kerning < -140) {
              combined += " ";
            }
          } else {
            i += 1;
          }
        }
        if (block[i] === "]") i += 1;
        recentTokens.push(`A:${combined}`);
        continue;
      }

      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }

      // Leer operador o token simple
      let token = "";
      while (
        i < block.length &&
        !/[\s()[\]<>]/.test(block[i])
      ) {
        token += block[i];
        i += 1;
      }

      if (!token) {
        i += 1;
        continue;
      }

      if (token === "Tj" || token === "TJ" || token === "'" || token === '"') {
        if (token === "'" || token === '"') {
          flushLine();
        }
        const last = recentTokens.pop();
        if (last && (last.startsWith("S:") || last.startsWith("A:"))) {
          currentLine += last.slice(2);
        }
        recentTokens.length = 0;
      } else if (token === "T*" || token === "Td" || token === "TD") {
        // Si hay desplazamiento vertical significativo en Td/TD o salto T*, nueva línea
        if (token === "T*") {
          flushLine();
        } else {
          const ty = Number(recentTokens[recentTokens.length - 1]);
          if (!Number.isNaN(ty) && Math.abs(ty) > 2) {
            flushLine();
          } else if (currentLine && !currentLine.endsWith(" ")) {
            currentLine += " ";
          }
        }
        recentTokens.length = 0;
      } else if (token === "Tm") {
        flushLine();
        recentTokens.length = 0;
      } else {
        recentTokens.push(token);
        if (recentTokens.length > 8) {
          recentTokens.shift();
        }
      }
    }

    flushLine();
  }

  return extractedLines.join("\n");
}

function stripControlCharacters(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || code >= 32) {
      out += input[i];
    }
  }
  return out;
}

function cleanExtractedText(raw: string): string {
  return stripControlCharacters(raw)
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Extrae texto de un PDF 100 % en local en el navegador (0 llamadas externas, 0 €).
 * Si el PDF es escaneado (solo imágenes) o está cifrado, informa con claridad.
 */
export async function extractTextFromPdfFile(
  file: File,
): Promise<LocalTranscriptionResult> {
  if (file.size > MAX_LOCAL_FILE_BYTES) {
    return {
      ok: false,
      sourceKind: "pdf",
      text: "",
      methodLabel: "Extracción PDF local",
      error:
        "El archivo PDF supera el límite recomendado de 12 MB para procesarlo en local sin ralentizar el dispositivo.",
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const latin1 = bytesToLatin1(bytes);

    if (!latin1.startsWith("%PDF-")) {
      return {
        ok: false,
        sourceKind: "pdf",
        text: "",
        methodLabel: "Extracción PDF local",
        error: "El archivo seleccionado no tiene una cabecera PDF válida.",
      };
    }

    if (latin1.includes("/Encrypt")) {
      return {
        ok: false,
        sourceKind: "pdf",
        text: "",
        methodLabel: "Extracción PDF local",
        notice:
          "Este PDF está protegido o cifrado y no se puede extraer su texto automáticamente en local. Puedes abrirlo arriba y copiar o escribir el texto aquí abajo.",
      };
    }

    const decompressedStreams: string[] = [];
    const cmap = new Map<string, string>();

    const streamRegex = /stream\r?\n/g;
    let match: RegExpExecArray | null;
    while ((match = streamRegex.exec(latin1)) !== null) {
      const streamStart = match.index + match[0].length;
      const streamEnd = latin1.indexOf("endstream", streamStart);
      if (streamEnd === -1) break;

      // Recortar salto de línea final antes de endstream
      let actualEnd = streamEnd;
      if (actualEnd > streamStart && bytes[actualEnd - 1] === 0x0a) {
        actualEnd -= 1;
        if (actualEnd > streamStart && bytes[actualEnd - 1] === 0x0d) {
          actualEnd -= 1;
        }
      }

      const headerStart = Math.max(0, match.index - 450);
      const dictSnippet = latin1.slice(headerStart, match.index);
      const isImageStream = /\/Subtype\s*\/Image\b/.test(dictSnippet);
      if (isImageStream) {
        streamRegex.lastIndex = streamEnd + 9;
        continue;
      }

      const isFlate = /\/FlateDecode\b/.test(dictSnippet);
      const rawSlice = bytes.subarray(streamStart, actualEnd);

      let decodedText = "";
      if (isFlate) {
        const inflated = await inflatePdfStream(rawSlice);
        if (inflated) {
          decodedText = bytesToLatin1(inflated);
        }
      } else {
        decodedText = latin1.slice(streamStart, actualEnd);
      }

      if (decodedText) {
        parseToUnicodeCMap(decodedText, cmap);
        decompressedStreams.push(decodedText);
      }

      streamRegex.lastIndex = streamEnd + 9;
    }

    const parts: string[] = [];
    for (const streamText of decompressedStreams) {
      const piece = extractTextFromPdfContentStream(streamText, cmap);
      if (piece.trim()) {
        parts.push(piece);
      }
    }

    const cleaned = cleanExtractedText(parts.join("\n\n"));

    if (!cleaned || cleaned.length < 3) {
      return {
        ok: true,
        sourceKind: "pdf",
        text: "",
        methodLabel: "PDF local (sin capa de texto detectable)",
        notice:
          "Este PDF parece contener páginas escaneadas (solo imagen) o fuentes embebidas sin mapa de texto. Puedes consultarlo en la vista previa superior, pegar texto copiado o transcribirlo aquí abajo.",
      };
    }

    return {
      ok: true,
      sourceKind: "pdf",
      text: cleaned,
      methodLabel: "Extracción local de texto PDF (0 € · sin conexión)",
    };
  } catch {
    return {
      ok: false,
      sourceKind: "pdf",
      text: "",
      methodLabel: "Extracción PDF local",
      error:
        "No se pudo leer este PDF automáticamente en local. Puedes abrirlo para verlo y pegar o escribir el texto en el cuadro editable.",
    };
  }
}

interface NativeTextDetectorInstance {
  detect: (
    image: ImageBitmap | HTMLImageElement,
  ) => Promise<Array<{ rawValue?: string }>>;
}

interface WindowWithTextDetector extends Window {
  TextDetector?: new () => NativeTextDetectorInstance;
}

/**
 * Intenta extraer texto de una imagen 100 % en local mediante el detector nativo
 * del navegador/dispositivo cuando existe; si no está disponible, habilita el modo
 * asistido visual + portapapeles / dictado sin enviar nada a servicios externos.
 */
export async function extractTextFromImageFile(
  file: File,
): Promise<LocalTranscriptionResult> {
  if (file.size > MAX_LOCAL_FILE_BYTES) {
    return {
      ok: false,
      sourceKind: "image",
      text: "",
      methodLabel: "Transcripción desde imagen",
      error:
        "La imagen supera los 12 MB recomendados. Prueba con una captura o foto más ligera.",
    };
  }

  const win =
    typeof window !== "undefined" ? (window as WindowWithTextDetector) : null;

  if (win && typeof win.TextDetector === "function") {
    try {
      const detector = new win.TextDetector();
      const bitmap = await createImageBitmap(file);
      const detected = await detector.detect(bitmap);
      bitmap.close?.();
      const text = cleanExtractedText(
        detected
          .map((item) => item.rawValue?.trim() ?? "")
          .filter(Boolean)
          .join("\n"),
      );
      if (text) {
        return {
          ok: true,
          sourceKind: "image",
          text,
          methodLabel: "OCR nativo del dispositivo (100 % local · 0 €)",
        };
      }
      return {
        ok: true,
        sourceKind: "image",
        text: "",
        methodLabel: "OCR nativo del dispositivo",
        notice:
          "No se detectó texto legible automáticamente en la imagen. Puedes ampliarla arriba, pegar texto copiado (Live Text / Google Lens) o editarlo manualmente abajo.",
      };
    } catch {
      // Continuamos al modo asistido local
    }
  }

  return {
    ok: true,
    sourceKind: "image",
    text: "",
    methodLabel: "Modo asistido local (0 € · sin envíos a la nube)",
    notice:
      "Tu navegador no expone un motor OCR automático sin conexión (y esta app no envía tus fotos a APIs externas de pago). Consulta la imagen ampliada arriba, pega texto copiado con Live Text / Google Lens o usa el dictado por voz para revisarlo y guardarlo.",
  };
}

export async function extractTextFromPlainFile(
  file: File,
): Promise<LocalTranscriptionResult> {
  try {
    const raw = await file.text();
    const cleaned = cleanExtractedText(raw);
    return {
      ok: true,
      sourceKind: "text",
      text: cleaned,
      methodLabel: "Lectura local de archivo de texto / ChordPro (0 €)",
    };
  } catch {
    return {
      ok: false,
      sourceKind: "text",
      text: "",
      methodLabel: "Lectura local",
      error: "No se pudo leer el archivo de texto seleccionado.",
    };
  }
}

export async function transcribeLocalFile(
  file: File,
): Promise<LocalTranscriptionResult> {
  const lowerName = file.name.toLowerCase();
  if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
    return extractTextFromPdfFile(file);
  }
  if (file.type.startsWith("image/")) {
    return extractTextFromImageFile(file);
  }
  if (
    file.type.startsWith("text/") ||
    lowerName.endsWith(".txt") ||
    lowerName.endsWith(".md") ||
    lowerName.endsWith(".cho") ||
    lowerName.endsWith(".chordpro") ||
    lowerName.endsWith(".crd")
  ) {
    return extractTextFromPlainFile(file);
  }
  return {
    ok: false,
    sourceKind: "image",
    text: "",
    methodLabel: "Transcripción local",
    error:
      "Formato no compatible. Selecciona una imagen/captura (PNG, JPG, WebP), un PDF o un archivo de texto/ChordPro.",
  };
}

const GUITAR_TAB_LINE_REGEX = /^[eBGDAEebgdae]\|[-0-9hHpPbBrRsS/\\~xX|()\s]+$/;
const CHORD_TOKEN_REGEX =
  /^(?:[A-G]|Do|Re|Mi|Fa|Sol|La|Si)(?:#|b)?(?:m|maj|min|dim|aug|sus|add)?[0-9]?(?:\/(?:[A-G]|Do|Re|Mi|Fa|Sol|La|Si)(?:#|b)?)?$/;

function looksLikeChordLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (GUITAR_TAB_LINE_REGEX.test(trimmed)) return true;
  if (/^(?:acordes|intro|punteo|progresi[oó]n|rueda|tab)\s*:/i.test(trimmed)) {
    return true;
  }
  const tokens = trimmed
    .replace(/[·•,|/()[\]-]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0 || tokens.length > 10) return false;
  const chordMatches = tokens.filter((token) =>
    CHORD_TOKEN_REGEX.test(token),
  ).length;
  return chordMatches >= 2 && chordMatches / tokens.length >= 0.75;
}

/**
 * Analiza texto transcrito (incluyendo formato ChordPro o tablaturas ASCII)
 * y lo reparte en campos listos para el Cancionero de guitarra.
 */
export function parseTranscribedTextForSong(
  rawText: string,
  fallbackTitle = "Canción transcrita",
): NewGuitarSongInput {
  const normalized = cleanExtractedText(rawText);
  if (!normalized) {
    return {
      title: fallbackTitle,
      lyrics: "",
    };
  }

  const lines = normalized.split("\n");
  let title = "";
  let artist = "";
  let keyOrCapo = "";
  let rhythmNote = "";
  const tabAndChordLines: string[] = [];
  const lyricLines: string[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // Directivas ChordPro opcionales: {title: ...}, {artist: ...}, {capo: ...}, {key: ...}
    const chordProMatch = line.match(
      /^\{(title|t|artist|subtitle|st|capo|key)\s*:\s*(.+?)\}$/i,
    );
    if (chordProMatch) {
      const directive = chordProMatch[1].toLowerCase();
      const value = chordProMatch[2].trim();
      if ((directive === "title" || directive === "t") && !title) {
        title = value;
      } else if (
        (directive === "artist" ||
          directive === "subtitle" ||
          directive === "st") &&
        !artist
      ) {
        artist = value;
      } else if (directive === "capo" || directive === "key") {
        keyOrCapo = keyOrCapo
          ? `${keyOrCapo} · ${directive === "capo" ? `Cejilla ${value}` : value}`
          : directive === "capo"
            ? `Cejilla ${value}`
            : value;
      }
      continue;
    }

    const titleMatch = line.match(/^(?:t[ií]tulo|canci[oó]n)\s*:\s*(.+)$/i);
    if (titleMatch && !title) {
      title = titleMatch[1].trim();
      continue;
    }

    const artistMatch = line.match(/^(?:artista|autor|grupo|int[eé]rprete)\s*:\s*(.+)$/i);
    if (artistMatch && !artist) {
      artist = artistMatch[1].trim();
      continue;
    }

    const keyMatch = line.match(
      /^(?:tono|tonalidad|cejilla|capo|afinaci[oó]n)\s*:\s*(.+)$/i,
    );
    if (keyMatch) {
      const value = keyMatch[1].trim();
      keyOrCapo = keyOrCapo ? `${keyOrCapo} · ${value}` : value;
      continue;
    }

    const rhythmMatch = line.match(/^(?:ritmo|rasgueo|tempo|comp[aá]s)\s*:\s*(.+)$/i);
    if (rhythmMatch && !rhythmNote) {
      rhythmNote = rhythmMatch[1].trim();
      continue;
    }

    if (GUITAR_TAB_LINE_REGEX.test(line) || looksLikeChordLine(line)) {
      tabAndChordLines.push(rawLine.trimEnd());
      continue;
    }

    // Primera línea corta no vacía sin acordes -> título sugerido
    if (
      !title &&
      line.length > 0 &&
      line.length <= 72 &&
      !line.includes("[") &&
      lyricLines.length === 0
    ) {
      const dashSplit = line.split(/\s+[—–-]\s+/);
      if (dashSplit.length === 2 && dashSplit[0].length <= 45 && dashSplit[1].length <= 40) {
        title = dashSplit[0].trim();
        if (!artist) artist = dashSplit[1].trim();
      } else {
        title = line;
      }
      continue;
    }

    lyricLines.push(rawLine.trimEnd());
  }

  const finalLyrics = lyricLines.join("\n").trim();
  const finalTabs = tabAndChordLines.join("\n").trim();

  return {
    title: title || fallbackTitle,
    artist: artist || undefined,
    keyOrCapo: keyOrCapo || undefined,
    rhythmNote: rhythmNote || undefined,
    chordsOrTab: finalTabs || undefined,
    lyrics: finalLyrics || (finalTabs ? "(Instrumental / solo tablatura)" : normalized),
  };
}

function detectDateInText(text: string): string | undefined {
  const isoMatch = text.match(/\b(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/);
  if (isoMatch) return isoMatch[0];

  const esMatch = text.match(/\b(0?[1-9]|[12]\d|3[01])[/-](0?[1-9]|1[0-2])[/-](20\d{2})\b/);
  if (esMatch) {
    const day = esMatch[1].padStart(2, "0");
    const month = esMatch[2].padStart(2, "0");
    return `${esMatch[3]}-${month}-${day}`;
  }
  return undefined;
}

/**
 * Analiza texto transcrito para pre-rellenar un recuerdo en el cuaderno y día deseado.
 */
export function parseTranscribedTextForEntry(
  rawText: string,
  defaultDate: string,
  attachedPhotoUrl?: string,
): Partial<NewEntryInput> {
  const normalized = cleanExtractedText(rawText);
  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const detectedDate = detectDateInText(normalized) ?? defaultDate;
  const timeMatch = normalized.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  const detectedTime = timeMatch
    ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`
    : undefined;

  let detectedLocation: string | undefined;
  let detectedCode: string | undefined;

  for (const line of lines) {
    if (!detectedLocation) {
      const locMatch = line.match(/^(?:lugar|direcci[oó]n|ubicaci[oó]n|sitio)\s*:\s*(.+)$/i);
      if (locMatch) {
        detectedLocation = locMatch[1].trim();
      }
    }
    if (!detectedCode) {
      const codeMatch = line.match(
        /^(?:c[oó]digo|localizador|ref(?:erencia)?|reserva)\s*:\s*([A-Za-z0-9-]{3,24})$/i,
      );
      if (codeMatch) {
        detectedCode = codeMatch[1].trim().toUpperCase();
      }
    }
  }

  const firstLine = lines[0] ?? "Recuerdo transcrito";
  const cleanTitle =
    firstLine.length > 76 ? `${firstLine.slice(0, 73).trimEnd()}...` : firstLine;
  const remainingNotes =
    lines.length > 1 ? normalized : normalized !== cleanTitle ? normalized : "";

  return {
    category: attachedPhotoUrl ? "foto" : detectedCode ? "actividad" : "nota",
    title: cleanTitle,
    date: detectedDate,
    time: detectedTime,
    location: detectedLocation,
    bookingCode: detectedCode,
    photoUrl: attachedPhotoUrl,
    notes: remainingNotes || normalized,
  };
}
