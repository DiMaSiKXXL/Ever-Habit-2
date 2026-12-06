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
 * Полностью перезаписывает базу данных данными из бэкапа.
 * @param {Array} habits
 * @param {Array} marks
 * @returns {Promise<void>}
 */
function overwriteDatabase(habits, marks) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      // Одна транзакция сразу на оба store
      const tx = db.transaction([STORE_NAME, MARKS_STORE_NAME], "readwrite");
      const habitsStore = tx.objectStore(STORE_NAME);
      const marksStore = tx.objectStore(MARKS_STORE_NAME);

      // 1. Очищаем старые данные
      habitsStore.clear();
      marksStore.clear();

      // 2. Записываем новые привычки (сохраняем их оригинальные id)
      habits.forEach((habit) => {
        const record = {
          name: habit.name ?? "",
          description: habit.description ?? "",
          createdAt: habit.createdAt ?? Date.now(),
        };
        
        // Возвращаем оригинальный id из файла, чтобы отметки не сломались
        if (typeof habit.id === "number") {
          record.id = habit.id;
        }

        habitsStore.add(record);
      });

      // 3. Записываем новые отметки (id привычек уже совпадают с файлом)
      marks.forEach((mark) => {
        if (!mark || typeof mark.date !== "string") return;
        
        const habitIds = Array.isArray(mark.habitIds) ? mark.habitIds : [];
        
        // Пропускаем пустые отметки
        if (habitIds.length === 0) return;
        
        marksStore.put({ date: mark.date, habitIds });
      });

      // Ждем полного завершения транзакции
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
 * Полностью перерисовывает список привычек в DOM.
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
 * Импортирует привычки и отметки из выбранного JSON-файла:
 * 1) читает файл,
 * 2) полностью перезаписывает IndexedDB (очищает старые данные),
 * 3) перерисовывает DOM и применяет отметки.
 */
export async function importHabits() {
  const data = await pickJsonFile();
  if (!data) return;

  const habits = Array.isArray(data) ? data : data.habits;
  const marks = Array.isArray(data?.marks) ? data.marks : [];

  if (!Array.isArray(habits)) {
    alert("Файл не содержит массива привычек.");
    return;
  }

  try {
    await overwriteDatabase(habits, marks);
    renderHabits(habits);
    
    // applyAllMarks читает данные уже из обновленной базы
    applyAllMarks();
    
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