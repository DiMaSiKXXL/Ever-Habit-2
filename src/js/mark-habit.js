import { workArea } from "./add-habit-to-dom.js";
import { toggleMark, getAllMarks, formatDate, getTodayDayNumber } from "./marks.js";

function getTodayCell(habitEl) {
  const day = getTodayDayNumber();
  return habitEl.querySelector(`.body__cell[data-day="${day}"]`);
}

export function initMark() {
  workArea.addEventListener("click", (event) => {
    const markBtn = event.target.closest(".mark-btn");
    if (!markBtn) return;

    const habitEl = markBtn.closest(".habit");
    if (!habitEl) return;

    const id = Number(habitEl.dataset.id);
    if (!Number.isFinite(id)) {
      console.warn("У привычки нет data-id, отметить нельзя");
      return;
    }

    toggleMark(id)
      .then(({ marked }) => {
        markBtn.classList.toggle("is-marked", marked);
        const cell = getTodayCell(habitEl);
        if (cell) cell.classList.toggle("is-marked", marked);
      })
      .catch((err) => {
        console.error("Не удалось сохранить отметку:", err);
        alert("Не удалось сохранить отметку.");
      });
  });
}

/**
 * Подсвечивает в DOM все отмеченные дни для всех привычек.
 * Кнопку .mark-btn подсвечивает только если отмечен сегодняшний день.
 */
export function applyAllMarks() {
  const today = formatDate();
  const todayDay = getTodayDayNumber();

  getAllMarks()
    .then((records) => {
      // Собираем индексы: habitId → Set<day>
      const byHabit = new Map();
      for (const rec of records) {
        if (!rec || typeof rec.date !== "string") continue;
        const day = Number(rec.date.slice(8, 10));
        if (!Number.isFinite(day) || day < 1 || day > 31) continue;

        for (const habitId of rec.habitIds ?? []) {
          if (!byHabit.has(habitId)) byHabit.set(habitId, new Set());
          byHabit.get(habitId).add(day);
        }
      }

      // Пробегаем по DOM и ставим классы
      workArea.querySelectorAll(".habit").forEach((habitEl) => {
        const id = Number(habitEl.dataset.id);
        if (!Number.isFinite(id)) return;

        const days = byHabit.get(id);
        if (!days) return;

        days.forEach((day) => {
          habitEl
            .querySelector(`.body__cell[data-day="${day}"]`)
            ?.classList.add("is-marked");
        });

        if (days.has(todayDay)) {
          habitEl.querySelector(".mark-btn")?.classList.add("is-marked");
        }
      });
    })
    .catch((err) => {
      console.error("Не удалось загрузить отметки:", err);
    });
}