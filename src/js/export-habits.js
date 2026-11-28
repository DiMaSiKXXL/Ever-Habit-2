
import { openDB, STORE_NAME } from "./db.js";

/**
 * Читает все привычки из IndexedDB и отдаёт их массивом.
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
 * Скачивает JSON-файл со всеми привычками.
 */
export async function exportHabits() {
  const habits = await getAllHabits();

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits,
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