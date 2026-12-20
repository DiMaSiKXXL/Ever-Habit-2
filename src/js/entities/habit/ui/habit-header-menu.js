import { workArea } from "@/js/entities/habit/ui/add-habit-to-dom.js";

export function initHabitHeaderMenu() {
  workArea.addEventListener("contextmenu", (event) => {
    const header = event.target.closest(".habit__header");
    if (!header) return; // ПКМ не по шапке привычки — пусть работает как обычно

    event.preventDefault();
    header.classList.toggle("active");
  });
}

document.addEventListener("click", (event) => {
  if (!event.target.closest(".habit__header.active")) {
    document
      .querySelectorAll(".habit__header.active")
      .forEach((h) => h.classList.remove("active"));
  }
});
