/** Async key-value persistence. IndexedDB on web; swap for Capacitor Preferences / cloud later. */
export interface StorageProvider {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
}

export class MemoryStorage implements StorageProvider {
  private readonly data = new Map<string, unknown>();
  async get(key: string): Promise<unknown> {
    return structuredClone(this.data.get(key));
  }
  async set(key: string, value: unknown): Promise<void> {
    this.data.set(key, structuredClone(value));
  }
}

export class IndexedDBStorage implements StorageProvider {
  private db?: Promise<IDBDatabase>;

  constructor(
    private readonly dbName = 'three-kingdoms-survivors',
    private readonly store = 'kv',
  ) {}

  private open(): Promise<IDBDatabase> {
    return (this.db ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(this.dbName, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(this.store);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }));
  }

  private async tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const req = run(db.transaction(this.store, mode).objectStore(this.store));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  get(key: string): Promise<unknown> {
    return this.tx('readonly', (s) => s.get(key));
  }

  async set(key: string, value: unknown): Promise<void> {
    await this.tx('readwrite', (s) => s.put(value, key));
  }
}

/** IndexedDB when available (it is missing in some private modes), else in-memory. */
export function createStorage(): StorageProvider {
  return typeof indexedDB !== 'undefined' ? new IndexedDBStorage() : new MemoryStorage();
}
