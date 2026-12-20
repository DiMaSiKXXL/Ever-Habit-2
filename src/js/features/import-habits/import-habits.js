import { openDB, STORE_NAME, MARKS_STORE_NAME } from "@/js/shared/db/db.js";
import {
  addHabitToDOM,
  workArea,
  uploadMarksToHabit,
} from "@/js/entities/habit/ui/add-habit-to-dom.js";
import { applyAllMarks } from "@/js/entities/mark/ui/mark-habit.js";
import { adaptHabitKitData } from "@/js/features/import-habits/habitkit-adapter.js";
import { showToast } from "@/js/shared/ui/toast.js";

let importDialog = document.getElementById("import-dialog");
let dropZone = document.getElementById("drop-zone");
let fileInput = document.getElementById("import-file-input");
let selectFileBtn = document.getElementById("select-file-btn");
let cancelImportBtn = document.getElementById("cancel-import-btn");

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
      habit.color ?? "",
    );
    uploadMarksToHabit(habitEl);
  });
}

/**
 * Обрабатывает прочитанный JSON файл, определяет его формат
 * и сохраняет данные в базу.
 * @param {Object} data
 */
async function processImportedData(data) {
  let habits, marks;

  // Определяем формат: наше приложение или HabitKit
  if (data.version === 2 && Array.isArray(data.marks)) {
    // Наш формат
    habits = Array.isArray(data.habits) ? data.habits : [];
    marks = data.marks;
  } else if (Array.isArray(data.completions)) {
    // Формат HabitKit
    console.log("Обнаружен формат HabitKit, конвертируем...");
    const adapted = adaptHabitKitData(data);
    if (!adapted) throw new Error("Не удалось распознать данные HabitKit");
    habits = adapted.habits;
    marks = adapted.marks;
  } else {
    throw new Error(
      "Неизвестный формат файла. Ожидается бэкап Ever Habit или HabitKit.",
    );
  }

  if (habits.length === 0) {
    throw new Error("Файл не содержит активных привычек для импорта.");
  }

  // Перезаписываем базу
  await overwriteDatabase(habits, marks);
  renderHabits(habits);
  applyAllMarks();

  showToast(`Успешно импортировано привычек: ${habits.length}`);
}

/**
 * Читает файл и передает его на обработку.
 * @param {File} file
 */
function handleFile(file) {
  if (!file || !file.name.endsWith(".json")) {
    alert("Пожалуйста, выберите JSON файл.");
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      await processImportedData(data);
      importDialog.close();
    } catch (err) {
      console.error("Ошибка импорта:", err);
      alert("Ошибка импорта: " + err.message);
    }
  };
  reader.readAsText(file);
}

/**
 * Вешает обработчики на кнопки и зону Drag & Drop.
 */
export function initImport() {
  const importBtn = document.getElementById("import-btn");
  if (!importBtn) return;

  // Открытие диалога
  importBtn.addEventListener("click", () => {
    importDialog.showModal();
  });

  // Закрытие диалога по кнопке "Отмена"
  cancelImportBtn.addEventListener("click", () => {
    importDialog.close();
  });

  // Клик по кнопке "Выбрать файл"
  selectFileBtn.addEventListener("click", () => {
    fileInput.click();
  });

  // Выбор файла через стандартный проводник
  fileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
    fileInput.value = ""; // Сбрасываем input, чтобы можно было выбрать тот же файл снова
  });

  // Drag & Drop: подсветка при наведении
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("drop-zone--dragover");
  });

  // Drag & Drop: убираем подсветку
  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("drop-zone--dragover");
  });

  // Drag & Drop: обработка броска файла
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drop-zone--dragover");

    if (e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  });
}
