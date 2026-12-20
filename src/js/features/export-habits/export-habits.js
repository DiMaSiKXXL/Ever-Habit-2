import { openDB, STORE_NAME, MARKS_STORE_NAME } from "@/js/shared/db/db.js";
import { showToast } from "@/js/shared/ui/toast.js";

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
          (m) => Array.isArray(m.habitIds) && m.habitIds.length > 0,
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
 * Использует File System Access API (с выбором имени и папки),
 * если браузер его поддерживает. Иначе — обычное скачивание.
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
  const defaultFilename = `habits-export-${new Date().toISOString().slice(0, 10)}.json`;

  // Проверяем, поддерживает ли браузер современное API
  if ("showSaveFilePicker" in window) {
    try {
      // Открываем проводник с дефолтным именем файла
      const handle = await window.showSaveFilePicker({
        suggestedName: defaultFilename,
        types: [
          {
            description: "JSON файлы",
            accept: { "application/json": [".json"] },
          },
        ],
      });

      // Создаем поток записи и пишем туда JSON
      const writable = await handle.createWritable();
      await writable.write(json);
      await writable.close();

      showToast("Данные успешно экспортированы");
      return;
    } catch (err) {
      // Если пользователь нажал "Отмена" в диалоге выбора файла,
      // просто прерываем сохранение без ошибки.
      if (err.name === "AbortError") return;

      // Если произошла другая ошибка — падаем в fallback ниже
      console.warn(
        "Не удалось сохранить через File System API, используем fallback",
        err,
      );
    }
  }

  // FALLBACK: Старый способ через Blob и тег <a> (для Firefox/Safari)
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = defaultFilename;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
  showToast("Данные успешно экспортированы");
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
