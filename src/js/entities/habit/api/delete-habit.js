import { openDB, STORE_NAME, MARKS_STORE_NAME } from "@/js/shared/db/db.js";
import { workArea } from "@/js/entities/habit/ui/add-habit-to-dom.js";

export function deleteHabit(id) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_NAME, MARKS_STORE_NAME], "readwrite");
      const habitsStore = tx.objectStore(STORE_NAME);
      const marksStore = tx.objectStore(MARKS_STORE_NAME);

      // 1. Удаляем саму привычку
      const deleteHabitReq = habitsStore.delete(id);
      deleteHabitReq.onerror = () => reject(deleteHabitReq.error);

      // 2. Читаем все отметки, чтобы почистить id
      const getAllReq = marksStore.getAll();

      getAllReq.onsuccess = () => {
        const allMarks = getAllReq.result;

        allMarks.forEach((mark) => {
          if (mark.habitIds && mark.habitIds.includes(id)) {
            mark.habitIds = mark.habitIds.filter((habitId) => habitId !== id);

            if (mark.habitIds.length > 0) {
              const putReq = marksStore.put(mark);
              putReq.onerror = () => reject(putReq.error);
            } else {
              const delReq = marksStore.delete(mark.date);
              delReq.onerror = () => reject(delReq.error);
            }
          }
        });
      };
      getAllReq.onerror = () => reject(getAllReq.error);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  });
}

export function initDelete() {
  workArea.addEventListener("click", (event) => {
    const trashBtn = event.target.closest(".trash-btn");
    if (!trashBtn) return;

    const habitEl = trashBtn.closest(".habit");
    if (!habitEl) return;

    const id = Number(habitEl.dataset.id);
    if (!Number.isFinite(id)) {
      console.warn("У привычки нет data-id, удалять нечего");
      return;
    }

    const name =
      habitEl.querySelector(".header__name")?.textContent?.trim() || "привычку";

    const confirmed = confirm(`Удалить «${name}»? Это действие необратимо.`);
    if (!confirmed) return;

    deleteHabit(id)
      .then(() => {
        habitEl.remove();
      })
      .catch((err) => {
        console.error("Не удалось удалить привычку:", err);
        alert("Не удалось удалить привычку.");
      });
  });
}
