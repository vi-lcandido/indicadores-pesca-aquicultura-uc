import { Inflate } from "fflate";

export interface ZipEntry {
  name: string;
  method: number;
  compressedSize: number;
  localOffset: number;
}

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;
const INPUT_STEP = 1 << 20;

export function readZipDirectory(bytes: Uint8Array): Map<string, ZipEntry> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (bytes.length < 22 || view.getUint16(0, true) !== 0x4b50) {
    throw new Error("O arquivo não é um .xlsx válido (não é um zip). Arquivos .xls antigos não são suportados.");
  }

  let eocd = -1;
  const lowest = Math.max(0, bytes.length - 22 - 0xffff);
  for (let i = bytes.length - 22; i >= lowest; i--) {
    if (view.getUint32(i, true) === EOCD_SIGNATURE) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("O arquivo .xlsx está corrompido ou incompleto (índice do zip não encontrado).");

  const total = view.getUint16(eocd + 10, true);
  const directoryOffset = view.getUint32(eocd + 16, true);
  if (total === 0xffff || directoryOffset === 0xffffffff) {
    throw new Error("Arquivo zip64 não é suportado por este leitor.");
  }

  const entries = new Map<string, ZipEntry>();
  const decoder = new TextDecoder("utf-8");
  let position = directoryOffset;
  for (let n = 0; n < total; n++) {
    if (position + 46 > bytes.length || view.getUint32(position, true) !== CENTRAL_SIGNATURE) {
      throw new Error("O arquivo .xlsx está corrompido (índice do zip inválido).");
    }
    const flags = view.getUint16(position + 8, true);
    const compressedSize = view.getUint32(position + 20, true);
    const nameLength = view.getUint16(position + 28, true);
    const extraLength = view.getUint16(position + 30, true);
    const commentLength = view.getUint16(position + 32, true);
    const localOffset = view.getUint32(position + 42, true);
    const name = decoder.decode(bytes.subarray(position + 46, position + 46 + nameLength));
    if (flags & 1) throw new Error("O arquivo está protegido por senha; remova a senha e tente de novo.");
    if (compressedSize === 0xffffffff || localOffset === 0xffffffff) {
      throw new Error("Arquivo zip64 não é suportado por este leitor.");
    }
    entries.set(name, { name, method: view.getUint16(position + 10, true), compressedSize, localOffset });
    position += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

function inflateEntry(bytes: Uint8Array, entry: ZipEntry, onChunk: (chunk: Uint8Array) => void): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const header = entry.localOffset;
  if (header + 30 > bytes.length || view.getUint32(header, true) !== LOCAL_SIGNATURE) {
    throw new Error(`Entrada '${entry.name}' corrompida no arquivo .xlsx.`);
  }
  const start = header + 30 + view.getUint16(header + 26, true) + view.getUint16(header + 28, true);
  const data = bytes.subarray(start, start + entry.compressedSize);
  if (data.length !== entry.compressedSize) {
    throw new Error(`O arquivo .xlsx está incompleto (entrada '${entry.name}' truncada).`);
  }

  if (entry.method === 0) { onChunk(data); return; }
  if (entry.method !== 8) throw new Error(`Método de compressão ${entry.method} não suportado em '${entry.name}'.`);

  const inflate = new Inflate((chunk) => onChunk(chunk));
  if (data.length === 0) { inflate.push(data, true); return; }
  for (let offset = 0; offset < data.length; offset += INPUT_STEP) {
    inflate.push(data.subarray(offset, offset + INPUT_STEP), offset + INPUT_STEP >= data.length);
  }
}

export function streamEntryText(bytes: Uint8Array, entry: ZipEntry, onText: (text: string) => void): void {
  const decoder = new TextDecoder("utf-8");
  inflateEntry(bytes, entry, (chunk) => {
    const text = decoder.decode(chunk, { stream: true });
    if (text) onText(text);
  });
  const rest = decoder.decode();
  if (rest) onText(rest);
}

export function readEntryText(bytes: Uint8Array, entry: ZipEntry): string {
  const parts: string[] = [];
  streamEntryText(bytes, entry, (text) => parts.push(text));
  return parts.join("");
}
