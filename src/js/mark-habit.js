import { workArea } from "./add-habit-to-dom.js";
import { toggleMark, getAllMarks, formatDate, getTodayDayNumber } from "./marks.js";

export function initMark() {
  // Без изменений
  workArea.addEventListener("click", (event) => {
    const markBtn = event.target.closest(".mark-btn");
    if (!markBtn) return;
    const habitEl = markBtn.closest(".habit");
    if (!habitEl) return;
    const id = Number(habitEl.dataset.id);
    if (!Number.isFinite(id)) return;

    // ВАЖНО: при клике на "выполнено" мы всегда ставим отметку на СЕГОДНЯШНИЙ реальный день, 
    // независимо от того, какой месяц открыт в календаре.
    toggleMark(id)
      .then(({ marked }) => {
        markBtn.classList.toggle("is-marked", marked);
        // Нам нужно обновить сетку, чтобы подсветилась сегодняшняя ячейка (если смотрим этот месяц)
        // Для простоты можно просто вызвать applyAllMarks()
        // Но чтобы не импортировать applyAllMarks в этот же файл, лучше сделать это в событии.
      });
  });
}

export function applyAllMarks() {
  const todayStr = formatDate(); // yyyy-mm-dd
  const todayDay = getTodayDayNumber();

  getAllMarks().then((records) => {
    // Собираем индекс всех отметок: habitId -> Set<"2026-10-11", ...>
    const byHabit = new Map();
    for (const rec of records) {
      if (!rec || typeof rec.date !== "string") continue;
      for (const habitId of rec.habitIds ?? []) {
        if (!byHabit.has(habitId)) byHabit.set(habitId, new Set());
        byHabit.get(habitId).add(rec.date);
      }
    }

    // Проходим по всем привычкам на странице
    workArea.querySelectorAll(".habit").forEach((habitEl) => {
      const id = Number(habitEl.dataset.id);
      if (!Number.isFinite(id)) return;

      // Узнаем, какой месяц сейчас открыт у ЭТОЙ привычки
      const viewDateStr = habitEl.dataset.viewDate; // "2026-10"
      
      // Очищаем старые отметки
      habitEl.querySelectorAll(".body__cell").forEach(cell => cell.classList.remove("is-marked"));
      habitEl.querySelector(".mark-btn")?.classList.remove("is-marked");

      const markedDates = byHabit.get(id);
      if (!markedDates) return;

      // Проходим по всем датам, когда эта привычка была отмечена
      markedDates.forEach(dateStr => {
        // Если дата относится к открытому месяцу — подсвечиваем ячейку
        if (dateStr.startsWith(viewDateStr)) {
          const day = Number(dateStr.slice(8, 10));
          habitEl.querySelector(`.body__cell[data-day="${day}"]`)?.classList.add("is-marked");
        }
      });

      // Кнопку "выполнено" светим, только если сегодняшний день отмечен 
      // И мы смотрим именно сегодняшний месяц
      const currentMonthStr = todayStr.slice(0, 7);
      if (viewDateStr === currentMonthStr && markedDates.has(todayStr)) {
        habitEl.querySelector(".mark-btn")?.classList.add("is-marked");
      }
    });
  }).catch(err => console.error("Ошибка при загрузке отметок:", err));
}