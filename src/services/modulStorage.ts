import type { ModulAjarContent, ModulInputData, SavedModulRecord } from '../types/modul';

/**
 * Repository contract designed so local storage can be swapped seamlessly
 * with an authenticated backend database (e.g. Cloud SQL / Firestore) later.
 */
export interface ModulRepository {
  list(): Promise<SavedModulRecord[]>;
  getById(id: string): Promise<SavedModulRecord | null>;
  save(record: SavedModulRecord): Promise<SavedModulRecord>;
  duplicate(id: string): Promise<SavedModulRecord | null>;
  remove(id: string): Promise<void>;
}

const STORAGE_KEY = 'maskumambang_modul_ajar_v1';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `mod_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isValidModulRecord(item: unknown): item is SavedModulRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<SavedModulRecord>;
  return Boolean(
    r.id &&
      r.input &&
      r.content &&
      r.content.informasiUmum &&
      r.content.informasiUmum.identitasModul &&
      r.content.komponenInti &&
      r.content.lampiran
  );
}

function readAllFromStorage(): SavedModulRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidModulRecord);
  } catch {
    return [];
  }
}

function writeAllToStorage(records: SavedModulRecord[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export class LocalModulRepository implements ModulRepository {
  async list(): Promise<SavedModulRecord[]> {
    const items = readAllFromStorage();
    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getById(id: string): Promise<SavedModulRecord | null> {
    const items = readAllFromStorage();
    return items.find((item) => item.id === id) ?? null;
  }

  async save(record: SavedModulRecord): Promise<SavedModulRecord> {
    if (!isValidModulRecord(record)) {
      throw new Error('Data modul ajar tidak lengkap dan tidak dapat disimpan.');
    }
    const items = readAllFromStorage();
    const now = new Date().toISOString();
    const nextRecord: SavedModulRecord = {
      ...record,
      updatedAt: now,
      createdAt: record.createdAt || now,
    };
    const index = items.findIndex((item) => item.id === nextRecord.id);
    if (index >= 0) {
      items[index] = nextRecord;
    } else {
      items.unshift(nextRecord);
    }
    writeAllToStorage(items);
    return nextRecord;
  }

  async duplicate(id: string): Promise<SavedModulRecord | null> {
    const original = await this.getById(id);
    if (!original) return null;
    const now = new Date().toISOString();
    const copyTopik = `${original.input.topikMateri} (Salinan)`;
    const duplicated: SavedModulRecord = {
      id: generateId(),
      createdAt: now,
      updatedAt: now,
      input: {
        ...original.input,
        topikMateri: copyTopik,
      },
      content: {
        ...original.content,
        informasiUmum: {
          ...original.content.informasiUmum,
          identitasModul: {
            ...original.content.informasiUmum.identitasModul,
            topikMateri: copyTopik,
          },
        },
      },
    };
    const items = readAllFromStorage();
    items.unshift(duplicated);
    writeAllToStorage(items);
    return duplicated;
  }

  async remove(id: string): Promise<void> {
    const items = readAllFromStorage().filter((item) => item.id !== id);
    writeAllToStorage(items);
  }
}

export const modulRepository: ModulRepository = new LocalModulRepository();

export function createNewRecord(
  input: ModulInputData,
  content: ModulAjarContent
): SavedModulRecord {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    input,
    content,
  };
}
