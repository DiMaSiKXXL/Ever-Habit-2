import { openDB, STORE_NAME, MARKS_STORE_NAME } from "./db.js";
import { addHabitToDOM, workArea, uploadMarksToHabit } from "./add-habit-to-dom.js";
import { applyAllMarks } from "./mark-habit.js";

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
 * Записывает привычки и возвращает карту oldId → newId.
 * Если у привычки не было id — oldId будет null (сопоставлять нечего).
 * @param {Array} habits
 * @returns {Promise<Map<number|null, number>>}
 */
function putHabits(habits) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const idMap = new Map();

      habits.forEach((habit) => {
        const record = {
          name: habit.name ?? "",
          description: habit.description ?? "",
          createdAt: habit.createdAt ?? Date.now(),
        };
        const oldId = typeof habit.id === "number" ? habit.id : null;
        if (oldId !== null) record.id = oldId;

        const request = store.put(record);
        request.onsuccess = () => {
          idMap.set(oldId, request.result);
        };
      });

      tx.oncomplete = () => {
        db.close();
        resolve(idMap);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  });
}

/**
 * Записывает отметки в IndexedDB с пересопоставлением id привычек.
 * @param {Array<{date:string, habitIds:number[]}>} marks
 * @param {Map<number|null, number>} idMap
 * @returns {Promise<void>}
 */
function putMarks(marks, idMap) {
  if (!Array.isArray(marks) || marks.length === 0) return Promise.resolve();

  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MARKS_STORE_NAME, "readwrite");
      const store = tx.objectStore(MARKS_STORE_NAME);

      marks.forEach((mark) => {
        if (!mark || typeof mark.date !== "string") return;
        const rawIds = Array.isArray(mark.habitIds) ? mark.habitIds : [];

        // Пересопоставляем старые id → новые.
        // Если oldId не было в файле (null) — таких записей в marks быть не должно,
        // но на всякий случай отбрасываем.
        const mappedIds = rawIds
          .map((oldId) => idMap.get(oldId))
          .filter((v) => typeof v === "number");

        store.put({ date: mark.date, habitIds: mappedIds });
      });

      tx.oncomplete = () => {
        db.close();
        resolve();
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
  const marks = Array.isArray(data?.marks) ? data.marks : [];   // ← старый формат → []
  if (!Array.isArray(habits)) {
    alert("Файл не содержит массива привычек.");
    return;
  }

  try {
    const idMap = await putHabits(habits);
    await putMarks(marks, idMap);
    renderHabits(habits);
    applyAllMarks();                                          // ← подсветка сразу
    alert(`Импортировано привычек: ${habits.length}, отметок: ${marks.length}`);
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