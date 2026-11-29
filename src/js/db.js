export const DB_NAME = "habits-db";
export const DB_VERSION = 2;
export const STORE_NAME = "habits";
export const MARKS_STORE_NAME = "marks";

export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: "id",
          autoIncrement: true,
        });
      }

      if (!db.objectStoreNames.contains(MARKS_STORE_NAME)) {
        db.createObjectStore(MARKS_STORE_NAME, {
          keyPath: "date",
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}