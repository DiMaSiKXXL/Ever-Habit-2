import { openDB, STORE_NAME } from "./db.js";
import { addHabitToDOM, workArea, uploadMarksToHabit } from "./add-habit-to-dom.js";

/**
 * Открывает файловый диалог и читает выбранный JSON.
 * @returns {Promise<object|null>}
 */
function pickJsonFile() {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";

    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          resolve(JSON.parse(reader.result));
        } catch (e) {
          console.error("Некорректный JSON:", e);
          resolve(null);
        }
      };
      reader.onerror = () => resolve(null);
      reader.readAsText(file);
    });

    input.click();
  });
}

/**
 * Записывает массив привычек в IndexedDB.
 * Использует put, чтобы при совпадении id запись перезаписывалась,
 * а при отсутствии id — создавалась новая.
 * @param {Array} habits
 * @returns {Promise<Array>} массив id сохранённых записей
 */
function putHabits(habits) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const ids = [];

      habits.forEach((habit) => {
        // Оставляем только поля, которые нас интересуют
        const record = {
          name: habit.name ?? "",
          description: habit.description ?? "",
          createdAt: habit.createdAt ?? Date.now(),
        };
        // Если id есть — сохраняем его, чтобы не создавать дубликаты
        if (typeof habit.id === "number") {
          record.id = habit.id;
        }

        const request = store.put(record);
        request.onsuccess = () => ids.push(request.result);
      });

      tx.oncomplete = () => {
        db.close();
        resolve(ids);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  });
}

/**
 * Полностью перерисовывает список привычек в DOM из массива.
 * @param {Array} habits
 */
function renderHabits(habits) {
  workArea.innerHTML = "";
  habits.forEach((habit) => {
    const habitEl = addHabitToDOM(
      workArea,
      habit.name,
      habit.description,
      habit.id ?? null,
    );
    uploadMarksToHabit(habitEl);
  });
}

/**
 * Импортирует привычки из выбранного JSON-файла:
 * 1) читает файл,
 * 2) пишет в IndexedDB,
 * 3) перерисовывает DOM.
 */
export async function importHabits() {
  const data = await pickJsonFile();
  if (!data) return;

  const habits = Array.isArray(data) ? data : data.habits;
  if (!Array.isArray(habits)) {
    alert("Файл не содержит массива привычек.");
    return;
  }

  try {
    await putHabits(habits);
    renderHabits(habits);
    alert(`Импортировано привычек: ${habits.length}`);
  } catch (err) {
    console.error("Ошибка импорта привычек:", err);
    alert("Не удалось импортировать данные.");
  }
}

/**
 * Вешает обработчик на кнопку импорта.
 */
export function initImport() {
  const importBtn = document.getElementById("import-btn");
  if (!importBtn) return;

  importBtn.addEventListener("click", () => {
    importHabits().catch((err) => {
      console.error("Ошибка импорта привычек:", err);
      alert("Не удалось импортировать данные.");
    });
  });
}