import { openDB, STORE_NAME, MARKS_STORE_NAME } from "./db.js";

/**
 * Читает все привычки из IndexedDB.
 * @returns {Promise<Array>}
 */
function getAllHabits() {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  });
}

/**
 * Читает все записи об отметках из IndexedDB.
 * @returns {Promise<Array<{date:string, habitIds:number[]}>>}
 */
function getAllMarks() {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MARKS_STORE_NAME, "readonly");
      const store = tx.objectStore(MARKS_STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const all = request.result;
        const filtered = all.filter(
          (m) => Array.isArray(m.habitIds) && m.habitIds.length > 0
        );
        resolve(filtered);
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
  });
}

/**
 * Скачивает JSON-файл со всеми привычками и отметками.
 */
export async function exportHabits() {
  const [habits, marks] = await Promise.all([getAllHabits(), getAllMarks()]);

  const data = {
    version: 2,
    exportedAt: new Date().toISOString(),
    habits,
    marks,
  };

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `habits-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

/**
 * Вешает обработчик на кнопку экспорта.
 */
export function initExport() {
  const exportBtn = document.getElementById("export-btn");
  if (!exportBtn) return;

  exportBtn.addEventListener("click", () => {
    exportHabits().catch((err) => {
      console.error("Ошибка экспорта привычек:", err);
      alert("Не удалось экспортировать данные.");
    });
  });
}