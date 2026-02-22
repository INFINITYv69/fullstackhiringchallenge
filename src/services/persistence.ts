/**
 * Persistence Service
 *
 * Wraps localStorage with a Promise-based interface so the call-sites are
 * identical regardless of whether the backend is localStorage, IndexedDB,
 * or a real REST API in the future.
 */

const STORAGE_KEY = 'lexical-editor-state';

export const persistenceService = {
  async saveDocument(json: string): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, json);
    } catch (err) {
      // QuotaExceededError or similar storage failure
      throw new Error(`Failed to save document: ${err}`);
    }
  },

  async loadDocument(): Promise<string | null> {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      throw new Error(`Failed to load document: ${err}`);
    }
  },

  async clearDocument(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      throw new Error(`Failed to clear document: ${err}`);
    }
  },
};
