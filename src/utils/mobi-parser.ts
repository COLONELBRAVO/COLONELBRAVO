/**
 * Minimal MOBI/AZW parser - extracts text content from MOBI files.
 * MOBI format uses PalmDOC compression with MOBI headers.
 */

function readPalmDocHeader(view: DataView, offset: number) {
  return {
    compression: view.getUint16(offset, false),
    textLength: view.getUint32(offset + 4, false),
    recordCount: view.getUint16(offset + 8, false),
    recordSize: view.getUint16(offset + 10, false),
  };
}

function decompressPalmDoc(data: Uint8Array): string {
  const output: number[] = [];
  let i = 0;
  while (i < data.length) {
    const byte = data[i++];
    if (byte === 0) {
      output.push(0);
    } else if (byte >= 1 && byte <= 8) {
      for (let j = 0; j < byte && i < data.length; j++) {
        output.push(data[i++]);
      }
    } else if (byte >= 0x80) {
      if (i < data.length) {
        const next = data[i++];
        const dist = ((byte << 8) | next) >> 3 & 0x7ff;
        const len = (next & 0x07) + 3;
        for (let j = 0; j < len; j++) {
          if (output.length - dist >= 0) {
            output.push(output[output.length - dist]);
          }
        }
      }
    } else if (byte >= 0x09 && byte <= 0x7f) {
      output.push(byte);
    } else {
      output.push(byte);
      if (byte >= 0xc0) {
        output.push(32);
      }
    }
  }
  return new TextDecoder("utf-8").decode(new Uint8Array(output));
}

export function parseMobi(buffer: ArrayBuffer): { title: string; author: string; html: string } {
  const view = new DataView(buffer);
  const uint8 = new Uint8Array(buffer);

  // Read PalmDB header
  const nameBytes = uint8.slice(0, 32);
  const dbTitle = new TextDecoder("ascii").decode(nameBytes).replace(/\0/g, "").trim();

  const numRecords = view.getUint16(76, false);

  // Get record offsets
  const recordOffsets: number[] = [];
  for (let i = 0; i < numRecords; i++) {
    recordOffsets.push(view.getUint32(78 + i * 8, false));
  }

  if (recordOffsets.length < 2) {
    return { title: dbTitle, author: "Unknown", html: "<p>Unable to parse this MOBI file.</p>" };
  }

  // Record 0 contains the MOBI header
  const rec0Start = recordOffsets[0];
  const palmDoc = readPalmDocHeader(view, rec0Start);

  // Read MOBI header
  let title = dbTitle;
  let author = "Unknown";

  const mobiMagic = rec0Start + 16;
  if (view.getUint32(mobiMagic, false) === 0x4d4f4249) {
    // "MOBI"
    const headerLength = view.getUint32(mobiMagic + 4, false);
    const encoding = view.getUint32(mobiMagic + 8, false);

    // EXTH header
    const exthOffset = mobiMagic + headerLength;
    if (exthOffset + 12 < buffer.byteLength) {
      const exthMagic = view.getUint32(exthOffset, false);
      if (exthMagic === 0x45585448) {
        // "EXTH"
        const exthCount = view.getUint32(exthOffset + 8, false);
        let pos = exthOffset + 12;
        for (let i = 0; i < exthCount && pos + 8 < buffer.byteLength; i++) {
          const type = view.getUint32(pos, false);
          const len = view.getUint32(pos + 4, false);
          const valBytes = uint8.slice(pos + 8, pos + len);
          const val = new TextDecoder(encoding === 65001 ? "utf-8" : "latin1").decode(valBytes);
          if (type === 100) author = val;
          if (type === 503) title = val;
          pos += len;
        }
      }
    }
  }

  // Decompress text records
  const textRecords: string[] = [];
  const recCount = Math.min(palmDoc.recordCount, recordOffsets.length - 1);

  for (let i = 1; i <= recCount; i++) {
    const start = recordOffsets[i];
    const end = i + 1 < recordOffsets.length ? recordOffsets[i + 1] : buffer.byteLength;
    const recordData = uint8.slice(start, end);

    if (palmDoc.compression === 2) {
      textRecords.push(decompressPalmDoc(recordData));
    } else if (palmDoc.compression === 1) {
      textRecords.push(new TextDecoder("utf-8").decode(recordData));
    }
  }

  let html = textRecords.join("");

  // If the content doesn't start with HTML tags, wrap it
  if (!html.trimStart().startsWith("<")) {
    html = html
      .split("\n\n")
      .map((p) => `<p>${p.trim()}</p>`)
      .join("\n");
  }

  return { title: title || dbTitle, author, html };
}
