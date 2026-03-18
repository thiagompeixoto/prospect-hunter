import type { IStorage } from './interface';
import { LocalStorage } from './local-storage';
import { BlobStorage } from './blob-storage';

export type { IStorage, LeadsFile } from './interface';
export { LocalStorage } from './local-storage';
export { BlobStorage } from './blob-storage';

export function createStorage(): IStorage {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return new BlobStorage();
  }
  return new LocalStorage();
}
