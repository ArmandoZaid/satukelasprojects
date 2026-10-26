import { readLocalContent, writeLocalContent } from './local-content-store';
import { randomUUID } from 'node:crypto';
import { isSafeArAssetUrl } from './ar-safe-url';
import { isServerSupabaseConfigured, createAdminServiceClient } from './supabase/server';
import { mutationAffectedExpectedRows } from './supabase-mutation-result';
import { INITIAL_AR_TRACKERS, INITIAL_AR_OBJECTS } from './data/mock-data';
import type { ArTracker, ArObject3D, ArObjectType, ArTargetWithPayload } from '@/types';

export class ArError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'ArError';
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

const MESH_PRESETS = new Set(['diamond-holo', 'cube', 'sphere', 'torus']);

function assetUrl(value: string, field: string, optional = false): string {
  const normalized = value.trim();
  if (!(optional && !normalized) && !isSafeArAssetUrl(normalized)) {
    throw new ArError(`Field ${field} harus berupa URL HTTP(S) atau path absolut lokal yang aman.`, 400);
  }
  return normalized;
}

function booleanValue(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') throw new ArError(`Field ${field} harus berupa boolean.`, 400);
  return value;
}

function recordId(value: unknown, prefix: string): string {
  if (value === undefined) return `${prefix}-${randomUUID()}`;
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(value)) {
    throw new ArError('ID harus berupa teks alfanumerik yang valid.', 400);
  }
  return value;
}

export function validateArTrackerInput(data: unknown, isPartial = false): Partial<ArTracker> {
  if (!isRecord(data)) {
    throw new ArError('Payload tracker harus berupa objek JSON yang valid.', 400);
  }

  const result: Partial<ArTracker> = {};

  if (!isPartial || data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new ArError('Nama tracker wajib diisi dan berupa teks.', 400);
    }
    result.name = data.name.trim();
  }

  if (data.school_name !== undefined) {
    if (typeof data.school_name !== 'string') {
      throw new ArError('Nama sekolah harus berupa teks jika disertakan.', 400);
    }
    result.school_name = data.school_name.trim();
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string') {
      throw new ArError('Deskripsi harus berupa teks jika disertakan.', 400);
    }
    result.description = data.description.trim();
  }

  if (!isPartial || data.image_url !== undefined) {
    if (typeof data.image_url !== 'string' || !data.image_url.trim()) {
      throw new ArError('Gambar target (image_url) wajib diisi.', 400);
    }
    result.image_url = assetUrl(data.image_url, 'image_url');
  }

  if (!isPartial || data.mind_file_url !== undefined) {
    if (typeof data.mind_file_url !== 'string' || !data.mind_file_url.trim()) {
      throw new ArError('File mind tracker (mind_file_url) wajib diisi.', 400);
    }
    result.mind_file_url = assetUrl(data.mind_file_url, 'mind_file_url');
  }

  if (data.target_index !== undefined) {
    const idx = data.target_index;
    if (typeof idx !== 'number' || !Number.isSafeInteger(idx) || idx < 0) {
      throw new ArError('Target index harus berupa angka bulat >= 0.', 400);
    }
    result.target_index = idx;
  } else if (!isPartial) {
    result.target_index = 0;
  }

  if (data.aspect_ratio !== undefined) {
    const ratio = data.aspect_ratio;
    if (typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio <= 0) {
      throw new ArError('Aspect ratio harus berupa angka positif.', 400);
    }
    result.aspect_ratio = ratio;
  } else if (!isPartial) {
    result.aspect_ratio = 1.6;
  }

  if (data.is_active !== undefined) {
    result.is_active = booleanValue(data.is_active, 'is_active');
  } else if (!isPartial) {
    result.is_active = true;
  }

  return result;
}

export function validateArObjectInput(data: unknown, isPartial = false): Partial<ArObject3D> {
  if (!isRecord(data)) {
    throw new ArError('Payload objek AR harus berupa objek JSON yang valid.', 400);
  }

  const result: Partial<ArObject3D> = {};

  if (!isPartial || data.tracker_id !== undefined) {
    if (typeof data.tracker_id !== 'string' || !data.tracker_id.trim()) {
      throw new ArError('Tracker ID (tracker_id) wajib diisi untuk mengaitkan objek AR.', 400);
    }
    result.tracker_id = data.tracker_id.trim();
  }

  if (!isPartial || data.name !== undefined) {
    if (typeof data.name !== 'string' || !data.name.trim()) {
      throw new ArError('Nama objek AR wajib diisi.', 400);
    }
    result.name = data.name.trim();
  }

  const validTypes: ArObjectType[] = ['video', '3d_model', 'interactive_mesh'];
  if (!isPartial || data.type !== undefined) {
    if (typeof data.type !== 'string' || !validTypes.includes(data.type as ArObjectType)) {
      throw new ArError('Tipe objek harus salah satu dari: video, 3d_model, atau interactive_mesh.', 400);
    }
    result.type = data.type as ArObjectType;
  }

  if (!isPartial || data.asset_url !== undefined) {
    if (typeof data.asset_url !== 'string' || !data.asset_url.trim()) {
      throw new ArError('Asset URL wajib diisi (URL video .mp4, model .glb, atau preset mesh).', 400);
    }
    const value = data.asset_url.trim();
    if (result.type === 'interactive_mesh') {
      if (!MESH_PRESETS.has(value)) throw new ArError('Preset mesh tidak dikenal.', 400);
      result.asset_url = value;
    } else if (isPartial && !result.type && MESH_PRESETS.has(value)) {
      result.asset_url = value;
    } else {
      result.asset_url = assetUrl(value, 'asset_url');
    }
  }

  if (data.thumbnail_url !== undefined) {
    if (typeof data.thumbnail_url !== 'string') {
      throw new ArError('Thumbnail URL harus berupa teks jika disertakan.', 400);
    }
    result.thumbnail_url = assetUrl(data.thumbnail_url, 'thumbnail_url', true);
  }

  // Tuple helper
  const parseVector3 = (val: unknown, fieldName: string, defaultVal: [number, number, number]): [number, number, number] => {
    if (Array.isArray(val) && val.length === 3 && val.every((n) => typeof n === 'number' && Number.isFinite(n))) {
      return [val[0], val[1], val[2]];
    }
    if (val === undefined && isPartial) return defaultVal;
    if (val === undefined && !isPartial) return defaultVal;
    throw new ArError(`Field ${fieldName} harus berupa tuple 3 angka [x, y, z].`, 400);
  };

  if (data.scale !== undefined || !isPartial) {
    result.scale = parseVector3(data.scale, 'scale', [1, 1, 1]);
  }

  if (data.position !== undefined || !isPartial) {
    result.position = parseVector3(data.position, 'position', [0, 0, 0.05]);
  }

  if (data.rotation !== undefined || !isPartial) {
    result.rotation = parseVector3(data.rotation, 'rotation', [0, 0, 0]);
  }

  if (data.auto_rotate !== undefined) {
    result.auto_rotate = booleanValue(data.auto_rotate, 'auto_rotate');
  } else if (!isPartial) {
    result.auto_rotate = false;
  }

  if (data.rotation_speed !== undefined) {
    if (typeof data.rotation_speed !== 'number' || !Number.isFinite(data.rotation_speed)) {
      throw new ArError('Rotation speed harus berupa angka yang terbatas.', 400);
    }
    result.rotation_speed = data.rotation_speed;
  } else if (!isPartial) {
    result.rotation_speed = 1.0;
  }

  if (data.has_audio !== undefined) {
    result.has_audio = booleanValue(data.has_audio, 'has_audio');
  } else if (!isPartial) {
    result.has_audio = true;
  }

  if (data.audio_url !== undefined) {
    if (typeof data.audio_url !== 'string') throw new ArError('Audio URL harus berupa teks.', 400);
    result.audio_url = assetUrl(data.audio_url, 'audio_url', true);
  }

  if (data.loop !== undefined) {
    result.loop = booleanValue(data.loop, 'loop');
  } else if (!isPartial) {
    result.loop = true;
  }

  if (data.is_active !== undefined) {
    result.is_active = booleanValue(data.is_active, 'is_active');
  } else if (!isPartial) {
    result.is_active = true;
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string') throw new ArError('Deskripsi harus berupa teks.', 400);
    result.description = data.description.trim();
  }

  return result;
}

// ============================================================================
// TRACKER DATA OPERATIONS
// ============================================================================

function serviceClient() {
  const client = createAdminServiceClient();
  if (!client) throw new ArError('Penyimpanan AR belum dikonfigurasi dengan aman.', 503);
  return client;
}

function confirmMutation(data: { id: string }[] | null, error: unknown, id: string) {
  if (!mutationAffectedExpectedRows(data, error, [id])) {
    throw new ArError('Perubahan AR tidak dapat dikonfirmasi.', 503);
  }
}

export async function getArTrackers(): Promise<ArTracker[]> {
  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_trackers').select('*').order('target_index', { ascending: true });
    if (error || !Array.isArray(data)) throw new ArError('Gagal mengambil data tracker AR.', 503);
    return data as ArTracker[];
  }
  return readLocalContent<ArTracker[]>('ar_trackers', INITIAL_AR_TRACKERS);
}


export async function getArTrackerById(id: string): Promise<ArTracker | null> {
  const trackers = await getArTrackers();
  return trackers.find((t) => t.id === id) || null;
}

export async function createArTracker(input: unknown): Promise<ArTracker> {
  const sanitized = validateArTrackerInput(input, false);
  const trackers = await getArTrackers();
  const id = recordId(isRecord(input) ? input.id : undefined, 'tracker');
  if (trackers.some((tracker) => tracker.id === id)) throw new ArError('ID tracker sudah digunakan.', 409);

  const now = new Date().toISOString();
  const newTracker: ArTracker = {
    id,
    name: sanitized.name!,
    school_name: sanitized.school_name || '',
    description: sanitized.description || '',
    target_index: sanitized.target_index ?? 0,
    image_url: sanitized.image_url!,
    mind_file_url: sanitized.mind_file_url!,
    aspect_ratio: sanitized.aspect_ratio ?? 1.6,
    is_active: sanitized.is_active ?? true,
    created_at: now,
    updated_at: now,
  };

  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_trackers').insert(newTracker).select('id');
    confirmMutation(data, error, newTracker.id);
  } else {
    await writeLocalContent('ar_trackers', [...trackers, newTracker]);
  }
  return newTracker;
}

export async function updateArTracker(id: string, updates: unknown): Promise<ArTracker | null> {
  const sanitized = validateArTrackerInput(updates, true);
  const trackers = await getArTrackers();
  const index = trackers.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const current = trackers[index];
  const updatedItem: ArTracker = {
    ...current,
    ...sanitized,
    updated_at: new Date().toISOString(),
  };

  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_trackers').update(sanitized).eq('id', id).select('id');
    confirmMutation(data, error, id);
  } else {
    trackers[index] = updatedItem;
    await writeLocalContent('ar_trackers', trackers);
  }
  return updatedItem;
}

export async function deleteArTracker(id: string): Promise<boolean> {
  const trackers = await getArTrackers();
  const nextTrackers = trackers.filter((t) => t.id !== id);
  if (nextTrackers.length === trackers.length) return false;

  if (isServerSupabaseConfigured()) {
    // The database foreign key cascades this delete atomically.
    const { data, error } = await serviceClient().from('ar_trackers').delete().eq('id', id).select('id');
    confirmMutation(data, error, id);
    return true;
  }

  await writeLocalContent('ar_trackers', nextTrackers);

  // Cascade delete associated objects
  const objects = await getArObjects();
  const remainingObjects = objects.filter((o) => o.tracker_id !== id);
  if (remainingObjects.length !== objects.length) {
    await writeLocalContent('ar_objects', remainingObjects);
  }

  return true;
}

// ============================================================================
// 3D / MEDIA OBJECT DATA OPERATIONS
// ============================================================================

export async function getArObjects(trackerId?: string): Promise<ArObject3D[]> {
  if (isServerSupabaseConfigured()) {
    let query = serviceClient().from('ar_objects').select('*');
    if (trackerId) query = query.eq('tracker_id', trackerId);
    const { data, error } = await query;
    if (error || !Array.isArray(data)) throw new ArError('Gagal mengambil objek AR.', 503);
    return data as ArObject3D[];
  }
  const objects = await readLocalContent<ArObject3D[]>('ar_objects', INITIAL_AR_OBJECTS);
  return trackerId ? objects.filter((o) => o.tracker_id === trackerId) : objects;
}

export async function getArObjectById(id: string): Promise<ArObject3D | null> {
  const objects = await getArObjects();
  return objects.find((o) => o.id === id) || null;
}

export async function createArObject(input: unknown): Promise<ArObject3D> {
  const sanitized = validateArObjectInput(input, false);

  // Ensure tracker exists
  const tracker = await getArTrackerById(sanitized.tracker_id!);
  if (!tracker) {
    throw new ArError(`Target tracker tidak ditemukan untuk ID '${sanitized.tracker_id}'.`, 404);
  }

  const objects = await getArObjects();
  const id = recordId(isRecord(input) ? input.id : undefined, 'ar-obj');
  if (objects.some((object) => object.id === id)) throw new ArError('ID objek sudah digunakan.', 409);
  const now = new Date().toISOString();
  const newObject: ArObject3D = {
    id,
    tracker_id: sanitized.tracker_id!,
    name: sanitized.name!,
    type: sanitized.type!,
    asset_url: sanitized.asset_url!,
    thumbnail_url: sanitized.thumbnail_url || '',
    scale: sanitized.scale ?? [1, 1, 1],
    position: sanitized.position ?? [0, 0, 0.05],
    rotation: sanitized.rotation ?? [0, 0, 0],
    auto_rotate: sanitized.auto_rotate ?? false,
    rotation_speed: sanitized.rotation_speed ?? 1.0,
    has_audio: sanitized.has_audio ?? true,
    audio_url: sanitized.audio_url || '',
    loop: sanitized.loop ?? true,
    is_active: sanitized.is_active ?? true,
    description: sanitized.description || '',
    created_at: now,
    updated_at: now,
  };

  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_objects').insert(newObject).select('id');
    confirmMutation(data, error, newObject.id);
  } else {
    await writeLocalContent('ar_objects', [...objects, newObject]);
  }
  return newObject;
}

export async function updateArObject(id: string, updates: unknown): Promise<ArObject3D | null> {
  const sanitized = validateArObjectInput(updates, true);

  if (sanitized.tracker_id) {
    const tracker = await getArTrackerById(sanitized.tracker_id);
    if (!tracker) {
      throw new ArError(`Target tracker tidak ditemukan untuk ID '${sanitized.tracker_id}'.`, 404);
    }
  }

  const objects = await getArObjects();
  const index = objects.findIndex((o) => o.id === id);
  if (index === -1) return null;

  const current = objects[index];
  validateArObjectInput({ ...current, ...sanitized });
  const updatedItem: ArObject3D = {
    ...current,
    ...sanitized,
    updated_at: new Date().toISOString(),
  };

  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_objects').update(sanitized).eq('id', id).select('id');
    confirmMutation(data, error, id);
  } else {
    objects[index] = updatedItem;
    await writeLocalContent('ar_objects', objects);
  }
  return updatedItem;
}

export async function deleteArObject(id: string): Promise<boolean> {
  const objects = await getArObjects();
  const nextObjects = objects.filter((o) => o.id !== id);
  if (nextObjects.length === objects.length) return false;

  if (isServerSupabaseConfigured()) {
    const { data, error } = await serviceClient().from('ar_objects').delete().eq('id', id).select('id');
    confirmMutation(data, error, id);
  } else {
    await writeLocalContent('ar_objects', nextObjects);
  }
  return true;
}

// ============================================================================
// AGGREGATED VIEWS & STATS
// ============================================================================

export async function getActiveArTargets(): Promise<ArTargetWithPayload[]> {
  const trackers = await getArTrackers();
  const activeTrackers = trackers.filter((t) => t.is_active);

  if (activeTrackers.length === 0) return [];

  const objects = await getArObjects();
  const activeObjects = objects.filter((o) => o.is_active);

  return activeTrackers.map((tracker) => ({
    ...tracker,
    objects: activeObjects.filter((o) => o.tracker_id === tracker.id),
  }));
}

export async function getArStats() {
  const trackers = await getArTrackers();
  const objects = await getArObjects();

  return {
    totalTrackers: trackers.length,
    activeTrackers: trackers.filter((t) => t.is_active).length,
    totalObjects: objects.length,
    activeObjects: objects.filter((o) => o.is_active).length,
    videoObjects: objects.filter((o) => o.type === 'video').length,
    modelObjects: objects.filter((o) => o.type === '3d_model').length,
    meshObjects: objects.filter((o) => o.type === 'interactive_mesh').length,
  };
}
