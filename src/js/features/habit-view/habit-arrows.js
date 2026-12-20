import {
  workArea,
  uploadMarksToHabit,
  updateHabitMonthDisplay,
} from "@/js/entities/habit/ui/add-habit-to-dom.js";
import { applyAllMarks } from "@/js/entities/mark/ui/mark-habit.js";

export function initHabitArrows() {
  workArea.addEventListener("click", (event) => {
    const arrow = event.target.closest(".habit__arrow");
    if (!arrow) return;

    const habitEl = arrow.closest(".habit");
    if (!habitEl) return;

    const direction = arrow.classList.contains("habit__arrow_left") ? -1 : 1;
    const dateStr = habitEl.dataset.viewDate;
    const [year, month] = dateStr.split("-").map(Number);

    // Создаем дату на 1-е число месяца и меняем месяц
    const newDate = new Date(year, month - 1 + direction, 1);
    const newDateStr = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, "0")}`;

    // Сохраняем новую дату в привычку
    habitEl.dataset.viewDate = newDateStr;

    // ВАЖНО: Обновляем value у скрытого инпута
    const pickerInput = habitEl.querySelector(".month-picker-input");
    if (pickerInput) {
      pickerInput.value = newDateStr;
    }

    // Обновляем только эту привычку
    updateHabitMonthDisplay(habitEl);
    uploadMarksToHabit(habitEl);

    // Перекрашиваем отметки
    applyAllMarks();
  });
}
