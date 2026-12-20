// Checks a book file before it replaces the stored one.
export const MAX_FILE_BYTES = 30 * 1024 * 1024;

const ascii = (bytes: Uint8Array, from: number, to: number) =>
  String.fromCharCode(...bytes.subarray(Math.max(0, from), Math.max(0, to)));

export function validateBookFile(bytes: Uint8Array, format: "pdf" | "epub"): string | null {
  if (bytes.length < 512) return "The file is empty or too small to be a book.";
  if (bytes.length > MAX_FILE_BYTES) return "The file is larger than 30 MB.";
  if (format === "pdf") {
    if (ascii(bytes, 0, 5) !== "%PDF-") return "This is not a PDF file.";
    if (!ascii(bytes, bytes.length - 2048, bytes.length).includes("%%EOF")) return "The PDF is incomplete (no end-of-file marker).";
    return null;
  }
  // An EPUB is a ZIP whose first entry is an uncompressed file named "mimetype".
  if (bytes[0] !== 0x50 || bytes[1] !== 0x4b || bytes[2] !== 0x03 || bytes[3] !== 0x04) return "This is not an EPUB file.";
  if (ascii(bytes, 30, 38) !== "mimetype" || ascii(bytes, 38, 58) !== "application/epub+zip") {
    return "This ZIP file is not a valid EPUB (its mimetype entry is missing).";
  }
  return null;
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const BOOK_PRICES = [2000, 3000, 5000, 10000, 15000] as const;
export const KIT_PRICES = [25000, 50000] as const;

export function allowedPrices(kind: string): readonly number[] {
  return kind === "kit" ? KIT_PRICES : BOOK_PRICES;
}
