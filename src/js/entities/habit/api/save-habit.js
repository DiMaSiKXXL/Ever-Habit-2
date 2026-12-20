import { openDB, STORE_NAME } from "@/js/shared/db/db.js";

export function saveHabit(habit) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const request = store.add({
        name: habit.name,
        description: habit.description,
        color: habit.color || "",
        createdAt: Date.now(),
      });

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  });
}
