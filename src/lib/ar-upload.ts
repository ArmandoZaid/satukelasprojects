import { decode } from '@msgpack/msgpack';

export type ArUploadKind = 'mind' | 'model' | 'video' | 'audio';
export const AR_UPLOAD_MAX_BYTES: Record<ArUploadKind, number> = {
  mind: 10 * 1024 * 1024,
  model: 30 * 1024 * 1024,
  video: 50 * 1024 * 1024,
  audio: 15 * 1024 * 1024,
};
const formats: Record<string, { kind: ArUploadKind; contentType: string }> = {
  '.mind': { kind: 'mind', contentType: 'application/octet-stream' },
  '.glb': { kind: 'model', contentType: 'model/gltf-binary' },
  '.gltf': { kind: 'model', contentType: 'model/gltf+json' },
  '.mp4': { kind: 'video', contentType: 'video/mp4' },
  '.webm': { kind: 'video', contentType: 'video/webm' },
  '.mp3': { kind: 'audio', contentType: 'audio/mpeg' },
  '.wav': { kind: 'audio', contentType: 'audio/wav' },
  '.ogg': { kind: 'audio', contentType: 'audio/ogg' },
  '.m4a': { kind: 'audio', contentType: 'audio/mp4' },
};

export class ArUploadError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function validateArUploadMetadata(candidate: { name: string; size: number; type?: string }) {
  const extension = /\.[a-z0-9]+$/i.exec(candidate.name)?.[0].toLowerCase() ?? '';
  const format = formats[extension];
  if (!format) throw new ArUploadError('Format AR tidak didukung. Gunakan MIND, GLB/GLTF, MP4/WebM, atau MP3/WAV/OGG/M4A.');
  if (!Number.isSafeInteger(candidate.size) || candidate.size <= 0) throw new ArUploadError('File kosong atau ukuran file tidak valid.');
  if (candidate.size > AR_UPLOAD_MAX_BYTES[format.kind]) {
    throw new ArUploadError(`Ukuran ${format.kind} melebihi batas ${AR_UPLOAD_MAX_BYTES[format.kind] / 1024 / 1024} MB.`, 413);
  }
  return { ...format, extension };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function dimension(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= 16384;
}
function validMind(bytes: Buffer): boolean {
  const data = decode(bytes, { maxArrayLength: 2_000_000, maxMapLength: 100_000, maxStrLength: 1024, maxBinLength: AR_UPLOAD_MAX_BYTES.mind });
  return record(data) && data.v === 2 && Array.isArray(data.dataList) && data.dataList.length > 0 && data.dataList.length <= 100 && data.dataList.every((target) => {
    if (!record(target) || !record(target.targetImage) || !dimension(target.targetImage.width) || !dimension(target.targetImage.height)) return false;
    if (!Array.isArray(target.trackingData) || !target.trackingData.length || !Array.isArray(target.matchingData) || !target.matchingData.length) return false;
    return target.trackingData.every((frame) => record(frame) && dimension(frame.width) && dimension(frame.height) &&
      (Array.isArray(frame.data) || frame.data instanceof Uint8Array) && frame.data.length === frame.width * frame.height && Array.isArray(frame.points)) &&
      target.matchingData.every((frame) => record(frame) && dimension(frame.width) && dimension(frame.height) && Array.isArray(frame.maximaPoints) && Array.isArray(frame.minimaPoints));
  });
}

function validGltf(data: unknown, binary = false): boolean {
  if (!record(data) || !record(data.asset) || data.asset.version !== '2.0') return false;
  // A single-file uploader cannot resolve renamed sidecars. Only embedded data is portable.
  for (const [key, allowed] of [
    ['buffers', /^data:application\/(?:octet-stream|gltf-buffer);base64,[a-zA-Z0-9+/]+={0,2}$/],
    ['images', /^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/],
  ] as const) {
    const entries = data[key];
    if (entries === undefined) continue;
    if (!Array.isArray(entries) || !entries.every((entry) => record(entry) &&
      (entry.uri === undefined ? (key === 'buffers' ? binary : Number.isSafeInteger(entry.bufferView)) : typeof entry.uri === 'string' && allowed.test(entry.uri)))) return false;
  }
  return true;
}

function validGlb(bytes: Buffer): boolean {
  if (bytes.length < 20 || bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) return false;
  let offset = 12;
  let chunks = 0;
  while (offset < bytes.length) {
    if (offset + 8 > bytes.length) return false;
    const length = bytes.readUInt32LE(offset);
    const type = bytes.readUInt32LE(offset + 4);
    if (length % 4 || offset + 8 + length > bytes.length) return false;
    if (chunks === 0) {
      if (type !== 0x4e4f534a || !validGltf(JSON.parse(bytes.toString('utf8', offset + 8, offset + 8 + length)), true)) return false;
    } else if (chunks !== 1 || type !== 0x004e4942) return false;
    offset += 8 + length;
    chunks++;
  }
  return chunks > 0;
}

function isoMedia(bytes: Buffer, audio: boolean): boolean {
  if (bytes.length < 16 || bytes.toString('ascii', 4, 8) !== 'ftyp') return false;
  const size = bytes.readUInt32BE(0);
  if (size < 16 || size > bytes.length || size % 4) return false;
  const brand = bytes.toString('ascii', 8, 12);
  return audio ? ['M4A ', 'M4B '].includes(brand) : ['isom', 'iso2', 'mp41', 'mp42', 'avc1', 'M4V '].includes(brand);
}

export function inspectArUpload(candidate: { name: string; size: number; type?: string }, bytes: Buffer) {
  const metadata = validateArUploadMetadata(candidate);
  if (candidate.size !== bytes.length) throw new ArUploadError('Ukuran file tidak sesuai dengan konten.');
  let valid = false;
  try {
    switch (metadata.extension) {
      case '.mind': valid = validMind(bytes); break;
      case '.glb': valid = validGlb(bytes); break;
      case '.gltf': valid = validGltf(JSON.parse(bytes.toString('utf8'))); break;
      case '.mp4': valid = isoMedia(bytes, false); break;
      case '.m4a': valid = isoMedia(bytes, true); break;
      case '.webm': valid = bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) && bytes.subarray(4, 4096).includes(Buffer.from('webm')); break;
      case '.mp3': {
        let offset = 0;
        if (bytes.toString('ascii', 0, 3) === 'ID3' && bytes.length >= 10 && bytes[3] >= 2 && bytes[3] <= 4 && bytes.subarray(6, 10).every((v) => v < 128)) {
          offset = 10 + ((bytes[6] << 21) | (bytes[7] << 14) | (bytes[8] << 7) | bytes[9]);
        }
        valid = bytes.length >= offset + 4 && bytes[offset] === 0xff && (bytes[offset + 1] & 0xe0) === 0xe0;
        break;
      }
      case '.wav': valid = bytes.length >= 44 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE' && bytes.includes(Buffer.from('fmt ')) && bytes.includes(Buffer.from('data')); break;
      case '.ogg': valid = bytes.length >= 27 && bytes.toString('ascii', 0, 4) === 'OggS' && bytes[4] === 0 && (bytes.includes(Buffer.from('OpusHead')) || bytes.includes(Buffer.from('vorbis'))); break;
    }
  } catch { valid = false; }
  if (!valid) throw new ArUploadError('Konten file tidak sesuai format AR yang valid. GLTF harus self-contained (tanpa file eksternal).');
  return metadata;
}
