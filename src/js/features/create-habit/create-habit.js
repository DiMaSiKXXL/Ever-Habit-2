import {
  addHabitToDOM,
  workArea,
  uploadMarksToHabit,
} from "@/js/entities/habit/ui/add-habit-to-dom.js";
import { saveHabit } from "@/js/entities/habit/api/save-habit.js";
import { loadHabits } from "@/js/entities/habit/api/load-habit.js";
import { applyAllMarks } from "@/js/entities/mark/ui/mark-habit.js";

let habitDialog = document.getElementById("create-habit-dialog");
let form = habitDialog.querySelector("form");
let dialogOpenBtn = document.getElementById("create-habit-btn");

let nameInput = document.getElementById("habit-name-input");
let descriptionInput = document.getElementById("habit-description-input");

let closeBtn = document.getElementById("cancel-create-habit-btn");
let createBtn = document.getElementById("submit-create-habit-btn");

// =====================================================================

dialogOpenBtn.addEventListener("click", () => {
  habitDialog.showModal();
});

closeBtn.addEventListener("click", (e) => {
  habitDialog.close();
});

export function returnHabitInfo() {
  if (nameInput.value === "") {
    console.log('Поле "Имя" не заполнено');
    return null;
  }

  return {
    name: nameInput.value,
    description: descriptionInput.value,
  };
}

// Закрыть диалог при клике на "Создать"
createBtn.addEventListener("click", () => {
  const habitData = returnHabitInfo();
  if (!habitData) return;

  const { name, description } = habitData;

  habitDialog.close();
  form.reset();

  saveHabit(habitData)
    .then((id) => {
      const habitEl = addHabitToDOM(workArea, name, description, id);
      uploadMarksToHabit(habitEl);
    })
    .catch((err) => {
      console.error("Не удалось сохранить привычку:", err);
    });
});

// Закрыть диалог при клике вне формы
habitDialog.addEventListener("click", closeOnBackDropClick);

function closeOnBackDropClick({ currentTarget, target }) {
  const dialogElement = currentTarget;
  const isClickedOnBackDrop = target === dialogElement;
  if (isClickedOnBackDrop) {
    dialogElement.close();
  }
}

function loadSavedHabits() {
  loadHabits().then((habits) => {
    habits.forEach((habit) => {
      const habitEl = addHabitToDOM(
        workArea,
        habit.name,
        habit.description,
        habit.id,
        habit.color,
      );
      uploadMarksToHabit(habitEl);
    });
    applyAllMarks();
  });
}

loadSavedHabits();
