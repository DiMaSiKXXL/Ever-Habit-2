import { openDB, STORE_NAME } from "./db.js";
import { workArea } from "./add-habit-to-dom.js";

export function deleteHabit(id) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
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