import { workArea } from "./add-habit-to-dom.js";

const palette = document.getElementById("color-palette");
const customInput = document.getElementById("custom-color-input");
let activeHabitId = null;

function closePalette() {
  palette.style.display = "none";
  activeHabitId = null;
}

function togglePalette(button) {
  const isOpen = palette.style.display === "grid";
  if (isOpen) {
    closePalette();
    return;
  }
  openPalette(button);
}

function openPalette(button) {
  const habitEl = button.closest(".habit");
  if (!habitEl) return;

  activeHabitId = habitEl.dataset.id;
  const rect = button.getBoundingClientRect();

  palette.style.display = "grid";
  palette.style.top = `${rect.bottom + window.scrollY + 8}px`;
  palette.style.left = `${rect.right + window.scrollX - palette.offsetWidth}px`;
}

function applyColorToHabit(colorValue) {
  if (!activeHabitId) return;
  const habitEl = document.querySelector(`.habit[data-id="${activeHabitId}"]`);

  if (habitEl) {
    habitEl.style.setProperty("--habit-color", colorValue);
    const center = habitEl.querySelector(".color-btn__center");
    if (center) center.style.backgroundColor = colorValue;
  }
}

export function initColorPicker() {
  // 1. Клик по кнопке-вызывателю
  workArea.addEventListener("click", (event) => {
    const colorBtn = event.target.closest(".color-btn");
    if (colorBtn) togglePalette(colorBtn);
  });

  // 2. Клик по готовому цвету в палитре
  palette.addEventListener("click", (event) => {
    const swatch = event.target.closest(".color-palette__swatch");
    if (!swatch) return;

    applyColorToHabit(`var(${swatch.dataset.color})`);
    closePalette();
  });

  // 3. Выбор кастомного цвета
  customInput.addEventListener("input", (event) => {
    applyColorToHabit(event.target.value);
  });

  // 4. Клик вне палитры
  document.addEventListener("click", (event) => {
    if (palette.style.display !== "grid") return;

    const isInside = palette.contains(event.target);
    const isButton = event.target.closest(".color-btn");

    if (!isInside && !isButton) closePalette();
  });
}
