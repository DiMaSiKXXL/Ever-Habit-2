// import { returnHabitInfo } from "./create-habit.js";
export let workArea = document.querySelector(".main");

export let now = new Date();
export let currentYear = now.getFullYear();
export let currentMonth = now.getMonth() + 1;

export function addHabitToDOM(container, name, description, id = null) {
  container.insertAdjacentHTML(
    "afterbegin",
    `<div class="habit"${id != null ? ` data-id="${id}"` : ""}>
      <div class="habit__header header">
        <div class="left-side">
          <div class="header__name">${name}</div>
          <div class="header__description">${description}</div>
        </div>
        <div class="right-side">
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
          <button
            type="button"
            class="btn trash-btn"
            title="Удалить привычку"
          >
            <svg class="btn__svg">
              <use href="./src/assets/sprites/sprite.svg#trash"></use>
            </svg>
          </button>
        </div>
      </div>
      <div class="habit__body body"></div>
    </div>`,
  );
}

export function uploadMarksToHabit(habitElement) {
  const habitBody = document.querySelector(".habit__body");
  const dayInMonth = 31;

  for (let i = 1; i <= dayInMonth; i++) {
    habitBody.insertAdjacentHTML(
      "beforeend",
      `<div class="body__cell" data-day="${i}">${i}</div>`,
    )
  }
}
