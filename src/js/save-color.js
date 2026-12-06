import { openDB, STORE_NAME } from "./db.js";

export function saveHabitColor(id, color) {
  return openDB().then((db) => {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      
      // Сначала получаем привычку по id
      const getReq = store.get(id);
      
      getReq.onsuccess = () => {
        const habit = getReq.result;
        if (!habit) {
          reject(new Error("Привычка не найдена"));
          return;
        }
        
        // Обновляем цвет и сохраняем обратно
        habit.color = color;
        const putReq = store.put(habit);
        
        putReq.onsuccess = () => resolve();
        putReq.onerror = () => reject(putReq.error);
      };
      
      getReq.onerror = () => reject(getReq.error);
      tx.oncomplete = () => db.close();
    });
  });
}