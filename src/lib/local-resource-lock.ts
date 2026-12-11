const resourceQueues = new Map<string, Promise<unknown>>();

/**
 * Menjalankan operasi baca-ubah-tulis lokal secara berurutan per resource
 * agar mutasi konkuren di proses yang sama tidak saling menimpa.
 */
export async function withLocalResourceLock<T>(resource: string, fn: () => Promise<T>): Promise<T> {
  const previous = resourceQueues.get(resource) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current, () => current);
  resourceQueues.set(resource, tail);

  await previous.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (resourceQueues.get(resource) === tail) {
      resourceQueues.delete(resource);
    }
  }
}
