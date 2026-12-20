import { workArea } from "@/js/entities/habit/ui/add-habit-to-dom.js";
import {
  toggleMark,
  getAllMarks,
  formatDate,
  getTodayDayNumber,
} from "@/js/entities/mark/api/marks.js";

export function initMark() {
  workArea.addEventListener("click", (event) => {
    const markBtn = event.target.closest(".mark-btn");
    if (!markBtn) return;

    const habitEl = markBtn.closest(".habit");
    if (!habitEl) return;

    const id = Number(habitEl.dataset.id);
    if (!Number.isFinite(id)) return;

    // toggleMark ставит/снимает отметку за сегодня
    toggleMark(id)
      .then(() => {
        // После изменения в БД перерисовываем ВСЕ отметки,
        // чтобы обновить не только кнопку, но и ячейку дня
        applyAllMarks();
      })
      .catch((err) => {
        console.error("Ошибка при отметке:", err);
      });
  });
}

export function applyAllMarks() {
  const todayStr = formatDate();
  const todayDay = getTodayDayNumber();

  getAllMarks()
    .then((records) => {
      const byHabit = new Map();
      for (const rec of records) {
        if (!rec || typeof rec.date !== "string") continue;
        for (const habitId of rec.habitIds ?? []) {
          if (!byHabit.has(habitId)) byHabit.set(habitId, new Set());
          byHabit.get(habitId).add(rec.date);
        }
      }

      workArea.querySelectorAll(".habit").forEach((habitEl) => {
        const id = Number(habitEl.dataset.id);
        if (!Number.isFinite(id)) return;

        const viewDateStr = habitEl.dataset.viewDate; // "2026-10"

        // 1. Очищаем старые отметки
        habitEl
          .querySelectorAll(".body__cell")
          .forEach((cell) => cell.classList.remove("is-marked"));
        habitEl.querySelector(".mark-btn")?.classList.remove("is-marked");

        const markedDates = byHabit.get(id);
        if (!markedDates) return;

        // 2. Красим ячейки за просматриваемый месяц
        markedDates.forEach((dateStr) => {
          if (dateStr.startsWith(viewDateStr)) {
            const day = Number(dateStr.slice(8, 10));
            habitEl
              .querySelector(`.body__cell[data-day="${day}"]`)
              ?.classList.add("is-marked");
          }
        });

        // 3. Красим кнопку, только если смотрим текущий месяц и сегодняшний день отмечен
        const currentMonthStr = todayStr.slice(0, 7);
        if (viewDateStr === currentMonthStr && markedDates.has(todayStr)) {
          habitEl.querySelector(".mark-btn")?.classList.add("is-marked");
        }
      });
    })
    .catch((err) => console.error("Ошибка при загрузке отметок:", err));
}
