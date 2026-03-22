import { open } from "@tauri-apps/plugin-dialog";
import { invoke } from "@tauri-apps/api/core";
import type { BookFormat, BookMeta } from "../types/book";

const FORMAT_MAP: Record<string, BookFormat> = {
  epub: "epub",
  pdf: "pdf",
  mobi: "mobi",
  azw: "azw",
  azw3: "azw",
  txt: "txt",
  cbz: "cbz",
  cbr: "cbr",
};

export function getFormatFromPath(path: string): BookFormat | null {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return FORMAT_MAP[ext] ?? null;
}

export function generateId(): string {
  return `book_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export async function pickBookFiles(): Promise<string[]> {
  const result = await open({
    multiple: true,
    filters: [
      {
        name: "E-Books",
        extensions: ["epub", "pdf", "mobi", "azw", "azw3", "txt", "cbz", "cbr"],
      },
    ],
  });
  if (!result) return [];
  if (typeof result === "string") return [result];
  return result as string[];
}

export async function readFileAsBytes(path: string): Promise<Uint8Array> {
  const bytes: number[] = await invoke("get_file_bytes", { path });
  return new Uint8Array(bytes);
}

export async function readFileAsArrayBuffer(path: string): Promise<ArrayBuffer> {
  const bytes = await readFileAsBytes(path);
  return bytes.buffer as ArrayBuffer;
}

export function getFileName(path: string): string {
  const sep = path.includes("\\") ? "\\" : "/";
  const name = path.split(sep).pop() ?? path;
  return name.replace(/\.[^.]+$/, "");
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function createBookMeta(filePath: string): Promise<BookMeta | null> {
  const format = getFormatFromPath(filePath);
  if (!format) return null;

  const bytes = await readFileAsBytes(filePath);

  const meta: BookMeta = {
    id: generateId(),
    title: getFileName(filePath),
    author: "Unknown",
    format,
    filePath,
    fileSize: bytes.length,
    addedAt: Date.now(),
    progress: 0,
  };

  // Try to extract metadata for EPUB
  if (format === "epub") {
    try {
      const ePub = await import("epubjs");
      const book = ePub.default(bytes.buffer as ArrayBuffer);
      await book.ready;
      const metadata = await book.loaded.metadata;
      meta.title = metadata.title || meta.title;
      meta.author = metadata.creator || meta.author;

      // Extract cover
      const coverUrl = await book.coverUrl();
      if (coverUrl) meta.cover = coverUrl;

      book.destroy();
    } catch {
      // Use filename as title
    }
  }

  return meta;
}
