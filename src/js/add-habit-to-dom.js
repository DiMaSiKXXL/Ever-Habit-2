import { getMonthName } from "./state.js";

export let workArea = document.querySelector(".main");

export function addHabitToDOM(
  container,
  name,
  description,
  id = null,
  color = "",
) {
  const temp = document.createElement("div");

  // По умолчанию каждая новая привычка открывается на текущем реальном месяце
  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  // Формируем инлайн-стиль, если цвет есть
  const colorStyle = color ? `style="--habit-color: ${color};"` : "";

  temp.insertAdjacentHTML(
    "afterbegin",
    `<div class="habit"${id != null ? ` data-id="${id}"` : ""} data-view-date="${dateStr}" ${colorStyle}>
      <button type="button" class="habit__arrow habit__arrow_left" title="Предыдущий месяц" aria-label="Предыдущий месяц">
        <svg class="btn__svg"><use href="./src/assets/sprites/sprite.svg#arrow-left"></use></svg>
      </button>
      <button type="button" class="habit__arrow habit__arrow_right" title="Следующий месяц" aria-label="Следующий месяц">
        <svg class="btn__svg"><use href="./src/assets/sprites/sprite.svg#arrow-right"></use></svg>
      </button>
      <div class="habit__header header">
        <div class="left-side">
          <div class="header__name">${name}</div>
          <div class="header__description">${description}</div>
        </div>
        <div class="right-side">
          <button type="button" class="btn month-picker-btn" title="Выбрать месяц">
            <input type="month" class="month-picker-input" value="${dateStr}" />
            <svg class="btn__svg"><use href="./src/assets/sprites/sprite.svg#calendar"></use></svg>
            <span class="month-picker-btn__text">${getMonthName(now)}</span>
          </button>
          <button
            type="button"
            class="btn mark-btn"
            title="Отметить выполнение"
          >
            <svg class="btn__svg">
              <use href="./src/assets/sprites/sprite.svg#mark"></use>
              <use href="./src/assets/sprites/sprite.svg#mark"></use>
            </svg>
          </button>
          <button type="button" class="btn trash-btn" title="Удалить привычку">
            <svg class="btn__svg"><use href="./src/assets/sprites/sprite.svg#trash"></use></svg>
          </button>
          <button type="button" class="btn color-btn" title="Цвет привычки">
            <div class="color-btn__center"></div>
          </button>
        </div>
      </div>
      <div class="habit__body body"></div>
    </div>`,
  );

  const habitElement = temp.firstElementChild;
  container.insertAdjacentElement("afterbegin", habitElement);

  return habitElement;
}

export function updateHabitMonthDisplay(habitElement) {
  const dateStr = habitElement.dataset.viewDate;
  const [year, month] = dateStr.split("-");
  const dateObj = new Date(Number(year), Number(month) - 1, 1);

  habitElement.querySelector(".month-picker-btn__text").textContent =
    getMonthName(dateObj);
}

export function uploadMarksToHabit(habitElement) {
  const habitBody = habitElement.querySelector(".habit__body");
  const dayInMonth = 31;

  // Берем дату из атрибута самой привычки
  const dateStr = habitElement.dataset.viewDate;
  const [year, month] = dateStr.split("-").map(Number);

  // Сколько дней в этом месяце
  const daysInCurrentMonth = new Date(year, month, 0).getDate();

  habitBody.innerHTML = "";

  for (let i = 1; i <= dayInMonth; i++) {
    const inactiveClass = i > daysInCurrentMonth ? " is-inactive" : "";

    habitBody.insertAdjacentHTML(
      "beforeend",
      `<div class="body__cell${inactiveClass}" data-day="${i}">${i}</div>`,
    );
  }
}
