import { readFileSync } from 'node:fs';
import { encode } from '@msgpack/msgpack';
import { describe, expect, it } from 'vitest';
import { inspectArUpload, AR_UPLOAD_MAX_BYTES } from './ar-upload';

const gltf = { asset: { version: '2.0' }, scenes: [{ nodes: [] }], scene: 0 };
const gltfBytes = (data: unknown = gltf) => Buffer.from(JSON.stringify(data));
function glbBytes() {
  const json = gltfBytes();
  const padded = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 0x20)]);
  const bytes = Buffer.alloc(20 + padded.length);
  bytes.write('glTF'); bytes.writeUInt32LE(2, 4); bytes.writeUInt32LE(bytes.length, 8);
  bytes.writeUInt32LE(padded.length, 12); bytes.writeUInt32LE(0x4e4f534a, 16); padded.copy(bytes, 20);
  return bytes;
}
const fixtures = [
  { name: 'marker.mind', bytes: readFileSync('public/ar/card.mind'), contentType: 'application/octet-stream', kind: 'mind' },
  { name: 'model.glb', bytes: glbBytes(), contentType: 'model/gltf-binary', kind: 'model' },
  { name: 'model.gltf', bytes: gltfBytes(), contentType: 'model/gltf+json', kind: 'model' },
  { name: 'clip.mp4', bytes: Buffer.from('000000186674797069736f6d0000020069736f6d6d703432', 'hex'), contentType: 'video/mp4', kind: 'video' },
  { name: 'clip.webm', bytes: Buffer.from('1a45dfa3874282847765626d', 'hex'), contentType: 'video/webm', kind: 'video' },
  { name: 'audio.mp3', bytes: Buffer.from('49443304000000000000fffbd000', 'hex'), contentType: 'audio/mpeg', kind: 'audio' },
  { name: 'audio.wav', bytes: Buffer.from('524946462400000057415645666d7420100000000100010044ac000088580100020010006461746100000000', 'hex'), contentType: 'audio/wav', kind: 'audio' },
  { name: 'audio.ogg', bytes: Buffer.from('4f6767530002000000000000000001000000000000000000000001134f70757348656164', 'hex'), contentType: 'audio/ogg', kind: 'audio' },
  { name: 'audio.m4a', bytes: Buffer.from('00000018667479704d344120000002004d34412069736f6d', 'hex'), contentType: 'audio/mp4', kind: 'audio' },
];

describe('AR upload trust boundary', () => {
  it.each(fixtures)('accepts verified $name without trusting the browser MIME', ({ name, bytes, contentType, kind }) => {
    expect(inspectArUpload({ name, size: bytes.length, type: 'application/octet-stream' }, bytes)).toMatchObject({ contentType, kind, extension: name.slice(name.lastIndexOf('.')) });
  });
  it.each(fixtures)('rejects executable content renamed as $name', ({ name }) => {
    const bytes = Buffer.from('<script>alert(1)</script>');
    expect(() => inspectArUpload({ name, size: bytes.length, type: 'application/octet-stream' }, bytes)).toThrow();
  });
  it.each(['payload.svg', 'payload.html', 'model.glb.html', 'model.exe', 'model', 'model.gltf%00.html'])('rejects unsupported extension %s', (name) => {
    expect(() => inspectArUpload({ name, size: 12, type: 'model/gltf-binary' }, Buffer.alloc(12))).toThrow();
  });
  it('rejects empty, oversized, and inconsistent payload lengths', () => {
    const bytes = gltfBytes();
    for (const size of [0, -1, AR_UPLOAD_MAX_BYTES.model + 1, NaN, bytes.length + 1]) {
      expect(() => inspectArUpload({ name: 'model.gltf', size, type: '' }, bytes)).toThrow();
    }
  });
  it('rejects invalid GLB headers and corrupt chunk boundaries', () => {
    for (const offset of [4, 8, 12, 16]) {
      const bytes = glbBytes(); bytes.writeUInt32LE(9, offset);
      expect(() => inspectArUpload({ name: 'bad.glb', size: bytes.length, type: '' }, bytes)).toThrow();
    }
  });
  it('rejects invalid GLTF JSON or models needing unuploaded sidecars', () => {
    for (const data of [{}, { asset: { version: '1.0' } }, { ...gltf, buffers: [{ uri: 'mesh.bin', byteLength: 4 }] }, { ...gltf, images: [{ uri: 'https://evil.test/a.png' }] }]) {
      const bytes = gltfBytes(data);
      expect(() => inspectArUpload({ name: 'bad.gltf', size: bytes.length, type: '' }, bytes)).toThrow();
    }
  });
  it('accepts self-contained GLTF buffers and raster textures', () => {
    const bytes = gltfBytes({ ...gltf, buffers: [{ uri: 'data:application/octet-stream;base64,AAAAAA==', byteLength: 4 }], images: [{ uri: 'data:image/png;base64,iVBORw0KGgo=' }] });
    expect(inspectArUpload({ name: 'embedded.gltf', size: bytes.length, type: '' }, bytes).kind).toBe('model');
  });
  it('rejects MessagePack that is not a compiled MindAR v2 target', () => {
    for (const data of [{}, { v: 1, dataList: [] }, { v: 2, dataList: [] }, { v: 2, dataList: [{ targetImage: { width: 1, height: 1 }, trackingData: [], matchingData: [] }] }]) {
      const bytes = Buffer.from(encode(data));
      expect(() => inspectArUpload({ name: 'bad.mind', size: bytes.length, type: '' }, bytes)).toThrow();
    }
  });
  it('rejects audio/video extension mismatches', () => {
    const bytes = fixtures.find((item) => item.name === 'audio.m4a')!.bytes;
    expect(() => inspectArUpload({ name: 'clip.mp4', size: bytes.length, type: '' }, bytes)).toThrow();
  });
});
