/**
 * CBZ/CBR parser - CBZ files are ZIP archives of images.
 * We use JSZip-like approach with the browser's built-in decompression.
 */

export interface ComicPage {
  index: number;
  name: string;
  blob: Blob;
  url: string;
}

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp"];

function isImageFile(name: string): boolean {
  const lower = name.toLowerCase();
  return IMAGE_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function sortNaturally(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

export async function parseCbz(buffer: ArrayBuffer): Promise<ComicPage[]> {
  // CBZ is a ZIP file. Use the built-in DecompressionStream API or manual ZIP parsing.
  const pages: ComicPage[] = [];
  const uint8 = new Uint8Array(buffer);

  // Find local file headers (PK\x03\x04)
  const entries: Array<{ name: string; offset: number; compSize: number; uncompSize: number; method: number; dataOffset: number }> = [];

  let pos = 0;
  while (pos + 30 < uint8.length) {
    if (uint8[pos] === 0x50 && uint8[pos + 1] === 0x4b && uint8[pos + 2] === 0x03 && uint8[pos + 3] === 0x04) {
      const view = new DataView(buffer, pos);
      const method = view.getUint16(8, true);
      const compSize = view.getUint32(18, true);
      const uncompSize = view.getUint32(22, true);
      const nameLen = view.getUint16(26, true);
      const extraLen = view.getUint16(28, true);
      const name = new TextDecoder().decode(uint8.slice(pos + 30, pos + 30 + nameLen));
      const dataOffset = pos + 30 + nameLen + extraLen;

      entries.push({ name, offset: pos, compSize, uncompSize, method, dataOffset });
      pos = dataOffset + compSize;
    } else {
      pos++;
    }
  }

  // Filter image files and sort
  const imageEntries = entries.filter((e) => isImageFile(e.name)).sort((a, b) => sortNaturally(a.name, b.name));

  for (let i = 0; i < imageEntries.length; i++) {
    const entry = imageEntries[i];
    let data: Uint8Array;

    if (entry.method === 0) {
      // Stored (no compression)
      data = uint8.slice(entry.dataOffset, entry.dataOffset + entry.compSize);
    } else if (entry.method === 8) {
      // Deflate
      const compressed = uint8.slice(entry.dataOffset, entry.dataOffset + entry.compSize);
      try {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        const reader = ds.readable.getReader();
        writer.write(compressed);
        writer.close();

        const chunks: Uint8Array[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }
        const total = chunks.reduce((sum, c) => sum + c.length, 0);
        data = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) {
          data.set(chunk, offset);
          offset += chunk.length;
        }
      } catch {
        continue;
      }
    } else {
      continue;
    }

    const ext = entry.name.split(".").pop()?.toLowerCase() ?? "jpg";
    const mime = ext === "png" ? "image/png" : ext === "gif" ? "image/gif" : ext === "webp" ? "image/webp" : "image/jpeg";
    const blob = new Blob([data.buffer as ArrayBuffer], { type: mime });

    pages.push({
      index: i,
      name: entry.name,
      blob,
      url: URL.createObjectURL(blob),
    });
  }

  return pages;
}

export function cleanupComicPages(pages: ComicPage[]) {
  pages.forEach((p) => URL.revokeObjectURL(p.url));
}
