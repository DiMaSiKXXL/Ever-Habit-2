import { workArea } from "@/js/entities/habit/ui/add-habit-to-dom.js";

const palette = document.getElementById("color-palette");
const customInput = document.getElementById("custom-color-input");
let activeHabitId = null;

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

  // Сначала показываем палитру, чтобы узнать её реальную высоту
  palette.style.display = "grid";
  palette.style.top = "0px"; // Сбрасываем, чтобы не мешало замерам

  const paletteHeight = palette.offsetHeight;
  const windowHeight = window.innerHeight;
  const spaceBelow = windowHeight - rect.bottom;

  // Вычисляем позицию по вертикали
  let topPosition;
  if (spaceBelow < paletteHeight + 16) {
    // Если снизу места нет, открываем над кнопкой
    topPosition = rect.top + window.scrollY - paletteHeight - 8;
  } else {
    // Если снизу места достаточно, открываем под кнопкой
    topPosition = rect.bottom + window.scrollY + 8;
  }

  // Вычисляем позицию по горизонтали (чтобы не вылезло за левый край)
  let leftPosition = rect.right + window.scrollX - palette.offsetWidth;
  if (leftPosition < 8) {
    leftPosition = 8; // Отступ от левого края экрана
  }

  palette.style.top = `${topPosition}px`;
  palette.style.left = `${leftPosition}px`;
}

function closePalette() {
  palette.style.display = "none";
  activeHabitId = null;
}

function applyColorToHabit(colorValue) {
  if (!activeHabitId) return;
  const habitEl = document.querySelector(`.habit[data-id="${activeHabitId}"]`);

  if (habitEl) {
    habitEl.style.setProperty("--habit-color", colorValue);
  }
}

export function initColorPicker() {
  // 1. Клик по кнопке-вызывателю
  workArea.addEventListener("click", (event) => {
    const colorBtn = event.target.closest(".color-btn");
    if (colorBtn) togglePalette(colorBtn);
  });

  // 2. Клик по готовому цвету
  palette.addEventListener("click", (event) => {
    const swatch = event.target.closest(".color-palette__swatch");
    if (!swatch || swatch.classList.contains("color-palette__swatch_custom"))
      return;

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
