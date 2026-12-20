import {
  workArea,
  uploadMarksToHabit,
  updateHabitMonthDisplay,
} from "@/js/entities/habit/ui/add-habit-to-dom.js";
import { applyAllMarks } from "@/js/entities/mark/ui/mark-habit.js";

export function initMonthPicker() {
  // 1. Открываем нативный пикер при клике
  workArea.addEventListener("click", (event) => {
    const pickerInput = event.target.closest(".month-picker-input");
    if (!pickerInput) return;

    try {
      pickerInput.showPicker();
    } catch (e) {
      console.warn("Браузер не поддерживает showPicker()");
    }
  });

  // 2. Обрабатываем выбор месяца
  workArea.addEventListener("change", (event) => {
    const pickerInput = event.target.closest(".month-picker-input");
    if (!pickerInput || !pickerInput.value) return;

    const habitEl = pickerInput.closest(".habit");
    if (!habitEl) return;

    // Сохраняем новую дату в привычку
    habitEl.dataset.viewDate = pickerInput.value;

    // Обновляем только эту привычку
    updateHabitMonthDisplay(habitEl);
    uploadMarksToHabit(habitEl);

    // Перекрашиваем отметки
    applyAllMarks();
  });
}
